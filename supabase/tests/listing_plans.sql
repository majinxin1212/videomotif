begin;
do $$
declare
  buyer uuid:=gen_random_uuid();
  sid uuid:=gen_random_uuid();
  oid uuid:=gen_random_uuid();
  aid uuid:=gen_random_uuid();
  sub jsonb:=jsonb_build_object('id',sid,'user_id',buyer,'tier','fastpass','intent_key','paid-key','name','Example',
    'official_url','https://test.example.org','tagline','An example listing','category','Tool','pricing_model','Free',
    'platforms',jsonb_build_array('Web'),'browser_supported',true,'created_at_bj','2026-12-26 12:00:00','contact_email','demo@example.org');
  purchase jsonb:=jsonb_build_object('id',oid,'order_no','listing-example','buyerEmail','buyer@example.org',
    'sku','submit:fastpass','item_name','Example','mode','prod','amount_cents',1900,'currency','USD');
  attempt jsonb:=jsonb_build_object('id',aid,'sessionId','example-session','provider','waffo',
    'expiresAt',now()+interval '1 hour','checkoutUrl','https://checkout.example.org/');
begin
  insert into auth.users(id) values (buyer);
  perform save_checkout(sub,purchase,attempt);
  assert not submit_closed_listing_free(oid,buyer,'prod',repeat('a',64));
  assert not submit_closed_listing_free_checked(oid,buyer,'prod',repeat('a',64),0);
  assert not exists(select 1 from submission_review_queue where id=sid);
  assert close_checkout(oid,aid,buyer,'prod','canceled');
  assert (select revision=0 from software_submissions where id=sid);
  assert not submit_closed_listing_free_checked(oid,buyer,'test',repeat('a',64),0);
  assert not submit_closed_listing_free_checked(oid,gen_random_uuid(),'prod',repeat('a',64),0);
  assert not submit_closed_listing_free_checked(oid,buyer,'prod',repeat('a',64),null);
  assert change_submission(sid,buyer,0,'prod','edit','{"name":"Edited"}')='ok';
  assert not submit_closed_listing_free_checked(oid,buyer,'prod',repeat('a',64),0);
  assert (select status='draft' and tier='fastpass' and revision=1 and name='Edited'
    from software_submissions where id=sid);
  assert submit_closed_listing_free_checked(oid,buyer,'prod',repeat('a',64),1);
  assert not submit_closed_listing_free_checked(oid,buyer,'prod',repeat('a',64),1);
  assert change_submission(sid,buyer,1,'prod','edit','{"name":"Stale"}')='stale';
  assert (select status='pending' and tier='free' and revision=2 and name='Edited'
    from software_submissions where id=sid);
  assert (select count(*)=1 from submission_events where submission_id=sid and action='switch_free');
  assert submit_closed_listing_free(oid,buyer,'prod',repeat('a',64));
  assert (select effective_tier='free' from submission_review_queue where id=sid);
  assert (select count(*)=1 from orders where submission_id=sid);
  assert (select count(*)=1 from payments where order_id=oid);
  assert to_regprocedure('public.save_listing_upgrade(jsonb,jsonb,jsonb)') is null;
  assert not has_function_privilege('anon','public.submit_closed_listing_free(uuid,uuid,text,text)','execute');
  assert not has_function_privilege('anon','public.submit_closed_listing_free_checked(uuid,uuid,text,text,integer)','execute');
  assert not has_function_privilege('authenticated','public.submit_closed_listing_free_checked(uuid,uuid,text,text,integer)','execute');
  assert has_function_privilege('service_role','public.submit_closed_listing_free_checked(uuid,uuid,text,text,integer)','execute');
end;
$$;
rollback;
