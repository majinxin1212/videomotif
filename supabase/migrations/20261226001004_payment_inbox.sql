-- Signed, normalized events only. Do not persist signatures, keys or buyer payloads.
begin;
create table if not exists public.payment_inbox (
  provider text not null,
  mode text not null check(mode in ('test','prod')),
  event_key text not null check(length(event_key) between 1 and 512),
  event jsonb not null,
  state text not null default 'pending' check(state in ('pending','processing','done','failed')),
  attempts integer not null default 0,
  due_at timestamptz not null default now(),
  received_at timestamptz not null default now(),
  completed_at timestamptz,
  order_id uuid references public.orders(id) on delete set null,
  last_error text,
  primary key(provider,mode,event_key)
);
alter table public.payment_inbox enable row level security;
revoke all on public.payment_inbox from public,anon,authenticated,service_role;
grant select,insert,update on public.payment_inbox to service_role;
create index if not exists payment_inbox_due on public.payment_inbox(mode,due_at)
  where state in ('pending','processing');
create index if not exists payment_inbox_order on public.payment_inbox(order_id);

-- Attempts double as fencing tokens. A crashed worker loses its claim after 45s.
create or replace function public.claim_payment_hook(evt jsonb)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare
  j payment_inbox%rowtype;
  oid uuid;
begin
  insert into payment_inbox(provider,mode,event_key,event)
    values(evt->>'provider',evt->>'mode',evt->>'eventId',evt)
    on conflict do nothing;
  select * into strict j from payment_inbox where provider=evt->>'provider'
    and mode=evt->>'mode' and event_key=evt->>'eventId' for update;
  if j.state in ('done','failed') then return jsonb_build_object('state',j.state); end if;
  if j.due_at>now() then return jsonb_build_object('state','busy'); end if;
  if j.attempts>=8 then
    update payment_inbox set state='failed',last_error=coalesce(last_error,'lease_expired')
      where provider=j.provider and mode=j.mode and event_key=j.event_key;
    return jsonb_build_object('state','failed');
  end if;
  -- Only signed completion can persist confirmation. Browser returns never do.
  if j.event->>'rawEventType'='checkout.completed' then
    select order_id into oid from payments where provider=j.provider and mode=j.mode
      and checkout_session_id=j.event->>'checkoutSessionId';
  elsif j.event->>'kind' in ('payment.succeeded','payment.refunded') then
    select o.id into oid from orders o join payments p on p.order_id=o.id
      where o.id=case when j.event->>'orderId' ~* '^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$' then (j.event->>'orderId')::uuid end and o.mode=j.mode and p.mode=j.mode and p.provider=j.provider limit 1;
  end if;
  if oid is not null then
    update orders set confirming_at=now() where id=oid and status='pending' and confirming_at is null;
  end if;
  update payment_inbox set state='processing',attempts=j.attempts+1,
    due_at=now()+interval '45 seconds',order_id=oid
    where provider=j.provider and mode=j.mode and event_key=j.event_key;
  return jsonb_build_object('state','processing','attempt',j.attempts+1,'event',j.event);
end $$;

-- The order, attempt, submission and event receipt commit or roll back together.
create or replace function public.finish_payment_hook(evt jsonb, claim integer, failure text default null)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare
  j payment_inbox%rowtype;
  result jsonb:=jsonb_build_object('updated',false);
begin
  select * into strict j from payment_inbox where provider=evt->>'provider'
    and mode=evt->>'mode' and event_key=evt->>'eventId' for update;
  if j.state<>'processing' or j.attempts is distinct from claim then
    raise exception 'Stale payment event lease';
  end if;
  if failure is not null then
    update payment_inbox set state=case when attempts>=8 then 'failed' else 'pending' end,
      last_error=case when failure='lookup' then 'lookup' else 'fulfillment' end,
      due_at=now()+make_interval(secs=>least(900,5*(1<<(attempts-1))))
      where provider=j.provider and mode=j.mode and event_key=j.event_key;
    return result;
  end if;
  if j.event->>'rawEventType'='checkout.completed' then
    if j.order_id is null then raise exception 'Unknown payment session'; end if;
  elsif j.event->>'kind' in ('payment.succeeded','payment.refunded') then
    if j.order_id is null or j.order_id::text is distinct from evt->>'orderId'
      or j.event->>'providerOrderId' is distinct from evt->>'providerOrderId'
      or (j.event->>'providerPaymentId' is not null and j.event->>'providerPaymentId' is distinct from evt->>'providerPaymentId')
      or (evt->>'kind' in ('payment.succeeded','payment.refunded')) is not true
      or (j.event->>'kind'='payment.refunded' and evt->>'kind'<>'payment.refunded')
      then raise exception 'Invalid payment snapshot'; end if;
    result:=apply_payment_event(evt);
    -- Never silently discard evidence of a charge after cancellation.
    if exists(select 1 from orders where id=j.order_id and status='canceled') then
      update payment_inbox set state='failed',last_error='charged_after_cancel'
        where provider=j.provider and mode=j.mode and event_key=j.event_key;
      return result || '{"reason":"manual_review"}'::jsonb;
    end if;
  elsif j.event->>'kind' in ('payment.case','checkout.expired') then
    -- Match apply_payment_event's lock order so a late expiry cannot
    -- release a submission while a signed completion is being verified.
    if j.event->>'kind'='checkout.expired' then
      perform 1 from payments p where p.provider=j.provider and p.mode=j.mode
        and p.checkout_session_id=j.event->>'checkoutSessionId' for update;
      select case when o.status='pending' and o.confirming_at is not null
        then jsonb_build_object('orderId',o.id,'updated',false,'reason','confirming') end
        into result from orders o join payments p on o.id=p.order_id
        where p.provider=j.provider and p.mode=j.mode and p.checkout_session_id=j.event->>'checkoutSessionId'
        for update of o;
    else
      result:=null;
    end if;
    if result is null then result:=apply_payment_event(j.event); end if;
    if result->>'reason'='unpublished_session' then raise exception 'Session not yet stored'; end if;
  end if;
  update payment_inbox set state='done',completed_at=now(),last_error=null,
    order_id=coalesce((result->>'orderId')::uuid,j.order_id)
    where provider=j.provider and mode=j.mode and event_key=j.event_key;
  return result;
end $$;
revoke all on function public.claim_payment_hook(jsonb),public.finish_payment_hook(jsonb,integer,text) from public,anon,authenticated;
grant execute on function public.claim_payment_hook(jsonb),public.finish_payment_hook(jsonb,integer,text) to service_role;
notify pgrst,'reload schema';
commit;
