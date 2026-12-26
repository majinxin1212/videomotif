begin;

-- Keep pending orders in the capacity count until payment reconciliation
-- confirms closure. The caller can also check recently expired reservations
-- on demand if a checkout.expired webhook is missing.
create or replace function public.sponsor_inventory(
  environment text, buyer uuid default null, address text default null
) returns jsonb language sql stable security invoker set search_path='' as $$
  with held as (
    select s.id,s.user_id,s.official_url,s.ad_end,o.id order_id,o.order_no,o.status,
      o.confirming_at,o.checked_at,o.expires_at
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
      order by (status='pending') desc,order_id limit 1),
    -- Service-only compare-and-set hints. After the first day, only the
    -- regular reconciliation worker follows up on unresolved payments.
    'due',array(
      select jsonb_build_object('id',h.order_id,'checked_at',h.checked_at)
      from held h
      where h.status='pending' and h.confirming_at is null and h.user_id is not null
        and h.expires_at between now()-interval '1 day' and now()
        and (h.checked_at is null or h.checked_at<h.expires_at
          or h.checked_at<now()-case when h.expires_at>now()-interval '10 minutes'
            then interval '1 minute' else interval '1 hour' end)
        and exists(select 1 from public.payments p where p.order_id=h.order_id
          and p.mode=environment and p.provider='waffo' and p.status='initiated'
          and p.checkout_session_id is not null and p.expires_at<=now())
      order by h.checked_at nulls first,h.order_id limit 3
    )
  ) from held where environment in ('test','prod')
$$;
revoke all on function public.sponsor_inventory(text,uuid,text) from public,anon,authenticated;
grant execute on function public.sponsor_inventory(text,uuid,text) to service_role;

notify pgrst,'reload schema';
commit;
