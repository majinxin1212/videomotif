-- A PostgREST computed field keeps the order and its buyer instruction in the
-- same snapshot. An unnamed composite argument avoids a separate RPC endpoint.
begin;
create or replace function public.checkout_close_action(public.orders)
returns text language sql stable strict security invoker set search_path='' as $$
  select case
    when a.outcome in ('withdraw','free') and a.attempt = s.revision
      and s.status='draft' then a.outcome
    -- A stale instruction still closes the checkout, but no longer authorizes
    -- changes to the new draft. Never label it as a pending withdrawal.
    when ($1).status='pending' then 'cancel'
  end
  from public.payments p
  join public.payment_actions a on a.target='checkout:'||p.id and a.mode=p.mode
    and a.reference=p.order_id::text and a.actor=($1).user_id and a.operation='note'
  join public.software_submissions s on s.id=($1).submission_id and s.user_id=a.actor
  where p.order_id=($1).id and p.mode=($1).mode
    and ((($1).status='pending' and p.status='initiated')
      or (($1).status='expired' and p.status='expired'))
  order by a.id limit 1
$$;
revoke all on function public.checkout_close_action(public.orders) from public,anon,authenticated;
grant execute on function public.checkout_close_action(public.orders) to service_role;
notify pgrst,'reload schema';
commit;
