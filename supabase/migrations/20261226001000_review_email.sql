-- Transactional outbox. No backfill and no network access in a review request.
begin;
create schema if not exists vm_mail;
revoke all on schema vm_mail from public, anon, authenticated;
grant usage on schema vm_mail to service_role;
create table if not exists vm_mail.jobs (
  submission_id uuid not null,
  revision integer not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  product text not null,
  can_retry boolean not null,
  created_at timestamptz not null default now(),
  due_at timestamptz not null default now(),
  attempts integer not null default 0,
  state text not null default 'pending' check (state in ('pending','accepted','failed','skipped')),
  provider_id text,
  accepted_at timestamptz,
  last_error text,
  primary key (submission_id,revision),
  foreign key (submission_id,revision) references public.submission_events(submission_id,revision) on delete cascade
);
create index if not exists review_email_due on vm_mail.jobs(due_at) where state='pending';
create index if not exists review_email_owner on vm_mail.jobs(owner_id);
alter table vm_mail.jobs enable row level security;
revoke all on vm_mail.jobs from public, anon, authenticated, service_role;
grant insert(submission_id,revision,owner_id,product,can_retry) on vm_mail.jobs to service_role;

-- Preserve 00800's signature, permissions and row locking. Keeping environment
-- at the RPC boundary distinguishes test decisions on shared free submissions.
do $$ begin
  if to_regprocedure('vm_mail.change_submission(uuid,uuid,integer,text,text,jsonb,text,boolean)') is null then
    alter function public.change_submission(uuid,uuid,integer,text,text,jsonb,text,boolean) set schema vm_mail;
  end if;
end $$;
create or replace function public.change_submission(
 sid uuid, actor uuid, expected_revision integer, environment text,
 operation text, patch jsonb default '{}', note text default null, retry boolean default false
) returns text language plpgsql security invoker set search_path='' as $$
declare result text;
begin
  result:=vm_mail.change_submission(sid,actor,expected_revision,environment,operation,patch,note,retry);
  if result='ok' and environment='prod' and operation in ('approve','request_changes','reject') then
    insert into vm_mail.jobs(submission_id,revision,owner_id,product,can_retry)
      select id,revision,user_id,name,allow_resubmit from public.software_submissions
      where id=sid and user_id is not null;
  end if;
  return result;
end $$;
revoke all on function public.change_submission(uuid,uuid,integer,text,text,jsonb,text,boolean),
 vm_mail.change_submission(uuid,uuid,integer,text,text,jsonb,text,boolean) from public,anon,authenticated;
grant execute on function public.change_submission(uuid,uuid,integer,text,text,jsonb,text,boolean),
 vm_mail.change_submission(uuid,uuid,integer,text,text,jsonb,text,boolean) to service_role;

create or replace function vm_mail.message(product text,action text,feedback text,can_retry boolean,sid uuid)
returns jsonb language sql immutable security invoker set search_path='' as $$
 select jsonb_build_object(
  'subject',case action when 'approve' then 'VideoMotif approved your submission'
    when 'request_changes' then 'VideoMotif needs more information'
    when 'reject' then 'Your VideoMotif submission was declined' end,
  'text',concat_ws(E'\n\n',
    'Hello,',
    'We reviewed your submission for '||regexp_replace(product,'[[:cntrl:]]',' ','g')||'.',
    case action when 'approve' then 'Your submission was approved. Publication and sponsor scheduling are separate steps. Check your submission for the latest status.'
      when 'request_changes' then 'Please update your details and resubmit for review.'
      when 'reject' then case when can_retry then 'Your submission was declined. You can edit it and resubmit for review.'
        else 'Your submission was declined. This decision is final. Check any related payment separately in My orders.' end end,
    case when action<>'approve' and nullif(btrim(feedback),'') is not null then 'Reviewer feedback:'||E'\n'||feedback end,
    'View your submission: https://videomotif.com/submissions/'||sid,
    'VideoMotif editorial team'));
$$;
revoke all on function vm_mail.message(text,text,text,boolean,uuid) from public,anon,authenticated,service_role;

-- A worker can deliver only current decisions for an unchanged, verified account.
create or replace function vm_mail.process() returns integer
language plpgsql security invoker set search_path='' as $$
declare
 j vm_mail.jobs%rowtype; recipient text; body jsonb; outcome text; n integer:=0;
begin
 for j in select * from vm_mail.jobs where state='pending' and due_at<=now()
   order by due_at,submission_id,revision limit 5 for update skip locked loop
   if j.created_at<=clock_timestamp()-interval '23 hours' then
     update vm_mail.jobs set state='failed',last_error='expired'
       where submission_id=j.submission_id and revision=j.revision;
     continue;
   end if;
   select u.email,vm_mail.message(j.product,e.action,e.feedback,j.can_retry,j.submission_id)
     into recipient,body
     from public.submission_events e join public.software_submissions s on s.id=e.submission_id
     join auth.users u on s.user_id=u.id
     where e.submission_id=j.submission_id and e.revision=j.revision and s.user_id=j.owner_id
       and u.email_confirmed_at is not null and u.deleted_at is null and not u.is_anonymous
       and u.email is not null and u.email !~ '[[:space:],;<>]' and u.email_confirmed_at<=j.created_at
       and e.action in ('approve','reject','request_changes') and e.to_status=s.status
       and not exists(select from public.submission_events later where later.submission_id=s.id
         and later.revision>j.revision and later.action in ('approve','reject','request_changes','withdraw','resubmit'));
   if not found then
     update vm_mail.jobs set state='skipped',last_error='recipient_or_decision_changed'
       where submission_id=j.submission_id and revision=j.revision;
     continue;
   end if;
   begin
     outcome:=vm_mail.send_message(recipient,body,'vm-review/'||j.submission_id||'/'||j.revision);
   exception when others then outcome:='transport_error';
   end;
   n:=n+1;
   if outcome like 'accepted:%' then
     update vm_mail.jobs set state='accepted',accepted_at=clock_timestamp(),provider_id=substr(outcome,10),
       attempts=attempts+1,last_error=null where submission_id=j.submission_id and revision=j.revision;
   else
     update vm_mail.jobs set last_error=outcome,attempts=attempts+1,
       state=case when attempts>=7 or outcome like 'permanent:%' then 'failed' else 'pending' end,
       due_at=now()+make_interval(mins=>least(120,1<<attempts))
       where submission_id=j.submission_id and revision=j.revision;
   end if;
 end loop;
 return n;
end $$;
revoke all on function vm_mail.process() from public,anon,authenticated,service_role;
notify pgrst,'reload schema';
commit;
