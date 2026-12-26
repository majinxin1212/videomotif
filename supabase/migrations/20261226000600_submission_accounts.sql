begin;
drop policy if exists "Allow public insert software submissions" on public.software_submissions;
revoke insert, update, delete on public.software_submissions from anon, authenticated;
alter table public.software_submissions
  add column if not exists user_id uuid,
  add column if not exists intent_key text,
  drop constraint if exists software_submissions_status_check,
  add constraint software_submissions_status_check check (status in
    ('draft','pending','reviewing','changes_requested','approved','rejected','withdrawn'));
alter table public.orders
  add column if not exists user_id uuid,
  add column if not exists expires_at timestamptz,
  add column if not exists confirming_at timestamptz,
  add column if not exists canceled_at timestamptz;
alter table public.payments add column if not exists expires_at timestamptz;

-- Older installations may already have a user_id column without a foreign key.
-- Keep existing links and reject incompatible definitions without casting data.
do $$
declare
  rel regclass;
  col smallint;
begin
  foreach rel in array array['public.software_submissions'::regclass, 'public.orders'::regclass] loop
    select attnum into col from pg_attribute
      where attrelid=rel and attname='user_id' and not attisdropped and atttypid='uuid'::regtype;
    if col is null then
      raise exception 'Expected %.user_id to have type uuid. No data was converted.', rel;
    end if;
    if not exists (
      select 1 from pg_constraint where conrelid=rel and contype='f'
        and conkey=array[col] and confrelid='auth.users'::regclass
        and confkey=array[(select attnum from pg_attribute where attrelid='auth.users'::regclass and attname='id')]
    ) then
      execute format('alter table %s add foreign key (user_id) references auth.users(id) on delete set null', rel);
    end if;
  end loop;
end;
$$;

create index if not exists submission_owner on public.software_submissions(user_id, created_at desc, id desc);
create unique index if not exists submission_active_intent on public.software_submissions(user_id,intent_key)
  where status in ('draft','pending','reviewing','changes_requested');
create index if not exists order_owner on public.orders(user_id,mode,created_at desc,id desc);

-- Preserve existing access for uniquely matched verified buyers. Never infer
-- the owner of a free submission from a public contact field.
with verified as (
  select lower(email) email, min(id::text)::uuid id from auth.users
  where email_confirmed_at is not null and not is_anonymous and deleted_at is null
  group by lower(email) having count(*)=1
)
update public.orders o set user_id=v.id from verified v where o.user_id is null and lower(o.buyer_email)=v.email
  and not exists (select 1 from public.software_submissions s
    where s.id=o.submission_id and s.user_id is not null and s.user_id<>v.id);
update public.orders set expires_at=created_at + interval '24 hours' where status='pending' and expires_at is null;
update public.software_submissions s set user_id=m.owner_id from (
  select submission_id,min(user_id::text)::uuid owner_id from public.orders
  group by submission_id having count(distinct user_id)=1 and bool_and(user_id is not null)
) m where m.submission_id=s.id and s.user_id is null and s.tier <> 'free';
update public.software_submissions s set status='draft'
where tier <> 'free' and status='pending' and not exists (
  select 1 from public.orders o where o.submission_id=s.id and o.status in ('paid','partially_refunded')
);

create or replace function public.save_checkout(submission jsonb, purchase jsonb, attempt jsonb)
returns void language plpgsql security invoker set search_path = public, pg_temp as $$
declare
  s software_submissions%rowtype;
  o orders%rowtype;
  deadline timestamptz := (attempt->>'expiresAt')::timestamptz;
begin
  s := jsonb_populate_record(null::software_submissions, submission);
  if s.user_id is null or s.tier='free' or nullif(s.intent_key,'') is null
    or nullif(purchase->>'buyerEmail','') is null or nullif(attempt->>'sessionId','') is null
    or nullif(attempt->>'provider','') is null or (attempt->>'checkoutUrl' like 'https://%') is not true
    or deadline is null or deadline <= now() then raise exception 'Invalid checkout'; end if;
  s.created_at := now();
  s.status := 'draft';
  insert into software_submissions select s.*;
  insert into orders(id,order_no,submission_id,user_id,sku,mode,item_name,amount_cents,currency,buyer_email,client_ip,expires_at)
    values ((purchase->>'id')::uuid,purchase->>'order_no',s.id,s.user_id,purchase->>'sku',
      coalesce(purchase->>'mode',''),purchase->>'item_name',(purchase->>'amount_cents')::integer,
      purchase->>'currency',purchase->>'buyerEmail',s.submitter_ip,least(deadline,now()+interval '24 hours')) returning * into o;
  insert into payments(id,order_id,provider,mode,checkout_session_id,amount_cents,currency,checkout_url,expires_at)
    values ((attempt->>'id')::uuid,o.id,attempt->>'provider',o.mode,attempt->>'sessionId',o.amount_cents,o.currency,
      attempt->>'checkoutUrl',deadline);
end;
$$;

-- Runs inside the same transaction for webhooks and active reconciliation.
create or replace function public.sync_submission_review() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if new.status in ('paid','partially_refunded') then
    update software_submissions set status='pending'
      where id=new.submission_id and status='draft' and tier <> 'free';
  elsif new.status in ('expired','canceled','refunded') then
    update software_submissions set intent_key=null,
      status=case when status='pending' then 'draft' else status end
      where id=new.submission_id and tier <> 'free' and not exists (
        select 1 from orders where submission_id=new.submission_id and id<>new.id
          and status in ('pending','paid','partially_refunded'));
  end if;
  return new;
end;
$$;
drop trigger if exists sync_submission_review on public.orders;
create trigger sync_submission_review after update of status on public.orders
  for each row when (old.status is distinct from new.status) execute function public.sync_submission_review();

-- Called only after provider confirmation. Match apply_payment_event's lock order.
create or replace function public.close_checkout(oid uuid, aid uuid, owner_id uuid, environment text, reason text)
returns boolean language plpgsql security invoker set search_path = public, pg_temp as $$
declare
  p payments%rowtype;
  o orders%rowtype;
begin
  select * into strict p from payments where id=aid and order_id=oid and mode=environment for update;
  select * into strict o from orders where id=oid and mode=environment and user_id is not distinct from owner_id for update;
  if o.confirming_at is not null or reason is null or reason not in ('expired','canceled') or
     (reason='expired' and (o.expires_at is null or o.expires_at>now())) or
     (reason='canceled' and owner_id is null) or
     o.status not in ('pending','expired') or p.status not in ('initiated','expired') or
     exists(select 1 from payments where order_id=oid and id<>aid and status not in ('expired','failed'))
    then return false; end if;
  update payments set status='expired',updated_at=now() where id=aid;
  update orders set status=reason,updated_at=now(),
    canceled_at=case when reason='canceled' then now() end where id=oid;
  return true;
end;
$$;
revoke all on function public.close_checkout(uuid,uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.close_checkout(uuid,uuid,uuid,text,text) to service_role;
notify pgrst,'reload schema';
commit;
