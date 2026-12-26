begin;
-- No automatic backfill: previously offline profiles must not be made public.
drop function if exists public.deliver_submission(uuid,uuid,integer,text,text,integer,timestamptz);
drop function if exists public.save_listing_upgrade(jsonb,jsonb,jsonb);
drop view if exists public.submission_inbox;
revoke update(read_at) on public.submission_events from service_role;

create or replace function vm_mail.change_submission(
  sid uuid, actor uuid, expected_revision integer, environment text,
  operation text, patch jsonb default '{}', note text default null, retry boolean default false
) returns text language plpgsql security invoker set search_path=public,pg_temp set timezone='UTC' as $$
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
  candidate text;
  purchased text;
  months int;
  existing_profile boolean;
  approval_time timestamptz;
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
  -- Commit approval, public visibility and the review event together.
  -- Sandbox payments never create public content. Free rows are shared.
  if operation='approve' then
    if s.user_id is null then return 'denied'; end if;
    if environment='test' and s.tier='free' then return 'shared'; end if;
  end if;
  if operation='approve' and environment='prod' then
    if s.refund_review then return 'locked'; end if;
    if s.official_url !~* '^https?://[^/@[:space:]]+([/?#]|$)' then return 'invalid'; end if;
    if s.tier<>'free' then
      select sku into purchased from orders where submission_id=sid and mode='prod'
        and user_id=s.user_id and status in ('paid','partially_refunded')
        and (payment_cases #>> '{listing_eligibility,status}') is distinct from 'open'
        order by paid_at desc,id desc limit 1 for update nowait;
      if purchased is null then return 'payment'; end if;
    end if;
    perform pg_advisory_xact_lock(hashtextextended(listing_website(s.official_url),0));
    existing_profile:=coalesce(patch->'editorial'='true'::jsonb,false)
      or exists(select from software_submissions p where p.id<>sid and p.published_at is not null
        and listing_website(p.official_url)=listing_website(s.official_url));
    if existing_profile and s.tier<>'sponsored' then return 'duplicate'; end if;
    -- Do not let the sponsor's short profile preempt a separate directory submission.
    if s.tier='sponsored' and not existing_profile then
      existing_profile:=exists(select from software_submissions p where p.tier<>'sponsored'
        and listing_website(p.official_url)=listing_website(s.official_url)
        and p.status in ('draft','pending','reviewing','changes_requested')
        and (p.tier='free' or exists(select from orders o where o.submission_id=p.id
          and o.mode='prod' and o.status in ('paid','partially_refunded','pending'))));
    end if;

    if s.tier='sponsored' then
      months:=case purchased when 'sponsor:1m' then 1 when 'sponsor:3m' then 3 when 'sponsor:6m' then 6 end;
      if months is null then return 'payment'; end if;
      perform pg_advisory_xact_lock(hashtextextended('sponsor-capacity:prod',1));
      s.ad_start:=now();
      s.ad_end:=s.ad_start+make_interval(months=>months);
      select n into s.ad_slot from generate_series(1,3) n
        where not exists(select from software_submissions a where a.ad_slot=n
          and a.ad_start<s.ad_end and a.ad_end>s.ad_start)
        order by n limit 1;
      if s.ad_slot is null then return 'full'; end if;
    elsif s.tier<>'free' and purchased<>'submit:'||s.tier then return 'payment';
    end if;
    if not existing_profile then
      candidate:=trim(both '-' from left(regexp_replace(lower(s.name),'[^a-z0-9]+','-','g'),70));
      if candidate='' then candidate:='tool-'||left(s.id::text,8); end if;
      perform pg_advisory_xact_lock(hashtextextended(candidate,2));
      if candidate='constructor' or (patch->'reserved') ? candidate
          or exists(select from software_submissions where listing_slug=candidate and id<>sid) then
        candidate:=candidate||'-'||left(s.id::text,8);
      end if;
      if (patch->'reserved') ? candidate then return 'duplicate'; end if;
      approval_time:=coalesce(s.ad_start,now());
      s.listing_slug:=coalesce(s.listing_slug,candidate);
      s.published_at:=approval_time;
      s.first_published_at:=coalesce(s.first_published_at,approval_time);
    end if;
  end if;
  if operation not in ('edit','resubmit') then patch:='{}'; end if;
  updated:=jsonb_populate_record(s,patch);
  update software_submissions set
    listing_slug=s.listing_slug,published_at=s.published_at,first_published_at=s.first_published_at,
    ad_slot=s.ad_slot,ad_start=s.ad_start,ad_end=s.ad_end,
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
exception when lock_not_available then return 'stale';
          when exclusion_violation then return 'full';
          when unique_violation then return 'duplicate';
end;
$$;

revoke all on function vm_mail.change_submission(uuid,uuid,integer,text,text,jsonb,text,boolean) from public,anon,authenticated;
grant execute on function vm_mail.change_submission(uuid,uuid,integer,text,text,jsonb,text,boolean) to service_role;

-- A reviewer can take unsafe content offline without changing the financial ledger.
create or replace function public.take_submission_offline(sid uuid,actor uuid,expected_revision integer)
returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare s software_submissions%rowtype;
begin
  if not exists(select from submission_reviewers where user_id=actor) then return 'denied'; end if;
  select * into s from software_submissions where id=sid and user_id<>actor for update;
  if not found then return 'denied'; end if;
  if s.revision is distinct from expected_revision then return 'stale'; end if;
  if s.status<>'approved' or (s.published_at is null and coalesce(s.ad_end>now(),false)=false) then return 'locked'; end if;
  update software_submissions set published_at=null,
    ad_end=case when ad_end>now() then now() else ad_end end,
    ad_start=case when ad_start>=now() then now()-interval '1 microsecond' else ad_start end
    where id=sid returning * into s;
  insert into submission_events(submission_id,revision,actor_id,action,from_status,to_status)
    values(sid,s.revision,actor,'unpublish','approved','approved');
  return 'ok';
end $$;
revoke all on function public.take_submission_offline(uuid,uuid,integer) from public,anon,authenticated;
grant execute on function public.take_submission_offline(uuid,uuid,integer) to service_role;

create or replace function vm_mail.message(product text,action text,feedback text,can_retry boolean,sid uuid)
returns jsonb language sql immutable security invoker set search_path='' as $$
 select jsonb_build_object(
  'subject',case action when 'approve' then 'VideoMotif approved your submission'
    when 'request_changes' then 'VideoMotif needs more information'
    when 'reject' then 'Your VideoMotif submission was declined' end,
  'text',concat_ws(E'\n\n',
    'Hello,',
    'We reviewed your submission for '||regexp_replace(product,'[[:cntrl:]]',' ','g')||'.',
    case action when 'approve' then 'Your submission was approved.'
      when 'request_changes' then 'Please update your details and resubmit for review.'
      when 'reject' then case when can_retry then 'Your submission was declined. You can edit it and resubmit for review.'
        else 'Your submission was declined. This decision is final.' end end,
    case when action<>'approve' and nullif(btrim(feedback),'') is not null then 'Reviewer feedback:'||E'\n'||feedback end,
    'For help, contact support@videomotif.com and include your submission ID: '||sid,
    'VideoMotif editorial team'));
$$;
revoke all on function vm_mail.message(text,text,text,boolean,uuid) from public,anon,authenticated,service_role;

-- Keep immutable audit records but accept only sync and retry.
create or replace function public.payment_operation(operator_id uuid, environment text, subject text,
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
  else raise exception 'Invalid operation'; end if;
  insert into payment_actions(mode,target,reference,actor,operation,reason,outcome,before_status,after_status,
    remote_paid,remote_refund,remote_reference,attempt)
  values(environment,subject,coalesce(item.order_no,item.event_key),operator_id,op,btrim(memo),result,item.status,new_status,
    (snapshot->>'amountCents')::int,(snapshot->>'refundedCents')::int,snapshot->>'providerPaymentId',receipt.attempts);
  return response||jsonb_build_object('outcome',result);
end $$;
revoke all on function public.payment_operation(uuid,text,text,bigint,text,text,text,jsonb,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.payment_operation(uuid,text,text,bigint,text,text,text,jsonb,jsonb,boolean) to service_role;

notify pgrst,'reload schema';
commit;
