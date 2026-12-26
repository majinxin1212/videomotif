-- Isolated database only. Replace the transport for this transaction.
begin;
create or replace function vm_mail.send_message(recipient text,body jsonb,request_key text) returns text
language plpgsql as $$
begin
 assert recipient='owner@example.org';
 assert body->>'subject' like '%VideoMotif%';
 assert body->>'text' like '%support@videomotif.com%submission ID: %';
 assert body->>'text' not like '%/submissions/%';
 assert request_key like 'vm-review/%';
 if current_setting('vm_test.fail',true)='yes' then raise exception 'simulated timeout'; end if;
 if current_setting('vm_test.fail',true)='permanent' then return 'permanent:422'; end if;
 return 'accepted:test-id';
end $$;
do $$
declare
 owner_id uuid:=gen_random_uuid(); reviewer uuid:=gen_random_uuid(); sid uuid:=gen_random_uuid();
begin
 assert not has_schema_privilege('anon','vm_mail','usage');
 assert not has_table_privilege('authenticated','vm_mail.jobs','select');
 assert not has_function_privilege('service_role','vm_mail.process()','execute');
 insert into auth.users(id,email,email_confirmed_at,is_anonymous) values
 (owner_id,'owner@example.org',now(),false),(reviewer,'editor@example.org',now(),false);
 insert into public.submission_reviewers values(reviewer);
 insert into public.software_submissions(id,user_id,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email)
 values(sid,owner_id,'free','Editor','https://example.org','Video editor','video',array['Web'],'Free','untrusted@example.org');
 assert public.change_submission(sid,reviewer,0,'test','request_changes','{}','Check')='ok';
 assert not exists(select from vm_mail.jobs where submission_id=sid);
 assert public.change_submission(sid,owner_id,1,'test','resubmit')='ok';
 assert public.change_submission(sid,reviewer,2,'prod','start')='ok';
 assert public.change_submission(sid,reviewer,3,'prod','reject','{}','Revise',true)='ok';
 assert public.change_submission(sid,reviewer,3,'prod','reject','{}','Revise',true)='stale';
 assert (select count(*)=1 from vm_mail.jobs where submission_id=sid);
 perform set_config('vm_test.fail','yes',true);
 assert vm_mail.process()=1;
 assert (select attempts=1 and last_error='transport_error' and state='pending' from vm_mail.jobs where submission_id=sid);
 assert vm_mail.process()=0;
 perform set_config('vm_test.fail','no',true);
 update vm_mail.jobs set due_at=now() where submission_id=sid;
 assert vm_mail.process()=1;
 assert (select attempts=2 and state='accepted' and provider_id='test-id' from vm_mail.jobs where submission_id=sid);
 assert vm_mail.process()=0;
 assert public.change_submission(sid,owner_id,4,'prod','resubmit')='ok';
 assert public.change_submission(sid,reviewer,5,'prod','request_changes','{}','Fix')='ok';
 assert public.change_submission(sid,owner_id,6,'prod','resubmit')='ok';
 assert public.change_submission(sid,reviewer,7,'prod','approve')='ok';
 assert vm_mail.process()=1;
 assert (select state='skipped' from vm_mail.jobs where submission_id=sid and revision=6);
 assert (select state='accepted' from vm_mail.jobs where submission_id=sid and revision=8);
 assert vm_mail.message('Product','reject','Check the URL',false,sid)->>'text' like '%decision is final%Check the URL%';
 assert vm_mail.message('Product','reject','Check',true,sid)->>'text' like '%edit it and resubmit%';
 assert vm_mail.message('Product','request_changes','Add a screenshot',true,sid)->>'text' like '%Add a screenshot%';
 update vm_mail.jobs set state='pending',due_at=now() where submission_id=sid and revision=8;
 update auth.users set email_confirmed_at=null where id=owner_id;
 assert vm_mail.process()=0;
 assert (select state='skipped' from vm_mail.jobs where submission_id=sid and revision=8);
 -- Reuse the same isolated job to test terminal states without contacting Resend.
 update auth.users set email_confirmed_at=now() where id=owner_id;
 update vm_mail.jobs set state='pending',attempts=0,provider_id=null,accepted_at=null
   where submission_id=sid and revision=8;
 perform set_config('vm_test.fail','permanent',true);
 assert vm_mail.process()=1;
 assert (select state='failed' and attempts=1 and last_error='permanent:422'
   from vm_mail.jobs where submission_id=sid and revision=8);
 update vm_mail.jobs set state='pending',attempts=7,due_at=now() where submission_id=sid and revision=8;
 perform set_config('vm_test.fail','yes',true);
 assert vm_mail.process()=1;
 assert (select state='failed' and attempts=8 and last_error='transport_error'
   from vm_mail.jobs where submission_id=sid and revision=8);
 update vm_mail.jobs set state='pending',attempts=0,due_at=now(),created_at=now()-interval '23 hours'
   where submission_id=sid and revision=8;
 assert vm_mail.process()=0;
 assert (select state='failed' and attempts=0 and last_error='expired'
   from vm_mail.jobs where submission_id=sid and revision=8);
end $$;
rollback;
