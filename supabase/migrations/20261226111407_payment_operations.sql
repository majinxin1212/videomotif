begin;
-- Explicit opt-in. Editorial access does not imply financial access.
create table public.payment_operators (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.payment_operators enable row level security;
revoke all on public.payment_operators from public,anon,authenticated,service_role;
grant select on public.payment_operators to service_role;

alter table public.payment_inbox add column receipt_id uuid not null default gen_random_uuid() unique;
create table public.payment_actions (
  id bigint generated always as identity primary key,
  mode text not null check(mode in ('test','prod')),
  target text not null,
  reference text not null,
  actor uuid not null,
  operation text not null check(operation in ('check','retry','note','resolve','reopen')),
  reason text not null check(length(btrim(reason)) between 3 and 500),
  outcome text not null,
  before_status text,
  after_status text,
  remote_paid integer,
  remote_refund integer,
  remote_reference text,
  attempt integer,
  recorded_at timestamptz not null default clock_timestamp()
);
create index payment_actions_history on public.payment_actions(mode,target,id desc);
alter table public.payment_actions enable row level security;
revoke all on public.payment_actions from public,anon,authenticated,service_role;
grant select,insert on public.payment_actions to service_role;

-- Order discrepancies and undelivered receipts are independent work items.
-- Preserve receipts without an order. Never project webhook bodies or buyer data.
create view public.payment_work with (security_invoker=true) as
with items as (
 select o.mode,'order:'||o.id as target,o.id order_id,o.order_no,o.status,o.sku,o.currency,
   o.amount_cents,o.charged_cents,o.refunded_cents,o.checked_at,
   case when o.status='pending' then coalesce(o.confirming_at,case when o.expires_at<=now() then o.expires_at end,o.created_at)
     else o.created_at end as since,
   ledger.settled,ledger.paid as ledger_paid,ledger.refund as ledger_refunded,
   case when ledger.settled<>case when o.status in ('paid','partially_refunded','refunded') then 1 else 0 end
     or (ledger.settled>0 and (ledger.paid is distinct from o.charged_cents
       or ledger.refund is distinct from o.refunded_cents or ledger.inconsistent)) then 'ledger'
     when o.status in ('paid','partially_refunded') and s.refund_review then 'refund_review'
     when o.status<>'refunded' and o.payment_cases #>> '{listing_eligibility,status}'='open' then 'eligibility'
     when o.status<>'refunded' and exists(select from jsonb_each(o.payment_cases) c
     where lower(coalesce(c.value->>'status','open')) not in ('closed','won','resolved')) then 'dispute'
     when o.status='pending' and o.confirming_at <= now()-interval '15 minutes' then 'confirming'
     when o.status='pending' and o.expires_at<=now() then 'overdue'
     else 'order' end as issue,
   null::text as event_key,null::integer as attempts,null::text as last_error,
   null::timestamptz as due_at, (extract(epoch from o.updated_at))::text||':'||o.status as stamp
 from public.orders o left join public.software_submissions s on s.id=o.submission_id
 cross join lateral (
   select count(*) as settled,sum(p.charged_cents) as paid,sum(p.refunded_cents) as refund,
     bool_or(p.currency<>o.currency or p.amount_cents<>o.amount_cents or p.charged_cents is null or
       p.status<>case when o.status='paid' then 'succeeded' else o.status end) as inconsistent
   from public.payments p where p.order_id=o.id and p.mode=o.mode
     and p.status in ('succeeded','partially_refunded','refunded')
 ) ledger
 union all
 select i.mode,'hook:'||i.receipt_id,i.order_id,o.order_no,o.status,o.sku,o.currency,
   o.amount_cents,o.charged_cents,o.refunded_cents,o.checked_at,i.received_at,null::bigint,null::bigint,null::bigint,
   case when i.last_error='charged_after_cancel' then 'late_charge'
     when i.state='failed' then 'failed' else 'delayed' end,
   i.event_key,i.attempts,i.last_error,i.due_at,
   i.state||':'||i.attempts||':'||coalesce((extract(epoch from o.updated_at))::text,'')
 from public.payment_inbox i left join public.orders o on i.order_id=o.id and o.mode=i.mode
 where i.state='failed' or (i.state in ('pending','processing') and i.due_at<=now())
)
select i.*,
 (select string_agg(concat_ws(' ',p.provider_order_id,p.provider_payment_id), ' ' order by p.id)
  from public.payments p where p.order_id=i.order_id and p.mode=i.mode) as references_text,
 coalesce(a.id,0) as revision,a.outcome,a.recorded_at,
  case when i.issue='order' and decision.outcome in ('mismatch','unavailable','blocked','cases_unavailable') then 'attention'
       when i.issue='order' then 'normal'
       when a.operation='resolve' and i.issue in ('failed','late_charge') then 'resolved'
       else 'attention' end as queue
from items i left join lateral (
 select id,outcome,operation,recorded_at from public.payment_actions
 where mode=i.mode and target=i.target order by id desc limit 1
) a on true
left join lateral (
 select outcome from public.payment_actions where mode=i.mode and target=i.target and operation='check'
 order by id desc limit 1
) decision on true;
revoke all on public.payment_work from public,anon,authenticated;
grant select on public.payment_work to service_role;

-- The application supplies a fresh server-side lookup, never a browser snapshot.
create function public.payment_operation(operator_id uuid, environment text, subject text,
  expected bigint, version_stamp text, op text, memo text, snapshot jsonb default null,
  disputes jsonb default '[]', lookup_failed boolean default false)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare
  item payment_work%rowtype;
  receipt payment_inbox%rowtype;
  result text;
  new_status text;
  entry jsonb;
  response jsonb:='{}';
  target_id uuid:=split_part(subject,':',2)::uuid;
begin
  if not exists(select 1 from payment_operators where user_id=operator_id) then
    raise exception 'Operator required';
  end if;
  if length(btrim(coalesce(memo,''))) not between 3 and 500 then raise exception 'Reason required'; end if;
  if subject like 'hook:%' then
    select * into strict receipt from payment_inbox where receipt_id=target_id and mode=environment for update;
    if receipt.order_id is not null then
      perform 1 from orders where id=receipt.order_id and mode=environment for update;
    end if;
  else
    -- Same lock order as apply_payment_event.
    perform 1 from payments where order_id=target_id and mode=environment order by id for update;
    perform 1 from orders where id=target_id and mode=environment for update;
  end if;
  select * into strict item from payment_work where target=subject and mode=environment;
  if item.revision is distinct from expected or item.stamp is distinct from version_stamp then
    raise exception 'Stale work item';
  end if;
  new_status:=item.status;
  if op='check' and subject like 'order:%' then
    if lookup_failed then result:='unavailable';
    elsif snapshot is null then
      result:=case when item.status in ('paid','partially_refunded','refunded') or
        item.issue in ('confirming','dispute','ledger') then 'mismatch' else 'no_payment' end;
    elsif snapshot->>'orderId' is distinct from target_id::text or snapshot->>'mode' is distinct from environment
      or snapshot->>'provider' is distinct from 'waffo'
      or (snapshot->>'kind' in ('payment.succeeded','payment.refunded')) is not true then
      raise exception 'Invalid lookup';
    else
      begin
        perform apply_payment_event(snapshot);
        for entry in select * from jsonb_array_elements(disputes) loop
          if entry->>'kind' is distinct from 'payment.case' or entry->>'orderId' is distinct from target_id::text
            or entry->>'mode' is distinct from environment or entry->>'provider' is distinct from 'waffo'
            then raise exception 'Invalid dispute'; end if;
          perform apply_payment_event(entry);
        end loop;
        select status,case when status='canceled' and (snapshot->>'amountCents')::int=(snapshot->>'refundedCents')::int
            and (snapshot->>'amountCents')::int>0 then 'returned'
          when status='canceled' or charged_cents is distinct from (snapshot->>'amountCents')::int
            or refunded_cents is distinct from (snapshot->>'refundedCents')::int then 'mismatch'
          when exists(select 1 from payment_work where mode=environment and target=subject and issue='ledger') then 'mismatch'
          when disputes is null then 'cases_unavailable'
          when status<>item.status or refunded_cents is distinct from item.refunded_cents then 'synced'
          else 'matched' end into new_status,result from orders where id=target_id;
      exception when raise_exception or no_data_found or too_many_rows or integrity_constraint_violation then
        result:='blocked';
      end;
    end if;
  elsif op='retry' and item.issue in ('failed','delayed') and item.queue='attention' then
    -- Monotonic fencing even after automatic retries have been exhausted.
    if receipt.order_id is null then
      if receipt.event->>'rawEventType'='checkout.completed' then
        select p.order_id into receipt.order_id from payments p where p.mode=environment and
          p.provider=receipt.provider and p.checkout_session_id=receipt.event->>'checkoutSessionId';
      elsif receipt.event->>'kind' in ('payment.succeeded','payment.refunded') then
        select p.order_id into receipt.order_id from payments p where p.mode=environment
          and p.provider=receipt.provider and p.order_id::text=receipt.event->>'orderId' limit 1;
      end if;
      update orders set confirming_at=now() where id=receipt.order_id and status='pending'
        and confirming_at is null and mode=environment;
    end if;
    update payment_inbox set order_id=receipt.order_id,attempts=attempts+1,state='processing',due_at=now()+interval '45 seconds'
      where receipt_id=target_id returning * into receipt;
    result:='claimed';
    response:=jsonb_build_object('event',receipt.event,'attempt',receipt.attempts);
  elsif op='resolve' and item.issue in ('failed','late_charge') and item.queue='attention' then
    result:='resolved';
  elsif op='reopen' and item.queue='resolved' then result:='reopened';
  elsif op='note' and item.queue<>'resolved' then result:='noted';
  else raise exception 'Invalid operation'; end if;
  insert into payment_actions(mode,target,reference,actor,operation,reason,outcome,before_status,after_status,
    remote_paid,remote_refund,remote_reference,attempt)
  values(environment,subject,coalesce(item.order_no,item.event_key),operator_id,op,btrim(memo),result,item.status,new_status,
    (snapshot->>'amountCents')::int,(snapshot->>'refundedCents')::int,snapshot->>'providerPaymentId',receipt.attempts);
  return response||jsonb_build_object('outcome',result);
end $$;
revoke all on function public.payment_operation(uuid,text,text,bigint,text,text,text,jsonb,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.payment_operation(uuid,text,text,bigint,text,text,text,jsonb,jsonb,boolean) to service_role;
-- Append the result of the operator's exact attempt in the fulfillment transaction.
create function public.log_manual_delivery() returns trigger language plpgsql security invoker
set search_path=public,pg_temp as $$
begin
  insert into payment_actions(mode,target,reference,actor,operation,reason,outcome,attempt,after_status)
    select a.mode,a.target,a.reference,a.actor,'retry',a.reason,
      case when new.state='done' then 'processed' else coalesce(new.last_error,new.state) end,
      new.attempts,o.status
    from payment_actions a left join orders o on o.id=new.order_id and o.mode=new.mode
    where a.mode=new.mode and a.target='hook:'||new.receipt_id and a.operation='retry'
      and a.outcome='claimed' and a.attempt=new.attempts limit 1;
  return new;
end $$;
revoke all on function public.log_manual_delivery() from public,anon,authenticated;
create trigger record_manual_delivery after update of state on public.payment_inbox
 for each row when (old.state='processing' and new.state<>'processing')
 execute function public.log_manual_delivery();
notify pgrst,'reload schema';
commit;
