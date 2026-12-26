-- Keep the four-argument RPC available to previous deployments. New clients
-- must provide the revision shown to the buyer, even when closure is deferred.
begin;
create or replace function public.submit_closed_listing_free_checked(
  oid uuid, owner_id uuid, environment text, free_key text, expected_revision integer
) returns boolean language plpgsql security invoker set search_path='' as $$
declare
  sid uuid;
  draft_revision integer;
begin
  -- Same order as close_checkout and payment fulfillment. Do not acquire
  -- payment locks after the order. The existing RPC rechecks eligibility.
  select o.submission_id into sid from public.orders o
    where o.id=oid and o.user_id=owner_id and o.mode=environment
      and o.status in ('expired','canceled')
    for update;
  if not found then return false; end if;

  select s.revision into draft_revision from public.software_submissions s
    where s.id=sid and s.user_id=owner_id and s.status='draft'
      and s.tier in ('fastpass','featured')
    for update;
  if not found or draft_revision is distinct from expected_revision then
    return false;
  end if;

  -- Both locks survive the nested call. The submission trigger increments
  -- revision on conversion, invalidating concurrent edit forms.
  if not public.submit_closed_listing_free(oid,owner_id,environment,free_key) then
    return false;
  end if;
  insert into public.submission_events
    (submission_id,revision,actor_id,action,from_status,to_status,changed_fields)
    select sid,s.revision,owner_id,'switch_free','draft','pending',array['tier']
    from public.software_submissions s where s.id=sid;
  return true;
end;
$$;
revoke all on function public.submit_closed_listing_free_checked(uuid,uuid,text,text,integer)
  from public,anon,authenticated;
grant execute on function public.submit_closed_listing_free_checked(uuid,uuid,text,text,integer)
  to service_role;
notify pgrst,'reload schema';
commit;
