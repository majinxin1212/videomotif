-- Apply after 00600. The original free submission stays in the editorial queue.
begin;
create or replace function public.save_listing_upgrade(submission jsonb, purchase jsonb, attempt jsonb)
returns void language plpgsql security invoker set search_path = public, pg_temp as $$
declare
  s software_submissions%rowtype;
  o orders%rowtype;
  plan text := purchase->>'sku';
  environment text := purchase->>'mode';
  deadline timestamptz := (attempt->>'expiresAt')::timestamptz;
begin
  select * into strict s from software_submissions
    where id=(submission->>'id')::uuid and user_id=(submission->>'user_id')::uuid and tier='free'
    for update;
  if plan is null or plan not in ('submit:fastpass','submit:featured')
    or (s.status <> 'pending' and not (plan='submit:featured' and s.status in ('reviewing','approved')))
    or environment is null or environment not in ('test','prod')
    or (purchase->>'currency') is distinct from 'USD'
    or nullif(purchase->>'buyerEmail','') is null or nullif(attempt->>'sessionId','') is null
    or nullif(attempt->>'provider','') is null or (attempt->>'checkoutUrl' like 'https://%') is not true
    or deadline is null or deadline <= now() then raise exception 'Invalid upgrade'; end if;

  -- Serializing on the submission protects both plan choices and concurrent tabs.
  if exists(select 1 from orders where submission_id=s.id and mode=environment
    and status in ('pending','paid','partially_refunded')) or
    exists(select 1 from software_submissions where user_id=s.user_id and id<>s.id
      and intent_key=submission->>'paid_intent' and status in ('draft','pending','reviewing','changes_requested'))
    then raise exception 'Existing listing purchase'; end if;

  insert into orders(id,order_no,submission_id,user_id,sku,mode,item_name,amount_cents,currency,buyer_email,client_ip,expires_at)
    values ((purchase->>'id')::uuid,purchase->>'order_no',s.id,s.user_id,plan,environment,
      purchase->>'item_name',(purchase->>'amount_cents')::integer,'USD',purchase->>'buyerEmail',
      submission->>'submitter_ip',least(deadline,now()+interval '24 hours')) returning * into o;
  insert into payments(id,order_id,provider,mode,checkout_session_id,amount_cents,currency,checkout_url,expires_at)
    values ((attempt->>'id')::uuid,o.id,attempt->>'provider',o.mode,attempt->>'sessionId',
      o.amount_cents,o.currency,attempt->>'checkoutUrl',deadline);
end;
$$;

-- An acknowledged cancellation or expiry is mandatory, even on retries.
create or replace function public.submit_closed_listing_free(oid uuid, owner_id uuid, environment text, free_key text)
returns boolean language plpgsql security invoker set search_path = public, pg_temp as $$
declare
  o orders%rowtype;
  s software_submissions%rowtype;
begin
  select * into strict o from orders where id=oid and user_id=owner_id and mode=environment for update;
  if o.sku not in ('submit:fastpass','submit:featured') or o.status not in ('expired','canceled')
    or o.confirming_at is not null or o.paid_at is not null or o.payment_cases <> '{}'
    or free_key is null or free_key !~ '^[a-f0-9]{64}$'
    or exists(select 1 from payments where order_id=oid and status not in ('failed','expired'))
    then return false; end if;
  select * into strict s from software_submissions where id=o.submission_id and user_id=owner_id for update;
  if s.tier='free' then return true; end if;
  if s.status<>'draft' or s.tier<>split_part(o.sku,':',2)
    or exists(select 1 from orders where submission_id=s.id and id<>oid and status in ('pending','paid','partially_refunded'))
    then return false; end if;
  update software_submissions set status='pending',tier='free',intent_key=free_key where id=s.id;
  return true;
end;
$$;

-- The user may still have an open provider tab when editorial review ends.
-- Record real receipts, but hold ineligible or duplicate upgrades for staff.
create or replace function public.check_listing_upgrade_receipt() returns trigger
language plpgsql security invoker set search_path=public,pg_temp as $$
declare
  stage text;
begin
  select status into stage from software_submissions
    where id=new.submission_id and tier='free' for update;
  if found and (
    (stage<>'pending' and not (new.sku='submit:featured' and stage in ('reviewing','approved')))
    or exists(select 1 from orders where submission_id=new.submission_id and mode=new.mode
      and id<>new.id and status in ('paid','partially_refunded'))
  ) then
    new.payment_cases:=new.payment_cases || jsonb_build_object('listing_eligibility',
      jsonb_build_object('status','open','time',now(),'type','listing_eligibility'));
  end if;
  return new;
end;
$$;
drop trigger if exists check_listing_upgrade_receipt on public.orders;
create trigger check_listing_upgrade_receipt before update of status on public.orders
  for each row when (old.status in ('pending','expired') and new.status in ('paid','partially_refunded'))
  execute function public.check_listing_upgrade_receipt();

-- Production editorial queue. Resolve upgrades from settled orders, so test
-- checkouts, abandoned upgrades and full refunds cannot grant paid priority.
create or replace view public.submission_review_queue with (security_invoker=true) as
select s.id, s.user_id, s.name, s.official_url, s.status, s.created_at,
  coalesce(split_part(p.sku,':',2),s.tier) as effective_tier, p.id as order_id, p.paid_at
from public.software_submissions s
left join lateral (
  select o.id,o.paid_at,o.sku from public.orders o where o.submission_id=s.id and o.mode='prod'
    and (o.payment_cases #>> '{listing_eligibility,status}') is distinct from 'open'
    and o.user_id is not distinct from s.user_id and o.status in ('paid','partially_refunded')
    order by o.paid_at desc,o.id desc limit 1
) p on true
where s.status in ('pending','reviewing') and (s.tier='free' or p.id is not null);
revoke all on public.submission_review_queue from public,anon,authenticated;
grant select on public.submission_review_queue to service_role;
revoke all on function public.save_listing_upgrade(jsonb,jsonb,jsonb), public.submit_closed_listing_free(uuid,uuid,text,text)
  from public,anon,authenticated;
grant execute on function public.save_listing_upgrade(jsonb,jsonb,jsonb), public.submit_closed_listing_free(uuid,uuid,text,text)
  to service_role;
notify pgrst,'reload schema';
commit;
