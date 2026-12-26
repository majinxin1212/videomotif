begin;
do $$
declare
  staff uuid:=gen_random_uuid(); w payment_work%rowtype; r jsonb;
  buyer uuid:=gen_random_uuid(); sid uuid:=gen_random_uuid(); oid uuid:=gen_random_uuid(); aid uuid:=gen_random_uuid();
  base jsonb:=jsonb_build_object('provider','waffo','mode','test','orderId',oid);
  session_event jsonb:=base||'{"kind":"ignored","eventId":"checkout.completed:qa","rawEventType":"checkout.completed","checkoutSessionId":"qa"}';
  expiry jsonb:=base||'{"kind":"checkout.expired","eventId":"checkout.expired:qa","rawEventType":"checkout.expired","checkoutSessionId":"qa"}';
  payment jsonb:=base||jsonb_build_object('kind','payment.succeeded','eventId','order.completed:qa','rawEventType','order.completed',
    'providerOrderId','qa-provider-order','providerPaymentId','qa-payment','attemptId',aid,'submissionId',sid,'orderNo','qa-order',
    'sku','submit:fastpass','amountCents',1900,'subtotalCents',1900,'listCents',1900,'discountCents',0,'refundedCents',0,'currency','USD');
  refund jsonb:=payment||'{"kind":"payment.refunded","rawEventType":"refund.succeeded","eventId":"refund.succeeded:qa","refundedCents":1900}';
begin
  assert not has_table_privilege('authenticated','public.payment_inbox','select');
  assert not has_function_privilege('anon','public.claim_payment_hook(jsonb)','execute');
  insert into auth.users(id) values(buyer);
  perform save_checkout(jsonb_build_object('id',sid,'user_id',buyer,'intent_key','qa','tier','fastpass','name','QA',
    'official_url','https://hooks.example.org','tagline','QA video editor','category','Tool','pricing_model','Free',
    'platforms',jsonb_build_array('Web'),'browser_supported',true,'created_at_bj','2026-12-26 12:00:00','contact_email','test@example.org'),
    jsonb_build_object('id',oid,'order_no','qa-order','buyerEmail','buyer@example.org','sku','submit:fastpass','item_name','QA','mode','test','amount_cents',1900,'currency','USD'),
    jsonb_build_object('id',aid,'sessionId','qa','provider','waffo','expiresAt',now()+interval '1 hour','checkoutUrl','https://checkout.example.org/'));
  insert into auth.users(id) values(staff);
  insert into payment_operators values(staff);
  assert not has_table_privilege('authenticated','payment_work','select');
  assert not has_table_privilege('anon','payment_actions','select');
  assert not has_table_privilege('service_role','payment_actions','delete,update');
  assert not has_function_privilege('authenticated','payment_operation(uuid,text,text,bigint,text,text,text,jsonb,jsonb,boolean)','execute');
  begin
    assert close_checkout(oid,aid,buyer,'test','canceled');
    perform claim_payment_hook(payment);
    assert finish_payment_hook(payment,1)->>'reason'='manual_review';
    select * into strict w from payment_work where event_key=payment->>'eventId';
    assert w.issue='late_charge';
    begin
      perform payment_operation(staff,'test',w.target,w.revision,w.stamp,'retry','unsafe retry');
      raise exception using errcode='ZX514';
    exception when raise_exception then null; end;
    select * into strict w from payment_work where target='order:'||oid;
    assert payment_operation(staff,'test',w.target,w.revision,w.stamp,'check','late payment',payment)->>'outcome'='mismatch';
    select * into strict w from payment_work where target='order:'||oid;
    assert payment_operation(staff,'test',w.target,w.revision,w.stamp,'check','externally refunded',refund)->>'outcome'='returned';
    assert (select status from orders where id=oid)='canceled';
    assert (select status from software_submissions where id=sid)='draft';
    raise exception using errcode='ZX515';
  exception when sqlstate 'ZX515' then null; end;
  update orders set confirming_at=now()-interval '16 minutes' where id=oid;
  select * into strict w from payment_work where target='order:'||oid;
  assert w.issue='confirming' and w.queue='attention';
  begin
    perform payment_operation(buyer,'test',w.target,0,w.stamp,'check','unauthorized',payment);
    raise exception using errcode='ZX511';
  exception when raise_exception then null; end;
  begin
    perform payment_operation(staff,'prod',w.target,0,w.stamp,'check','wrong environment',payment);
    raise exception using errcode='ZX512';
  exception when no_data_found then null; end;
  assert payment_operation(staff,'test',w.target,0,w.stamp,'check','wrong price',payment||'{"amountCents":100}')->>'outcome'='blocked';
  assert (select status from orders where id=oid)='pending';
  begin
    perform payment_operation(staff,'test',w.target,0,w.stamp,'check','old form',payment);
    raise exception using errcode='ZX513';
  exception when raise_exception then null; end;
  select * into strict w from payment_work where target='order:'||oid;
  assert payment_operation(staff,'test',w.target,w.revision,w.stamp,'check','verified receipt',payment)->>'outcome'='synced';
  assert (select status from orders where id=oid)='paid';
  assert (select status from software_submissions where id=sid)='pending';
  select * into strict w from payment_work where target='order:'||oid;
  assert w.queue='normal';
  update payments set charged_cents=1800 where id=aid;
  assert (select issue from payment_work where target=w.target)='ledger';
  assert payment_operation(staff,'test',w.target,w.revision,w.stamp,'check','different payment total',payment)->>'outcome'='blocked';
  assert (select charged_cents from payments where id=aid)=1800;
  update payments set charged_cents=1900 where id=aid;
  select * into strict w from payment_work where target='order:'||oid;
  assert payment_operation(staff,'test',w.target,w.revision,w.stamp,'check','matching totals',payment)->>'outcome'='matched';
  select * into strict w from payment_work where target='order:'||oid;
  assert payment_operation(staff,'test',w.target,w.revision,w.stamp,'check','no receipt')->>'outcome'='mismatch';
  select * into strict w from payment_work where target='order:'||oid;
  assert w.queue='attention';
  begin
    perform payment_operation(staff,'test',w.target,w.revision,w.stamp,'note','Waiting for Waffo');
    assert false, 'Retired action allowed';
  exception when raise_exception then assert sqlerrm='Invalid operation'; end;
  assert (select queue from payment_work where target=w.target)='attention';
  assert (select status from orders where id=oid)='paid';

  insert into payment_inbox(provider,mode,event_key,event,state,attempts,last_error)
    values('waffo','test',refund->>'eventId',refund,'failed',8,'lookup');
  select * into strict w from payment_work where event_key=refund->>'eventId';
  assert w.issue='failed' and w.order_id is null;
  r:=payment_operation(staff,'test',w.target,w.revision,w.stamp,'retry','verified refund');
  assert r->>'attempt'='9' and r->'event'=refund;
  assert claim_payment_hook(refund)->>'state'='busy';
  assert finish_payment_hook(refund,9)->>'updated'='true';
  assert (select status from orders where id=oid)='refunded';
  assert (select count(*) from payment_actions where target=w.target and operation='retry' and actor=staff)=2;
  assert exists(select 1 from payment_actions where target=w.target and outcome='processed' and attempt=9);
  assert not exists(select 1 from payment_work where target=w.target);
  assert not exists(select 1 from payment_actions where actor=buyer or mode='prod');
end $$;
rollback;
