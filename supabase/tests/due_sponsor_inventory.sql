begin;
do $$
declare
  buyer uuid:=gen_random_uuid();
  sid uuid:=gen_random_uuid();
  oid uuid:=gen_random_uuid();
  inventory jsonb;
begin
  insert into auth.users(id) values(buyer);
  insert into software_submissions(id,user_id,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email,status)
    values(sid,buyer,'sponsored','Sponsor','https://due.example.org','Example tool','Sponsor Slot',array['Web'],'Paid','qa@example.org','draft');
  insert into orders(id,user_id,submission_id,order_no,sku,mode,status,amount_cents,buyer_email,item_name,expires_at)
    values(oid,buyer,sid,'due-hold','sponsor:1m','test','pending',9900,'qa@example.org','Sponsor',now()-interval '2 minutes');
  assert sponsor_inventory('test')->'due'='[]'::jsonb;
  insert into payments(order_id,provider,mode,status,amount_cents,checkout_session_id,expires_at)
    values(oid,'waffo','test','initiated',9900,'qa-hold',now()+interval '22 hours');
  assert sponsor_inventory('test')->'due'='[]'::jsonb;
  update payments set expires_at=now()-interval '2 minutes' where order_id=oid;
  inventory:=sponsor_inventory('test',buyer,'https://due.example.org');
  assert inventory->>'remaining'='2' and inventory #>> '{existing,order_id}'=oid::text;
  assert inventory->'due'=jsonb_build_array(jsonb_build_object('id',oid,'checked_at',null));
  assert sponsor_inventory('prod')->'due'='[]'::jsonb;

  update orders set checked_at=now()-interval '30 seconds' where id=oid;
  assert sponsor_inventory('test')->'due'='[]'::jsonb;
  update orders set checked_at=now()-interval '90 seconds' where id=oid;
  assert sponsor_inventory('test') #>> '{due,0,id}'=oid::text;
  update orders set confirming_at=now() where id=oid;
  assert sponsor_inventory('test')->'due'='[]'::jsonb;
  update orders set confirming_at=null,expires_at=now()-interval '20 minutes' where id=oid;
  assert sponsor_inventory('test')->'due'='[]'::jsonb;
  update orders set checked_at=null,expires_at=now()-interval '25 hours' where id=oid;
  assert sponsor_inventory('test')->'due'='[]'::jsonb;
  update orders set status='paid',expires_at=now()-interval '2 minutes' where id=oid;
  assert sponsor_inventory('test')->'due'='[]'::jsonb;
  assert sponsor_inventory('test')->>'remaining'='2';
end $$;
rollback;
