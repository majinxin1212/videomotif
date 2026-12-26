-- Match the live_website index, including tracking parameters and www aliases.
begin;
create or replace function public.listing_website(address text)
returns text language sql immutable strict set search_path='' as $$
  select lower(regexp_replace(rtrim(split_part(split_part(address, '?',1),'#',1),'/'),'^https?://(www\.)?','','i'))
$$;
revoke all on function public.listing_website(text) from public,anon,authenticated;
grant execute on function public.listing_website(text) to service_role;

create index if not exists listing_owner_website on public.software_submissions
  (user_id,public.listing_website(official_url)) where tier<>'sponsored';

-- Return only the buyer's own identifiers. Another owner's live profile can
-- block a new listing but must never expose its private submission or order.
create or replace function public.listing_conflict(
  buyer uuid, address text, environment text, exclude_id uuid default null
) returns jsonb language sql stable security invoker set search_path='' as $$
  select case when s.user_id is distinct from buyer or s.tier='sponsored'
    then jsonb_build_object('listed',true)
    else jsonb_build_object('id',s.id,'status',s.status,'tier',s.tier,
      'orders',case when o.id is null then '[]'::jsonb else jsonb_build_array(to_jsonb(o)) end)
    end
  from public.software_submissions s
  left join lateral (
    select id,order_no,user_id,mode,status,sku from public.orders
    where submission_id=s.id and user_id=buyer and mode=environment
      and sku in ('submit:fastpass','submit:featured')
      and status in ('pending','paid','partially_refunded')
    order by created_at desc,id desc limit 1
  ) o on true
  where s.id is distinct from exclude_id
    and public.listing_website(s.official_url)=public.listing_website(address)
    and (s.published_at is not null or
      (s.user_id=buyer and s.tier<>'sponsored' and
        (o.id is not null or (s.tier='free' and s.status in ('pending','reviewing','changes_requested','approved')))))
  order by (s.published_at is not null) desc,(o.id is not null) desc,s.created_at desc,s.id
  limit 1
$$;
revoke all on function public.listing_conflict(uuid,text,text,uuid) from public,anon,authenticated;
grant execute on function public.listing_conflict(uuid,text,text,uuid) to service_role;

-- Both checkout RPCs insert the order in a single transaction. Serialize
-- competing plans here even when both browser tabs passed the initial read.
create or replace function public.guard_listing_checkout() returns trigger
language plpgsql security invoker set search_path='' as $$
declare address text;
begin
  select official_url into strict address from public.software_submissions
    where id=new.submission_id and user_id=new.user_id;
  perform pg_advisory_xact_lock(hashtextextended(public.listing_website(address),0));
  if public.listing_conflict(new.user_id,address,new.mode,new.submission_id) is not null then
    raise exception using errcode='23505',message='Existing listing or checkout';
  end if;
  return new;
end $$;
revoke all on function public.guard_listing_checkout() from public,anon,authenticated;
drop trigger if exists guard_listing_checkout on public.orders;
create trigger guard_listing_checkout before insert on public.orders
  for each row when (new.status='pending' and new.sku in ('submit:fastpass','submit:featured'))
  execute function public.guard_listing_checkout();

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
       -- A paid review can lose eligibility while waiting for delivery or retry.
       -- Free profiles keep the underlying review even after an upgrade refund.
       and (s.tier='free' or exists(
         select from public.orders o where o.submission_id=s.id and o.user_id=s.user_id
           and o.mode='prod' and o.status in ('paid','partially_refunded')
           and (o.payment_cases #>> '{listing_eligibility,status}') is distinct from 'open'))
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
