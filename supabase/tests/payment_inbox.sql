begin;
do $$
declare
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
  -- Roll back only the cancellation scenario before testing the same checkout.
  begin
    assert close_checkout(oid,aid,buyer,'test','canceled');
    assert claim_payment_hook(payment)->>'state'='processing';
    assert finish_payment_hook(payment,1)->>'reason'='manual_review';
    assert claim_payment_hook(payment)->>'state'='failed';
    assert (select status='canceled' from orders where id=oid);
    assert (select status='draft' from software_submissions where id=sid);
    raise exception using errcode='ZX502';
  exception when sqlstate 'ZX502' then null;
  end;
  assert claim_payment_hook(session_event)->>'state'='processing';
  perform finish_payment_hook(session_event,1);
  assert (select status='pending' and confirming_at is not null from orders where id=oid);
  assert (select status='draft' from software_submissions where id=sid);
  assert claim_payment_hook(expiry)->>'state'='processing';
  assert finish_payment_hook(expiry,1)->>'reason'='confirming';
  assert (select status='pending' from orders where id=oid);
  assert (select status='initiated' from payments where id=aid);
  assert claim_payment_hook(payment)->>'attempt'='1';
  assert claim_payment_hook(payment)->>'state'='busy';
  perform finish_payment_hook(payment,1,'lookup');
  assert claim_payment_hook(payment)->>'state'='busy';
  update payment_inbox set due_at=now() where event_key=payment->>'eventId';
  assert claim_payment_hook(payment)->>'attempt'='2';
  begin
    perform finish_payment_hook(payment,1);
    raise exception using errcode='ZX500',message='Accepted stale lease';
  exception when raise_exception then null;
  end;
  begin
    perform finish_payment_hook(payment||'{"amountCents":100}',2);
    raise exception using errcode='ZX501',message='Accepted wrong price';
  exception when raise_exception then null;
  end;
  assert (select status='pending' from orders where id=oid);
  assert finish_payment_hook(payment,2)->>'updated'='true';
  assert claim_payment_hook(payment)->>'state'='done';
  assert (select status='pending' from software_submissions where id=sid);
  assert claim_payment_hook(refund)->>'state'='processing';
  assert finish_payment_hook(refund,1)->>'updated'='true';
  payment:=payment||'{"eventId":"order.completed:late"}';
  assert claim_payment_hook(payment)->>'state'='processing';
  assert finish_payment_hook(payment,1)->>'updated'='false';
  assert (select status='refunded' from orders where id=oid);
  payment:=payment||'{"eventId":"order.completed:lost"}';
  for i in 1..8 loop
    assert (claim_payment_hook(payment)->>'attempt')::int=i;
    update payment_inbox set due_at=now() where event_key=payment->>'eventId';
  end loop;
  assert claim_payment_hook(payment)->>'state'='failed';
  assert (select last_error='lease_expired' from payment_inbox where event_key=payment->>'eventId');
end $$;
rollback;
