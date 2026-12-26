begin;
do $$
declare
  owner_id uuid:=gen_random_uuid();
  editor uuid:=gen_random_uuid();
  sid uuid:=gen_random_uuid();
  ad uuid:=gen_random_uuid();
  other uuid:=gen_random_uuid();

begin
  insert into auth.users(id) values(owner_id),(editor);
  insert into submission_reviewers(user_id) values(editor);
  assert to_regprocedure('public.deliver_submission(uuid,uuid,integer,text,text,integer,timestamptz)') is null;
  assert to_regclass('public.submission_inbox') is null;
  assert not has_function_privilege('authenticated','public.take_submission_offline(uuid,uuid,integer)','execute');
  insert into software_submissions(id,user_id,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email)
    values(sid,owner_id,'free','Editor','https://example.org','Video editor','video',array['Web'],'Free','private@example.org');
  assert change_submission(sid,editor,0,'test','approve')='shared';
  assert change_submission(sid,editor,0,'prod','approve')='ok';
  assert change_submission(sid,editor,0,'prod','approve')='stale';
  assert (select count(*)=1 from submission_events where submission_id=sid);
  assert (select name='Editor' and not (to_jsonb(l) ? 'contact_email') from live_listings l where slug='editor');
  assert take_submission_offline(sid,owner_id,1)='denied';
  assert take_submission_offline(sid,editor,0)='stale';
  assert not exists(select from orders where submission_id=sid);
  insert into orders(user_id,submission_id,order_no,sku,mode,status,amount_cents,buyer_email,item_name,paid_at)
    values(owner_id,sid,'delivery-featured','submit:featured','prod','paid',4900,'private@example.org','Featured',now());
  assert (select featured_until=now()+interval '720 hours' from live_listings where slug='editor');
  update orders set status='refunded' where submission_id=sid;
  assert (select featured_until is null from live_listings where slug='editor');
  insert into software_submissions(id,user_id,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email,status,description)
    select id,owner_id,'sponsored','Brand','https://brand.example','Sponsored product','Sponsor Slot',array['Web'],'Paid','private@example.org','pending','Billing data, Brand Accent: #123456'
    from unnest(array[ad,other]) id;
  insert into orders(user_id,submission_id,order_no,sku,mode,status,amount_cents,buyer_email,item_name,paid_at)
    values(owner_id,ad,'delivery1','sponsor:1m','test','paid',9900,'private@example.org','Ad',now()),
          (owner_id,other,'delivery2','sponsor:3m','prod','paid',24900,'private@example.org','Ad',now());
  assert change_submission(ad,editor,0,'prod','approve')='denied';
  update orders set mode='prod' where submission_id=ad;
  assert change_submission(ad,editor,0,'prod','approve','{"slot":3,"starts":"2100-01-01"}')='ok';
  assert (select description is null and pricing_model is null and platforms is null from live_listings where slug='brand');
  assert (select accent='#123456' from active_sponsors where ad_slot=1);
  assert change_submission(other,editor,0,'prod','approve')='ok';
  assert (select count(*)=1 from live_listings where official_url='https://brand.example');
  assert (select published_at is null and ad_slot=2 and ad_end=now()+interval '3 months' from software_submissions where id=other);
  assert take_submission_offline(other,editor,1)='ok';
  assert not exists(select from active_sponsors where ad_slot=2);
  assert (select status='paid' from orders where submission_id=other);
  update orders set status='refunded' where submission_id=ad;
  assert not exists(select from active_sponsors where ad_slot=1);
  assert not exists(select from live_listings where slug='brand');
  assert take_submission_offline(sid,editor,1)='ok';
  assert not exists(select from live_listings where slug='editor');
end $$;
rollback;

-- Exercise approval even if older data predates the checkout capacity guard.
begin;
do $$
declare
  buyer uuid:=gen_random_uuid();
  reviewer uuid:=gen_random_uuid();
  item uuid;
  first_ad uuid;
begin
  insert into auth.users(id) values(buyer),(reviewer);
  insert into submission_reviewers(user_id) values(reviewer);
  for i in 1..4 loop
    item:=gen_random_uuid();
    insert into software_submissions(id,user_id,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email)
    values(item,buyer,'sponsored','Same Name','https://ad'||i||'.example','Sponsored tool','Sponsor Slot',array['Web'],'Paid','private@example.org');
    insert into orders(user_id,submission_id,order_no,sku,mode,status,amount_cents,buyer_email,item_name,paid_at)
    values(buyer,item,'auto-'||i,'sponsor:1m','prod','paid',9900,'buyer@example.org','Ad',now());
    if i=1 then first_ad:=item; end if;
    if i<4 then
      assert change_submission(item,reviewer,0,'prod','approve','{"reserved":["same-name"]}')='ok';
      assert (select listing_slug='same-name-'||left(item::text,8) and ad_slot=i from software_submissions where id=item);
    else
      assert change_submission(item,reviewer,0,'prod','approve')='full';
      assert (select status='pending' and revision=0 and published_at is null and ad_slot is null from software_submissions where id=item);
      assert not exists(select from vm_mail.jobs where submission_id=item);
      assert not exists(select from submission_events where submission_id=item);
      update software_submissions set ad_start=now()-interval '1 month',ad_end=now() where id=first_ad;
      assert not exists(select from active_sponsors where ad_slot=1);
      assert change_submission(item,reviewer,0,'prod','approve','{"editorial":true}')='ok';
      assert (select ad_slot=1 and published_at is null from software_submissions where id=item);
    end if;
  end loop;
  assert (select count(*)=3 from active_sponsors);
  assert (select count(distinct slug)=3 from live_listings where name='Same Name');
end $$;
rollback;

-- A sponsor can be approved first without blocking the full directory profile.
begin;
do $$
declare
  buyer uuid:=gen_random_uuid();
  reviewer uuid:=gen_random_uuid();
  profile uuid:=gen_random_uuid();
  sponsor uuid:=gen_random_uuid();
begin
  insert into auth.users(id) values(buyer),(reviewer);
  insert into submission_reviewers(user_id) values(reviewer);
  insert into software_submissions(id,user_id,tier,name,official_url,tagline,category,platforms,pricing_model,contact_email)
  values(profile,buyer,'free','剪辑软件','https://qa.example','Video editor','video',array['Web'],'Free','qa@example.org'),
        (sponsor,buyer,'sponsored','Ad','https://www.qa.example/?utm_campaign=launch','Video editor','video',array['Web'],'Paid','qa@example.org');
  insert into orders(user_id,submission_id,order_no,sku,mode,status,amount_cents,buyer_email,item_name,paid_at)
    values(buyer,sponsor,'auto-same','sponsor:1m','prod','paid',9900,'buyer@example.org','Ad',now());
  set local role service_role;
  assert change_submission(sponsor,reviewer,0,'prod','approve')='ok';
  assert (select published_at is null and ad_slot=1 from software_submissions where id=sponsor);
  assert change_submission(profile,reviewer,0,'prod','approve')='ok';
  assert exists(select from live_listings where slug='tool-'||left(profile::text,8));
  reset role;
  update orders set status='refunded' where submission_id=sponsor;
  assert exists(select from live_listings where slug='tool-'||left(profile::text,8));
  assert not exists(select from active_sponsors where name='Ad');
end $$;
rollback;
