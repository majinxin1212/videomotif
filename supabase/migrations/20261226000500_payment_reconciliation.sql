-- Run once after 20261226000400. No existing orders or submissions are removed.
begin;
alter table public.orders
  add column if not exists charged_cents integer,
  add column if not exists refunded_cents integer not null default 0,
  add column if not exists checked_at timestamptz,
  add column if not exists payment_cases jsonb not null default '{}',
  drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending','paid','partially_refunded','expired','canceled','refunded'));
alter table public.payments
  add column if not exists provider_payment_id text,
  add column if not exists charged_cents integer,
  add column if not exists refunded_cents integer not null default 0,
  drop constraint if exists payments_status_check;
alter table public.payments add constraint payments_status_check
  check (status in ('initiated','succeeded','partially_refunded','expired','failed','refunded'));
create unique index if not exists payments_provider_payment_unique
  on public.payments(provider,mode,provider_payment_id);
create index if not exists orders_check_queue on public.orders(mode,checked_at nulls first)
  where status in ('pending','paid','partially_refunded');

-- Persist all three rows together before exposing the hosted checkout URL.
create or replace function public.save_checkout(submission jsonb, purchase jsonb, attempt jsonb)
returns void language plpgsql security invoker set search_path = public, pg_temp as $$
declare
  s software_submissions%rowtype;
  o orders%rowtype;
begin
  s := jsonb_populate_record(null::software_submissions, submission);
  s.created_at := now();
  s.status := 'pending';
  insert into software_submissions select s.*;
  insert into orders(id,order_no,submission_id,sku,mode,item_name,amount_cents,currency,buyer_email,client_ip)
    values ((purchase->>'id')::uuid,purchase->>'order_no',s.id,purchase->>'sku',
      coalesce(purchase->>'mode',''),purchase->>'item_name',(purchase->>'amount_cents')::integer,
      purchase->>'currency',s.contact_email,s.submitter_ip) returning * into o;
  if nullif(attempt->>'sessionId','') is null or nullif(attempt->>'provider','') is null then
    raise exception 'Missing checkout session';
  end if;
  insert into payments(id,order_id,provider,mode,checkout_session_id,amount_cents,currency)
    values ((attempt->>'id')::uuid,o.id,attempt->>'provider',o.mode,attempt->>'sessionId',o.amount_cents,o.currency);
end;
$$;

create or replace function public.apply_payment_event(evt jsonb)
returns jsonb language plpgsql security invoker set search_path = public, pg_temp as $$
declare
  p payments%rowtype;
  o orders%rowtype;
  kind text := evt->>'kind';
  po text := nullif(evt->>'providerOrderId','');
  pp text := nullif(evt->>'providerPaymentId','');
  aid uuid := (evt->>'attemptId')::uuid;
  oid uuid := (evt->>'orderId')::uuid;
  charged int := (evt->>'amountCents')::int;
  refunded int := (evt->>'refundedCents')::int;
  subtotal int := (evt->>'subtotalCents')::int;
  list_price int := (evt->>'listCents')::int;
  discount int := (evt->>'discountCents')::int;
  cid text := nullif(evt->>'caseId','');
  occurred timestamptz := (evt->>'caseTime')::timestamptz;
  next_status text;
  result jsonb;
begin
  if nullif(evt->>'eventId','') is null or kind is null or
     kind not in ('payment.succeeded','payment.refunded','checkout.expired','payment.case') then
    raise exception 'Invalid payment event';
  end if;
  if kind = 'checkout.expired' then
    select id into aid from payments where provider=evt->>'provider' and mode=evt->>'mode'
      and checkout_session_id=evt->>'checkoutSessionId';
    if aid is null then
      return jsonb_build_object('updated',false,'reason','unpublished_session');
    end if;
  elsif kind = 'payment.case' then
    select id into strict aid from payments where provider=evt->>'provider' and mode=evt->>'mode'
      and (provider_payment_id=pp or provider_order_id=po);
  elsif oid is null or po is null or pp is null then
    raise exception 'Missing order or payment identity';
  elsif aid is null then
    -- Legacy checkout without attempt metadata: only a bound or unambiguous match.
    select id into aid from payments where provider=evt->>'provider' and mode=evt->>'mode'
      and order_id=oid and provider_order_id=po;
    if aid is null then
      select id into strict aid from payments where provider=evt->>'provider' and mode=evt->>'mode'
        and order_id=oid and provider_order_id is null;
    end if;
  end if;
  select * into strict p from payments where id=aid and provider=evt->>'provider'
    and mode=evt->>'mode' for update;
  select * into strict o from orders where id=p.order_id for update;
  if o.mode is distinct from p.mode or (oid is not null and oid <> o.id)
     or (po is not null and p.provider_order_id is not null and p.provider_order_id <> po)
     or (pp is not null and p.provider_payment_id is not null and p.provider_payment_id <> pp)
     or p.currency <> o.currency or p.amount_cents <> o.amount_cents then
    raise exception 'Mismatched payment identity';
  end if;
  result := jsonb_build_object('orderId',o.id,'paymentId',p.id,'updated',false);
  if kind='payment.case' then
    if cid is null or occurred is null or nullif(evt->>'caseStatus','') is null then
      raise exception 'Incomplete payment case';
    end if;
    if (o.payment_cases->cid->>'time')::timestamptz >= occurred then return result; end if;
    update orders set payment_cases = payment_cases || jsonb_build_object(cid,
      jsonb_build_object('status',evt->>'caseStatus','time',occurred,'type',evt->>'rawEventType')),
      updated_at=now() where id=o.id;
    return result || '{"updated":true}'::jsonb;
  end if;
  if kind='checkout.expired' then
    if p.status <> 'initiated' then return result; end if;
    update payments set status='expired',updated_at=now(),last_webhook_event_id=evt->>'eventId' where id=p.id;
    if o.status <> 'pending' or exists(select 1 from payments where order_id=o.id and status='initiated')
      then return result; end if;
    update orders set status='expired',updated_at=now() where id=o.id;
    return result || '{"updated":true}'::jsonb;
  end if;

  if oid is distinct from o.id or (evt->>'orderNo') is distinct from o.order_no
     or o.submission_id is null or (evt->>'submissionId')::uuid is distinct from o.submission_id
     or (evt->>'sku') is distinct from o.sku or (evt->>'currency') is distinct from o.currency
     or (evt->>'checkoutSessionId' is not null and evt->>'checkoutSessionId' is distinct from p.checkout_session_id)
     then raise exception 'Missing or incorrect order metadata'; end if;
  -- Catalog may be tax-exclusive or tax-inclusive. The verified product and
  -- pre-discount price must match; never accept an unexplained underpayment.
  if charged is null or refunded is null or subtotal is null or list_price is null or discount is null
     or subtotal < 0 or subtotal > list_price or o.amount_cents not in (subtotal,list_price)
     or discount < 0 or charged < 0 or charged <> list_price-discount or refunded not between 0 and charged
     or (kind='payment.refunded') <> (refunded>0)
     or (p.charged_cents is not null and p.charged_cents<>charged)
     then raise exception 'Payment amount mismatch'; end if;
  if exists(select 1 from payments where order_id=o.id and id<>p.id
    and status in ('succeeded','partially_refunded','refunded')) then
    raise exception 'Multiple settled attempts require review';
  end if;
  if o.status in ('refunded','canceled') or p.status='refunded' or refunded < p.refunded_cents then return result; end if;
  next_status := case when refunded=0 then 'paid' when refunded=charged then 'refunded' else 'partially_refunded' end;
  if o.status=next_status and p.refunded_cents=refunded and p.charged_cents=charged then return result; end if;
  update payments set status=case when next_status='paid' then 'succeeded' else next_status end,
    provider_order_id=po,provider_payment_id=pp,charged_cents=charged,refunded_cents=refunded,
    last_webhook_event_id=evt->>'eventId',raw_webhook_payload=evt,
    paid_at=coalesce(paid_at,now()),paid_at_bj=coalesce(paid_at_bj,to_char(now() at time zone 'Asia/Shanghai','YYYY-MM-DD HH24:MI:SS')),
    updated_at=now() where id=p.id;
  update orders set status=next_status,charged_cents=charged,refunded_cents=refunded,
    paid_at=coalesce(paid_at,now()),paid_at_bj=coalesce(paid_at_bj,to_char(now() at time zone 'Asia/Shanghai','YYYY-MM-DD HH24:MI:SS')),
    updated_at=now() where id=o.id;
  return result || '{"updated":true}'::jsonb;
end;
$$;
revoke all on function public.save_checkout(jsonb,jsonb,jsonb), public.apply_payment_event(jsonb) from public, anon, authenticated;
grant execute on function public.save_checkout(jsonb,jsonb,jsonb), public.apply_payment_event(jsonb) to service_role;
notify pgrst,'reload schema';
commit;

-- Verification only. All columns should return true.
select
  (select count(*)=4 from information_schema.columns
    where table_schema='public' and table_name='orders'
      and column_name in ('charged_cents','refunded_cents','checked_at','payment_cases')) as order_fields_ok,
  (select count(*)=3 from pg_index i join pg_class c on c.oid=i.indexrelid
    where i.indrelid='public.payments'::regclass and i.indisvalid and i.indisunique
      and c.relname in ('payments_provider_session_unique','payments_provider_order_unique',
        'payments_provider_payment_unique')) as unique_indexes_ok,
  (select bool_and(has_function_privilege('service_role',f,'EXECUTE')
      and not has_function_privilege('anon',f,'EXECUTE')
      and not has_function_privilege('authenticated',f,'EXECUTE'))
    from (values ('public.save_checkout(jsonb,jsonb,jsonb)'),('public.apply_payment_event(jsonb)')) as funcs(f)
  ) as rpc_permissions_ok;
