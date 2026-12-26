begin;
do $$
declare
  buyer uuid := gen_random_uuid();
  sid uuid := gen_random_uuid();
begin
  insert into auth.users(id) values(buyer);
  assert not has_table_privilege('anon','public.software_submissions','insert');
  assert not has_table_privilege('authenticated','public.software_submissions','insert');
  assert not has_function_privilege('authenticated','public.close_checkout(uuid,uuid,uuid,text,text)','execute');
  insert into software_submissions(id,user_id,intent_key,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email)
    values(sid,buyer,'free-key','free','Free tool','https://example.org','Example free tool','video',array['Web'],'Free','team@example.org');
  assert (select status='pending' from software_submissions where id=sid);
  assert not exists(select 1 from orders where submission_id=sid);
  begin
    insert into software_submissions(user_id,intent_key,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email)
      select user_id,intent_key,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email from software_submissions where id=sid;
    raise exception 'Duplicate accepted';
  exception when unique_violation then null;
  end;
end;
$$;
rollback;
