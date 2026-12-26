-- Serialize concurrent buyer actions.
begin;

create or replace function public.guard_checkout_instruction() returns trigger
language plpgsql security invoker set search_path='' as $$
declare
  oid uuid;
  sid uuid;
begin
  -- Follow close_checkout's lock order: payment, order, then submission.
  -- Serialize all three instructions, not unrelated operator notes.
  select p.order_id into oid from public.payments p
    where p.order_id=new.reference::uuid and p.mode=new.mode
      and new.target='checkout:'||p.id and p.status='initiated'
    for update;
  select o.submission_id into sid from public.orders o
    where o.id=oid and o.id::text=new.reference and o.mode=new.mode
      and o.user_id=new.actor and o.status='pending' and o.confirming_at is null
    for update;
  if sid is null or new.outcome not in ('cancel','free','withdraw') then
    raise exception 'Checkout has changed' using errcode='VM002';
  end if;

  -- A second tab may have read an empty log. Its caller reads the winning
  -- instruction after the insert, even when this trigger skips the duplicate.
  if exists(select from public.payment_actions a
    where a.mode=new.mode and a.target=new.target and a.reference=new.reference
      and a.actor=new.actor and a.operation='note') then
    return null;
  end if;
  if new.outcome='withdraw' then
    perform from public.software_submissions s
      where s.id=sid and s.user_id=new.actor and s.status='draft'
        and s.revision=new.attempt
      for update;
    if not found then
      raise exception 'Submission has changed' using errcode='VM002';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.guard_checkout_instruction() from public,anon,authenticated;
drop trigger if exists guard_checkout_instruction on public.payment_actions;
create trigger guard_checkout_instruction before insert on public.payment_actions
  for each row when (new.operation='note' and new.target like 'checkout:%')
  execute function public.guard_checkout_instruction();

create or replace function public.guard_pending_withdrawal() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  -- The edit already holds the submission lock. Read the log without taking
  -- payment locks in reverse order. Expiry can precede completion of the
  -- withdrawal, so guard the same revision through that gap too.
  if exists(
    select from public.orders o
    join public.payments p on p.order_id=o.id and p.mode=o.mode
    join lateral (
      select a.outcome,a.attempt from public.payment_actions a
      where a.mode=o.mode and a.target='checkout:'||p.id and a.reference=o.id::text
        and a.actor=old.user_id and a.operation='note'
      order by a.id limit 1
    ) first_note on true
    where o.submission_id=old.id and o.user_id=old.user_id
      and ((o.status='pending' and p.status='initiated')
        or (o.status='expired' and p.status='expired'))
      and first_note.outcome='withdraw' and first_note.attempt=old.revision
  ) then
    raise exception 'Withdrawal pending' using errcode='VM001';
  end if;
  return new;
end;
$$;
revoke all on function public.guard_pending_withdrawal() from public,anon,authenticated;
drop trigger if exists guard_pending_withdrawal on public.software_submissions;
-- AFTER sees the revision assigned by bump_submission_revision. Releasing
-- intent_key alone does not bump it. Paid transitions and withdrawal pass.
create trigger guard_pending_withdrawal after update on public.software_submissions
  for each row when (old.status='draft' and new.user_id=old.user_id
    and new.revision<>old.revision and (new.status='draft' or new.tier='free'))
  execute function public.guard_pending_withdrawal();
commit;
