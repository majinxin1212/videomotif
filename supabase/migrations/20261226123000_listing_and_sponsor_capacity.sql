begin;

-- Share the checkout lock and URL comparison with 01003. Free listings
-- are shared, so sandbox orders must never block a production insert.
create or replace function public.guard_free_listing() returns trigger
language plpgsql security invoker set search_path=public,pg_temp as $$
begin
  if tg_op='UPDATE' and old.tier='free'
    and listing_website(old.official_url)=listing_website(new.official_url)
    and not (new.status='pending' and old.status in ('withdrawn','rejected'))
    then return new; end if;
  perform pg_advisory_xact_lock(hashtextextended(listing_website(new.official_url),0));
  if listing_conflict(new.user_id,new.official_url,'prod',new.id) is not null then
    raise exception using errcode='23505',message='Existing listing or checkout';
  end if;
  return new;
end $$;
revoke all on function public.guard_free_listing() from public,anon,authenticated;
drop trigger if exists guard_free_listing on public.software_submissions;
create trigger guard_free_listing before insert or update of official_url,tier,status
  on public.software_submissions for each row when (new.tier='free')
  execute function public.guard_free_listing();

-- A pending checkout holds a place until the provider confirms closure.
-- Approval and future bookings retain it until refund or end of delivery.
create or replace function public.sponsor_inventory(
  environment text, buyer uuid default null, address text default null
) returns jsonb language sql stable security invoker set search_path='' as $$
  with held as (
    select s.id,s.user_id,s.official_url,s.ad_end,o.id order_id,o.order_no,o.status
    from public.software_submissions s join public.orders o on o.submission_id=s.id
    where s.tier='sponsored' and o.mode=environment and o.sku in ('sponsor:1m','sponsor:3m','sponsor:6m')
      and o.status in ('pending','paid','partially_refunded')
      and (o.payment_cases #>> '{listing_eligibility,status}') is distinct from 'open'
      and (s.ad_end is null or s.ad_end>now())
  )
  select jsonb_build_object(
    'remaining',greatest(0,3-count(distinct id)),
    'next_end',min(ad_end),
    'existing',(select jsonb_build_object('id',id,'order_id',order_id,'order_no',order_no,'status',status)
      from held where user_id=buyer and public.listing_website(official_url)=public.listing_website(address)
      order by (status='pending') desc,order_id limit 1)
  ) from held where environment in ('test','prod')
$$;
revoke all on function public.sponsor_inventory(text,uuid,text) from public,anon,authenticated;
grant execute on function public.sponsor_inventory(text,uuid,text) to service_role;

create or replace function public.guard_sponsor_checkout() returns trigger
language plpgsql security invoker set search_path=public,pg_temp as $$
declare address text; inventory jsonb;
begin
  select official_url into strict address from software_submissions
    where id=new.submission_id and user_id=new.user_id and tier='sponsored';
  -- Serialize the final check in save_checkout, even across different URLs.
  perform pg_advisory_xact_lock(hashtextextended('sponsor-capacity:'||new.mode,1));
  inventory:=sponsor_inventory(new.mode,new.user_id,address);
  if inventory->>'existing' is not null or (inventory->>'remaining')::int<1 then
    -- Accept a verified late receipt into the ledger, but do not displace a
    -- newer reservation. The existing payment exceptions queue owns the case.
    if tg_op='UPDATE' then
      new.payment_cases:=new.payment_cases || jsonb_build_object('listing_eligibility',
        jsonb_build_object('status','open','time',now(),'type','sponsor_capacity'));
      return new;
    end if;
    raise exception using errcode='23505',message='Existing sponsorship or no vacancy';
  end if;
  return new;
end $$;
revoke all on function public.guard_sponsor_checkout() from public,anon,authenticated;
drop trigger if exists guard_sponsor_checkout on public.orders;
create trigger guard_sponsor_checkout before insert on public.orders for each row
  when (new.status='pending' and new.sku in ('sponsor:1m','sponsor:3m','sponsor:6m'))
  execute function public.guard_sponsor_checkout();
drop trigger if exists guard_late_sponsor on public.orders;
create trigger guard_late_sponsor before update of status on public.orders for each row
  when (old.status='expired' and new.status in ('paid','partially_refunded')
    and new.sku in ('sponsor:1m','sponsor:3m','sponsor:6m'))
  execute function public.guard_sponsor_checkout();
notify pgrst,'reload schema';
commit;
