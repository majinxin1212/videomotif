begin;

alter table public.orders add column mode text check (mode in ('prod','test'));
update public.orders o set mode = m.mode
from (select order_id, min(mode) as mode from public.payments
      group by order_id having count(distinct mode) = 1) m
where o.id = m.order_id;

create unique index payments_provider_session_unique
  on public.payments(provider, mode, checkout_session_id);
create unique index payments_provider_order_unique
  on public.payments(provider, mode, provider_order_id);

-- A single RPC transaction locks the attempt and order. A failed write rolls back both.
create function public.apply_payment_event(evt jsonb)
returns jsonb language plpgsql security invoker set search_path = public, pg_temp as $$
declare
  p payments%rowtype;
  o orders%rowtype;
  kind text := evt->>'kind';
  provider_order text := evt->>'providerOrderId';
  next_status text;
  result jsonb;
begin
  if nullif(evt->>'eventId','') is null or kind is null or
     kind not in ('payment.succeeded','payment.refunded','checkout.expired') then
    raise exception 'Invalid payment event';
  end if;

  -- Never guess the latest attempt when multiple rows match.
  select * into strict p from payments
    where provider = evt->>'provider' and mode = evt->>'mode'
      and case
        when evt->>'checkoutSessionId' is not null then checkout_session_id = evt->>'checkoutSessionId'
        when evt->>'orderId' is not null then order_id = (evt->>'orderId')::uuid
        else provider_order_id = provider_order
      end
    for update;
  select * into strict o from orders where id = p.order_id for update;

  if o.mode is distinct from p.mode or
     (evt->>'orderId')::uuid <> o.id or
     (evt->>'orderNo') <> o.order_no or
     (evt->>'submissionId')::uuid <> o.submission_id or
     p.provider_order_id <> provider_order or
     p.amount_cents <> o.amount_cents or p.currency <> o.currency then
    raise exception 'Payment identity mismatch';
  end if;
  if kind <> 'checkout.expired' and (
     nullif(provider_order,'') is null or
     (evt->>'amountCents')::integer is distinct from o.amount_cents or
     (evt->>'currency') is distinct from o.currency) then
    raise exception 'Payment amount or currency mismatch';
  end if;

  result := jsonb_build_object('orderId', o.id, 'paymentId', p.id);
  next_status := case kind when 'payment.succeeded' then 'paid'
                 when 'payment.refunded' then 'refunded' else 'expired' end;
  if o.status = 'refunded' or p.status = 'refunded' or
     (o.status = next_status and p.status = case when next_status = 'paid' then 'succeeded' else next_status end) or
     (next_status = 'expired' and (o.status <> 'pending' or p.status <> 'initiated')) or
     (o.status = 'canceled' and next_status = 'paid') then
    return result || jsonb_build_object('updated', false, 'reason', 'duplicate_or_stale');
  end if;

  update payments set
    status = case when next_status = 'paid' then 'succeeded' else next_status end,
    provider_order_id = coalesce(provider_order, provider_order_id),
    last_webhook_event_id = evt->>'eventId',
    raw_webhook_payload = evt->'rawPayload',
    paid_at = case when next_status = 'paid' then coalesce(paid_at, now()) else paid_at end,
    paid_at_bj = case when next_status = 'paid' then coalesce(paid_at_bj,
      to_char(now() at time zone 'Asia/Shanghai','YYYY-MM-DD HH24:MI:SS')) else paid_at_bj end,
    updated_at = now()
    where id = p.id;
  update orders set status = next_status,
    paid_at = case when next_status = 'paid' then coalesce(paid_at, now()) else paid_at end,
    paid_at_bj = case when next_status = 'paid' then coalesce(paid_at_bj,
      to_char(now() at time zone 'Asia/Shanghai','YYYY-MM-DD HH24:MI:SS')) else paid_at_bj end,
    updated_at = now()
    where id = o.id;
  return result || jsonb_build_object('updated', true);
end;
$$;

revoke all on function public.apply_payment_event(jsonb) from public, anon, authenticated;
grant execute on function public.apply_payment_event(jsonb) to service_role;
notify pgrst, 'reload schema';
commit;
