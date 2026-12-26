begin;
do $$
declare
  owner_id uuid:=gen_random_uuid();
  editor uuid:=gen_random_uuid();
  sid uuid:=gen_random_uuid();
  oid uuid:=gen_random_uuid();
  aid uuid:=gen_random_uuid();
  r int;
begin
  insert into auth.users(id) values(owner_id),(editor);
  insert into submission_reviewers(user_id) values(editor),(owner_id);
  assert not has_function_privilege('authenticated','public.change_submission(uuid,uuid,integer,text,text,jsonb,text,boolean)','execute');
  assert not has_table_privilege('anon','public.submission_events','select');
  assert not has_table_privilege('authenticated','public.submission_reviewers','insert');
  insert into software_submissions(id,user_id,intent_key,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email)
    values(sid,owner_id,'free-key','free','Free tool','https://example.org','Example free tool','video',array['Web'],'Free','team@example.org');
  assert change_submission(sid,editor,0,'prod','withdraw')='denied';
  assert change_submission(sid,owner_id,0,'prod','approve')='denied';
  assert change_submission(sid,owner_id,0,'prod','edit','{"tier":"featured"}')='invalid';
  assert change_submission(sid,owner_id,0,'prod','edit','{"name":"Updated tool","platforms":["macOS","Web"]}')='ok';
  assert change_submission(sid,editor,0,'prod','reject','{}','Old browser tab',true)='stale';
  assert change_submission(sid,editor,1,'prod','start')='ok';
  assert change_submission(sid,owner_id,2,'prod','edit','{"name":"Not allowed"}')='locked';
  assert change_submission(sid,editor,2,'prod','reject','{}','  ',true)='reason';
  assert change_submission(sid,editor,2,'prod','request_changes','{}','Add screenshot')='ok';
  assert change_submission(sid,owner_id,3,'prod','edit','{"screenshot_url":"https://example.org/s.jpg"}')='ok';
  assert (select status='changes_requested' and review_note='Add screenshot' from software_submissions where id=sid);
  assert change_submission(sid,owner_id,4,'prod','resubmit')='ok';
  assert change_submission(sid,editor,5,'prod','reject','{}','Missing information',true)='ok';
  assert change_submission(sid,owner_id,6,'prod','resubmit','{"description":"Added information"}')='ok';
  assert (select status='pending' and review_note is null and resubmitted_at is not null from software_submissions where id=sid);
  assert change_submission(sid,owner_id,7,'prod','withdraw')='ok';
  assert not exists(select 1 from submission_review_queue where id=sid);
  assert change_submission(sid,owner_id,8,'prod','resubmit')='ok';
  assert change_submission(sid,editor,9,'prod','reject','{}','Final decision',false)='ok';
  assert change_submission(sid,owner_id,10,'prod','resubmit')='locked';
  assert (select count(*)=10 from submission_events where submission_id=sid);
  assert not exists(select 1 from orders where submission_id=sid);

  sid:=gen_random_uuid();
  perform save_checkout(jsonb_build_object('id',sid,'user_id',owner_id,'intent_key','key','tier','featured','name','Paid tool',
      'official_url','https://example.org','tagline','Example tool test','category','video','platforms',jsonb_build_array('Web'),
      'pricing_model','Paid','browser_supported',true,'contact_email','test@example.org','created_at_bj','2026-12-26 12:00:00'),
    jsonb_build_object('id',oid,'buyerEmail','owner@example.org','order_no','test-revisions','sku','submit:featured','mode','prod',
      'item_name','Test','amount_cents',4900,'currency','USD'),
    jsonb_build_object('id',aid,'provider','waffo','sessionId','test-revisions','checkoutUrl','https://checkout.example.org','expiresAt',now()+interval '1 day'));
  assert change_submission(sid,owner_id,0,'prod','withdraw')='checkout';
  assert change_submission(sid,owner_id,0,'prod','edit','{"official_url":"https://different.org"}')='identity';
  assert change_submission(sid,editor,0,'prod','approve')='locked';
  assert change_submission(sid,owner_id,0,'test','edit','{"name":"Other mode"}')='denied';
  begin
    assert close_checkout(oid,aid,owner_id,'prod','canceled');
    assert change_submission(sid,owner_id,0,'prod','withdraw')='ok';
    assert change_submission(sid,owner_id,1,'prod','resubmit')='ok';
    assert (select status='draft' from software_submissions where id=sid);
    raise exception using errcode='ZX111',message='rollback draft withdrawal';
  exception when sqlstate 'ZX111' then null;
  end;
  update orders set status='paid',paid_at=now() where id=oid;
  assert change_submission(sid,owner_id,0,'prod','withdraw')='stale';
  select revision into r from software_submissions where id=sid;
  assert change_submission(sid,editor,r,'prod','reject','{}','Fix description',true)='ok';
  assert change_submission(sid,owner_id,r+1,'prod','resubmit','{"description":"Revised information"}')='ok';
  assert (select count(*)=1 and min(status)='paid' from orders where submission_id=sid);
  assert (select count(*)=1 from payments where order_id=oid);
  begin
    assert change_submission(sid,editor,r+2,'prod','approve')='ok';
    assert change_submission(sid,owner_id,r+3,'prod','edit','{"name":"After approval"}')='locked';
    assert change_submission(sid,owner_id,r+3,'prod','withdraw')='locked';
    raise exception using errcode='ZX112',message='rollback approval';
  exception when sqlstate 'ZX112' then null;
  end;
  begin
    assert change_submission(sid,editor,r+2,'prod','reject','{}','Final rejection',false)='ok';
    assert (select refund_review and not allow_resubmit from software_submissions where id=sid);
    raise exception using errcode='ZX113',message='rollback rejection';
  exception when sqlstate 'ZX113' then null;
  end;
  assert change_submission(sid,owner_id,r+2,'prod','withdraw')='ok';
  assert (select status='withdrawn' and refund_review from software_submissions where id=sid);
  assert (select status='paid' from orders where id=oid);
  assert change_submission(sid,owner_id,r+3,'prod','resubmit')='locked';
end;
$$;
rollback;
