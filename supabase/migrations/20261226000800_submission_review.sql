-- Apply after 00700. No reviewer is provisioned implicitly.
begin;
alter table public.software_submissions
  add column if not exists revision integer not null default 0,
  add column if not exists review_note text,
  add column if not exists allow_resubmit boolean not null default false,
  add column if not exists refund_review boolean not null default false,
  add column if not exists modified_at timestamptz,
  add column if not exists resubmitted_at timestamptz;

create table if not exists public.submission_reviewers (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.submission_events (
  submission_id uuid not null references public.software_submissions(id) on delete cascade,
  revision integer not null,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  from_status text not null,
  to_status text not null,
  feedback text,
  changed_fields text[] not null default '{}',
  created_at timestamptz not null default now(),
  primary key(submission_id,revision)
);
alter table public.submission_reviewers enable row level security;
alter table public.submission_events enable row level security;
revoke all on public.submission_reviewers,public.submission_events from public,anon,authenticated;
grant select on public.submission_reviewers to service_role;
grant select,insert on public.submission_events to service_role;

-- Also invalidate open forms when the payment transaction changes review status.
create or replace function public.bump_submission_revision() returns trigger
language plpgsql security invoker set search_path=public,pg_temp as $$
begin
  -- save_checkout uses jsonb_populate_record and explicitly inserts null defaults.
  if tg_op='INSERT' then
    new.revision:=0;
    new.allow_resubmit:=false;
    new.refund_review:=false;
    return new;
  end if;
  -- Closing an unpaid checkout clears only its intent key. The owner may
  -- finish the same withdrawal without invalidating their form.
  if (to_jsonb(old)-'intent_key')=(to_jsonb(new)-'intent_key') then return new; end if;
  new.revision:=old.revision+1;
  new.modified_at:=now();
  return new;
end;
$$;
drop trigger if exists initialize_submission_review on public.software_submissions;
create trigger initialize_submission_review before insert on public.software_submissions
  for each row execute function public.bump_submission_revision();
drop trigger if exists bump_submission_revision on public.software_submissions;
create trigger bump_submission_revision before update on public.software_submissions
  for each row when (old.* is distinct from new.*)
  execute function public.bump_submission_revision();

create or replace function public.change_submission(
  sid uuid, actor uuid, expected_revision integer, environment text,
  operation text, patch jsonb default '{}', note text default null, retry boolean default false
) returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare
  s software_submissions%rowtype;
  updated software_submissions%rowtype;
  fields text[]:='{}';
  paid boolean;
  staff boolean:=operation in ('start','approve','request_changes','reject');
  next_status text;
  feedback text:=nullif(btrim(note),'');
  permit boolean;
  financial_review boolean;
begin
  if actor is null or environment is null or environment not in ('test','prod')
    or operation is null or jsonb_typeof(patch) is distinct from 'object' then return 'invalid'; end if;
  if staff and not exists(select 1 from submission_reviewers where user_id=actor) then return 'denied'; end if;
  select * into s from software_submissions where id=sid and (staff or user_id=actor) for update;
  if not found or (staff and s.user_id=actor) then return 'denied'; end if;
  if s.revision is distinct from expected_revision then return 'stale'; end if;
  if s.tier<>'free' and not exists(select 1 from orders where submission_id=sid and mode=environment
      and user_id is not distinct from s.user_id) then return 'denied'; end if;
  select exists(select 1 from orders where submission_id=sid and mode=environment
    and user_id is not distinct from s.user_id and status in ('paid','partially_refunded')
    and (payment_cases #>> '{listing_eligibility,status}') is distinct from 'open') into paid;
  next_status:=s.status;
  permit:=s.allow_resubmit;
  financial_review:=s.refund_review;
  if staff then
    if s.status not in ('pending','reviewing') or (s.tier<>'free' and not paid) then return 'locked'; end if;
    if operation='start' and s.status<>'pending' then return 'stale'; end if;
    if operation in ('request_changes','reject') and (feedback is null or length(feedback)>1000)
      then return 'reason'; end if;
    next_status:=case operation when 'start' then 'reviewing' when 'approve' then 'approved'
      when 'request_changes' then 'changes_requested' when 'reject' then 'rejected' end;
    permit:=operation='request_changes' or (operation='reject' and coalesce(retry,false));
    financial_review:=paid and operation='reject' and not permit;
    if operation in ('start','approve') then feedback:=null; end if;
  elsif operation='withdraw' then
    if s.status not in ('pending','draft','reviewing','changes_requested') then return 'locked'; end if;
    if exists(select 1 from orders where submission_id=sid and status='pending') then return 'checkout'; end if;
    next_status:='withdrawn';
    permit:=not paid;
    financial_review:=paid;
    feedback:=null;
  elsif operation in ('edit','resubmit') then
    if s.status not in ('draft','pending','changes_requested','rejected','withdrawn')
      or (s.status in ('rejected','withdrawn') and not s.allow_resubmit)
      or s.refund_review then return 'locked'; end if;
    if operation='resubmit' then
      if s.status not in ('changes_requested','rejected','withdrawn') then return 'locked'; end if;
      if s.tier<>'free' and not paid and s.status<>'withdrawn' then return 'payment'; end if;
      next_status:=case when s.tier<>'free' and not paid then 'draft' else 'pending' end;
      permit:=false;
      feedback:=null;
    else
      feedback:=s.review_note;
    end if;
    if exists(select 1 from jsonb_object_keys(patch) k where k not in
      ('name','official_url','contact_email','tagline','category','platforms','pricing_model','pricing_url',
       'free_export_max','watermark','description','logo_url','screenshot_url','demo_video_url','promo_code',
       'backlink_url','browser_supported','intent_key')) then return 'invalid'; end if;
    if (patch ? 'official_url' and patch->>'official_url' is distinct from s.official_url) then
      if s.tier<>'free' or exists(select 1 from orders where submission_id=sid and status in ('paid','pending','partially_refunded'))
        then return 'identity'; end if;
      if (patch->>'intent_key' ~ '^[0-9a-f]{64}$') is not true then return 'invalid'; end if;
    else
      patch:=patch-'intent_key';
    end if;
    select coalesce(array_agg(k order by k),'{}') into fields
      from jsonb_object_keys(patch) k where to_jsonb(s)->k is distinct from patch->k;
    if operation='edit' and cardinality(fields)=0 then return 'unchanged'; end if;
  else return 'invalid';
  end if;
  if operation not in ('edit','resubmit') then patch:='{}'; end if;
  updated:=jsonb_populate_record(s,patch);
  update software_submissions set
    name=updated.name, official_url=updated.official_url, contact_email=updated.contact_email,
    tagline=updated.tagline,category=updated.category,platforms=updated.platforms,
    pricing_model=updated.pricing_model,pricing_url=updated.pricing_url,free_export_max=updated.free_export_max,
    watermark=updated.watermark,description=updated.description,logo_url=updated.logo_url,
    screenshot_url=updated.screenshot_url,demo_video_url=updated.demo_video_url,promo_code=updated.promo_code,
    backlink_url=updated.backlink_url,browser_supported=updated.browser_supported,intent_key=updated.intent_key,
    status=next_status,review_note=feedback,allow_resubmit=permit,refund_review=financial_review,
    resubmitted_at=case when operation='resubmit' then now() else resubmitted_at end
    where id=sid returning * into updated;
  insert into submission_events(submission_id,revision,actor_id,action,from_status,to_status,feedback,changed_fields)
    values(sid,updated.revision,actor,operation,s.status,updated.status,case when staff then feedback end,fields);
  return 'ok';
exception when unique_violation then return 'duplicate';
end;
$$;
revoke all on function public.change_submission(uuid,uuid,integer,text,text,jsonb,text,boolean) from public,anon,authenticated;
grant execute on function public.change_submission(uuid,uuid,integer,text,text,jsonb,text,boolean) to service_role;
notify pgrst,'reload schema';
commit;
