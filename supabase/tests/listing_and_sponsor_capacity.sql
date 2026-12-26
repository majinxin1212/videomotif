begin;
do $$
declare
  buyer uuid:=gen_random_uuid();
  other uuid:=gen_random_uuid();
  sid uuid:=gen_random_uuid();
  ad uuid;
  first_ad uuid;
  i int;
begin
  insert into auth.users(id) values(buyer),(other);
  assert not has_function_privilege('authenticated','public.sponsor_inventory(text,uuid,text)','execute');
  assert not has_function_privilege('anon','public.sponsor_inventory(text,uuid,text)','execute');
  assert has_function_privilege('service_role','public.sponsor_inventory(text,uuid,text)','execute');
  insert into software_submissions(id,user_id,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email)
    values(sid,buyer,'free','Test','https://example.org/path','Example tool','Tool',array['Web'],'Free','qa@example.org');
  begin
    insert into software_submissions(user_id,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email)
      values(buyer,'free','Test','http://www.example.org/PATH/?src=2','Example tool','Tool',array['Web'],'Free','qa@example.org');
    raise exception 'duplicate URL accepted';
  exception when unique_violation then null;
  end;
  update software_submissions set status='approved',published_at=now(),listing_slug='qa' where id=sid;
  begin
    insert into software_submissions(user_id,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email)
      values(other,'free','Test','https://example.org/path#x','Example tool','Tool',array['Web'],'Free','qa@example.org');
    raise exception 'published alias accepted';
  exception when unique_violation then null;
  end;
  for i in 1..4 loop
    ad:=gen_random_uuid();
    insert into software_submissions(id,user_id,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email,status)
      values(ad,buyer,'sponsored','Sponsor','https://ad'||i||'.example.org','Example tool','Sponsor Slot',array['Web'],'Paid','qa@example.org','draft');
    insert into orders(user_id,submission_id,order_no,sku,mode,status,amount_cents,buyer_email,item_name)
      values(buyer,ad,'capacity-'||i,'sponsor:1m','prod','pending',9900,'qa@example.org','Sponsor');
    if i=1 then
      first_ad:=ad;
      begin
        insert into orders(user_id,submission_id,order_no,sku,mode,status,amount_cents,buyer_email,item_name)
          values(buyer,ad,'capacity-switch','sponsor:6m','prod','pending',44900,'qa@example.org','Sponsor');
        raise exception 'duplicate duration accepted';
      exception when unique_violation then null;
      end;
      update orders set status='expired' where submission_id=first_ad;
      assert sponsor_inventory('prod')->>'remaining'='3';
    end if;
  end loop;
  assert sponsor_inventory('prod')->>'remaining'='0';
  assert sponsor_inventory('prod',other,'https://ad2.example.org')->>'existing' is null;
  update orders set status='paid' where submission_id=first_ad;
  assert (select payment_cases #>> '{listing_eligibility,type}'='sponsor_capacity' from orders where submission_id=first_ad);
  assert not exists(select from submission_review_queue where id=first_ad);
  update orders set status='paid' where submission_id=ad;
  update software_submissions set ad_slot=1,ad_start=now()+interval '1 day',ad_end=now()+interval '1 month' where id=ad;
  assert sponsor_inventory('prod')->>'remaining'='0';
  update orders set status='refunded' where submission_id=ad;
  assert sponsor_inventory('prod')->>'remaining'='1';
end $$;
rollback;
