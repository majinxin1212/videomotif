-- Hosted Supabase transport. The worker runs as the database job owner only.
begin;
create schema if not exists extensions;
do $$
declare fn regprocedure;
begin
  -- Embedded PostgreSQL test databases supply a mock transport instead.
  if not exists(select from pg_available_extensions where name='pg_cron') and to_regclass('vault.secrets') is null then return; end if;
  create extension if not exists pg_cron;
  if not exists(select from pg_extension where extname='http') then
    create extension http with schema extensions;
    -- Restrict only the new HTTP functions, leaving pre-existing installations alone.
    for fn in select p.oid::regprocedure from pg_proc p join pg_depend d
      on d.classid='pg_proc'::regclass and d.objid=p.oid and d.deptype='e'
      join pg_extension x on d.refclassid='pg_extension'::regclass and d.refobjid=x.oid
      where x.extname='http'
    loop
      execute format('revoke execute on function %s from public,anon,authenticated,service_role',fn);
    end loop;
  end if;
  if to_regtype('extensions.http_request') is null or to_regclass('vault.decrypted_secrets') is null then
    raise exception 'Review mail requires the HTTP extension in extensions and Vault';
  end if;
end $$;

create or replace function vm_mail.send_message(recipient text,body jsonb,request_key text)
returns text language plpgsql security invoker set search_path=''
as $$
declare token text; code integer; response_body text; message_id text;
begin
  select btrim(decrypted_secret) into token from vault.decrypted_secrets where name='RESEND_API_KEY';
  if nullif(token,'') is null then return 'missing_key'; end if;
  select status,content into code,response_body from extensions.http((
    'POST','https://api.resend.com/emails',
    array[extensions.http_header('Authorization','Bearer '||token),
          extensions.http_header('Idempotency-Key',request_key),
          extensions.http_header('User-Agent','VideoMotif/1.0')],
    'application/json',
    (body||jsonb_build_object('to',jsonb_build_array(recipient),'from','VideoMotif <support@videomotif.com>'))::text
  )::extensions.http_request);
  if code between 200 and 299 then
    message_id:=response_body::jsonb->>'id';
    if message_id ~ '^[A-Za-z0-9_-]{1,128}$' then return 'accepted:'||message_id; end if;
    return 'invalid_response';
  end if;
  if code between 400 and 499 and code not in (408,409,429) then return 'permanent:'||code; end if;
  return 'http:'||coalesce(code,0);
end $$;
revoke all on function vm_mail.send_message(text,jsonb,text) from public,anon,authenticated,service_role;

create or replace function vm_mail.tick() returns integer
language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select from vm_mail.jobs where state='pending' and due_at<=now()) then return 0; end if;
 if not exists(select from vault.secrets where name='RESEND_API_KEY') then return 0; end if;
 return vm_mail.process();
end $$;
revoke all on function vm_mail.tick() from public,anon,authenticated,service_role;
do $$
begin
 if to_regclass('cron.job') is not null then
   perform cron.schedule('videomotif-review-emails','* * * * *','select vm_mail.tick()');
 end if;
end $$;
commit;
