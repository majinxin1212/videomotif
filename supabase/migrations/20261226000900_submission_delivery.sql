-- Run after 00800. All delivery writes are made by verified server actions.
begin;
alter table public.software_submissions
  add column if not exists published_at timestamptz,
  add column if not exists first_published_at timestamptz,
  add column if not exists listing_slug text,
  add column if not exists ad_slot integer,
  add column if not exists ad_start timestamptz,
  add column if not exists ad_end timestamptz;
create unique index if not exists reserved_listing_slug on public.software_submissions(listing_slug) where listing_slug is not null;
create unique index if not exists live_website on public.software_submissions
  (lower(regexp_replace(rtrim(split_part(split_part(official_url, '?',1),'#',1),'/'),'^https?://(www\.)?','','i')))
  where published_at is not null;
-- Native ranges avoid a btree_gist extension dependency. Touching intervals are valid.
do $$ begin
  if not exists (select from pg_constraint where conrelid='public.software_submissions'::regclass and conname='ad_inventory') then
    alter table public.software_submissions
      add constraint valid_slot check (
        (ad_slot is null and ad_start is null and ad_end is null) or
        (tier='sponsored' and ad_slot is not null and ad_slot between 1 and 3
          and ad_start is not null and ad_end is not null and ad_start < ad_end)),
      add constraint ad_inventory exclude using gist
        (int4range(ad_slot,ad_slot,'[]') with &&, tstzrange(ad_start,ad_end,'[)') with &&)
        where (ad_slot is not null);
  end if;
end $$;

-- Review events double as a durable inbox. Never expose private event rows to clients.
alter table public.submission_events add column if not exists read_at timestamptz;
create or replace view public.submission_inbox with (security_invoker=true) as
select s.user_id,s.name,e.submission_id,e.revision,e.action,e.feedback,e.created_at,e.read_at,
  case when s.tier='free' then 'shared' else
    (select o.mode from public.orders o where o.submission_id=s.id and o.user_id=s.user_id order by o.created_at desc limit 1) end as mode
from public.submission_events e join public.software_submissions s on s.id=e.submission_id
where e.action in ('approve','reject','request_changes','publish','unpublish','schedule','cancel_ad');
grant update(read_at) on public.submission_events to service_role;

-- Project only public fields. Never publish sponsor billing descriptions or inferred specs.
create or replace view public.live_listings with (security_invoker=true) as
select s.listing_slug as slug,s.name,s.official_url,s.tagline,s.published_at,
  case when s.tier<>'sponsored' then s.description end as description,
  case when s.tier<>'sponsored' then s.pricing_url end as pricing_url,
  case when s.tier<>'sponsored' then s.category end as category,
  case when s.tier<>'sponsored' then s.platforms end as platforms,
  case when s.tier<>'sponsored' then s.pricing_model end as pricing_model,
  case when s.tier<>'sponsored' then s.free_export_max end as free_export_max,
  case when s.tier<>'sponsored' then s.watermark end as watermark,
  case when s.tier<>'sponsored' then s.account_required end as account_required,
  case when s.tier<>'sponsored' then s.ai_editing end as ai_editing,
  case when s.tier<>'sponsored' then s.auto_captions end as auto_captions,
  case when s.tier<>'sponsored' then s.beginner_friendly end as beginner_friendly,
  case when p.sku='submit:featured' then greatest(s.first_published_at,p.paid_at)+interval '720 hours' end as featured_until
from public.software_submissions s
left join lateral (
  select o.sku,o.paid_at from public.orders o where o.submission_id=s.id and o.mode='prod'
  and o.user_id=s.user_id and o.status in ('paid','partially_refunded')
  and (o.payment_cases #>> '{listing_eligibility,status}') is distinct from 'open'
  order by o.paid_at desc,o.id desc limit 1
) p on true
where s.published_at is not null and s.status='approved' and (s.tier='free' or p.sku is not null);

create or replace view public.active_sponsors with (security_invoker=true) as
select s.ad_slot,s.ad_end,s.name,s.official_url,s.tagline,
  substring(s.description from 'Brand Accent: (#[0-9A-Fa-f]{6})') as accent
from public.software_submissions s
where s.status='approved' and s.tier='sponsored' and s.ad_start<=now() and now()<s.ad_end
and exists (select from public.orders o where o.submission_id=s.id and o.user_id=s.user_id
  and o.mode='prod' and o.status in ('paid','partially_refunded') and o.sku in ('sponsor:1m','sponsor:3m','sponsor:6m')
  and (o.payment_cases #>> '{listing_eligibility,status}') is distinct from 'open');
revoke all on public.submission_inbox, public.live_listings, public.active_sponsors from public,anon,authenticated;
grant select on public.submission_inbox, public.live_listings, public.active_sponsors to service_role;

create or replace function public.deliver_submission(
  sid uuid,actor uuid,expected_revision integer,operation text,
  slug text default null,slot integer default null,starts timestamptz default null
) returns text language plpgsql security invoker set search_path=public,pg_temp set timezone='UTC' as $$
declare
  s software_submissions%rowtype;
  sku_paid text;
  months integer;
  message text;
begin
  if not exists(select from submission_reviewers where user_id=actor) then return 'denied'; end if;
  select * into s from software_submissions where id=sid and user_id<>actor for update;
  if not found then return 'denied'; end if;
  if s.revision is distinct from expected_revision then return 'stale'; end if;
  if s.status<>'approved' or s.refund_review then return 'locked'; end if;
  select sku into sku_paid from orders where submission_id=sid and user_id=s.user_id and mode='prod'
    and status in ('paid','partially_refunded') and (payment_cases #>> '{listing_eligibility,status}') is distinct from 'open'
    order by paid_at desc,id desc limit 1;
  if s.tier<>'free' and sku_paid is null then return 'payment'; end if;
  if operation in ('publish','schedule') and s.official_url !~* '^https?://[^/@[:space:]]+([/?#]|$)' then return 'invalid'; end if;
  if operation='publish' then
    if s.published_at is not null or (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$') is not true or length(slug)>80
      or (s.listing_slug is not null and s.listing_slug<>slug) then return 'invalid'; end if;
    update software_submissions set listing_slug=slug,published_at=now(),first_published_at=coalesce(first_published_at,now())
      where id=sid returning * into s;
  elsif operation='unpublish' and s.published_at is not null then
    update software_submissions set published_at=null where id=sid returning * into s;
  elsif operation='schedule' and s.tier='sponsored' then
    months:=case sku_paid when 'sponsor:1m' then 1 when 'sponsor:3m' then 3 when 'sponsor:6m' then 6 end;
    if months is null or (slot between 1 and 3) is not true or starts<now() or not isfinite(starts)
       or (s.ad_start is not null and s.ad_start<=now()) then return 'schedule'; end if;
    starts:=coalesce(starts,now());
    if s.ad_start=starts and s.ad_slot=slot then return 'unchanged'; end if;
    update software_submissions set ad_slot=slot,ad_start=starts,ad_end=starts+make_interval(months=>months)
      where id=sid returning * into s;
    message:='Slot '||slot||' · '||to_char(s.ad_start,'YYYY-MM-DD HH24:MI')||' – '||to_char(s.ad_end,'YYYY-MM-DD HH24:MI')||' UTC';
  elsif operation in ('cancel_ad','end_ad') and s.ad_end>now() then
    -- A future reservation can go live while a confirmation dialog is open.
    if (operation='cancel_ad') is distinct from (s.ad_start>now()) then return 'stale'; end if;
    if s.ad_start>now() then
      update software_submissions set ad_slot=null,ad_start=null,ad_end=null where id=sid returning * into s;
    else
      if s.ad_start>=now() then return 'stale'; end if;
      update software_submissions set ad_end=now() where id=sid returning * into s;
    end if;
  else return 'locked';
  end if;
  insert into submission_events(submission_id,revision,actor_id,action,from_status,to_status,feedback)
    values(sid,s.revision,actor,case when operation='end_ad' then 'cancel_ad' else operation end,'approved','approved',message);
  return 'ok';
exception when exclusion_violation then return 'overlap';
          when unique_violation then return 'duplicate';
end $$;
revoke all on function public.deliver_submission(uuid,uuid,integer,text,text,integer,timestamptz) from public,anon,authenticated;
grant execute on function public.deliver_submission(uuid,uuid,integer,text,text,integer,timestamptz) to service_role;

create or replace function public.release_refunded_delivery() returns trigger
language plpgsql security invoker set search_path=public,pg_temp as $$
begin
  update software_submissions set published_at=null,ad_slot=null,ad_start=null,ad_end=null
    where id=new.submission_id and tier<>'free' and (published_at is not null or ad_slot is not null)
    and not exists(select from orders where submission_id=new.submission_id and mode='prod' and status in ('paid','partially_refunded'));
  return new;
end $$;
drop trigger if exists release_refunded_delivery on public.orders;
create trigger release_refunded_delivery after update of status on public.orders
  for each row when (new.mode='prod' and new.status='refunded' and old.status is distinct from new.status)
  execute function public.release_refunded_delivery();
notify pgrst,'reload schema';
commit;
