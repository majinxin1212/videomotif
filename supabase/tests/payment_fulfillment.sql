-- Run against an isolated database after all migrations.
begin;
do $$
declare
  buyer uuid := gen_random_uuid();
  oid uuid := gen_random_uuid();
  sid uuid := gen_random_uuid();
  aid uuid := gen_random_uuid();
  submission jsonb := jsonb_build_object('id',sid,'user_id',buyer,'intent_key','sample','tier','fastpass','name','Test','official_url','https://example.org',
    'tagline','Example tool test','category','video','platforms',jsonb_build_array('Web'),'pricing_model','Paid',
    'browser_supported',true,'contact_email','test@example.org','created_at_bj','2026-12-26 12:00:00');
  purchase jsonb := jsonb_build_object('id',oid,'buyerEmail','owner@example.org','order_no','test-order','sku','submit:fastpass','mode','prod',
    'item_name','Test','amount_cents',1900,'currency','USD');
  attempt jsonb := jsonb_build_object('id',aid,'provider','waffo','sessionId','test-session','checkoutUrl','https://checkout.example.org','expiresAt',now()+interval '1 day');
  evt jsonb := jsonb_build_object('provider','waffo','mode','prod','kind','payment.succeeded',
    'eventId','first','orderId',oid,'providerOrderId','test-order','amountCents',1990,'providerPaymentId','pay-test',
    'attemptId',aid,'orderNo','test-order','sku','submit:fastpass','submissionId',sid,'subtotalCents',1900,
    'listCents',2090,'discountCents',100,'refundedCents',0,'currency','USD');
  patch jsonb;
begin
  insert into auth.users(id) values(buyer);
  begin
    perform save_checkout(submission,purchase,attempt - 'id');
    raise exception 'Expected failure';
  exception when not_null_violation then null;
  end;
  assert not exists(select 1 from software_submissions where id=sid);
  assert not exists(select 1 from orders where id=oid);
  perform save_checkout(submission,purchase,attempt);

  assert (select user_id=buyer and status='draft' from software_submissions where id=sid);
  assert (select user_id=buyer and status='pending' and buyer_email='owner@example.org' from orders where id=oid);
  assert not close_checkout(oid,aid,buyer,'prod','expired');
  begin
    assert close_checkout(oid,aid,buyer,'prod','canceled');
    assert (select status='canceled' and canceled_at is not null from orders where id=oid);
    assert (select status='draft' and intent_key is null from software_submissions where id=sid);
    raise exception using errcode='ZX003',message='Rollback cancel';
  exception when sqlstate 'ZX003' then null;
  end;
  begin
    update orders set expires_at=now()-interval '1 minute' where id=oid;
    assert close_checkout(oid,aid,buyer,'prod','expired');
    assert (select status='expired' from orders where id=oid);
    assert (apply_payment_event(evt)->>'updated')::boolean;
    assert (select status='pending' from software_submissions where id=sid);
    raise exception using errcode='ZX004',message='Rollback expiry';
  exception when sqlstate 'ZX004' then null;
  end;
  foreach patch in array array['{"mode":"test"}'::jsonb,'{"currency":"EUR"}','{"amountCents":100}',
      '{"amountCents":null}','{"checkoutSessionId":"other"}','{"orderId":null}','{"orderNo":null}','{"submissionId":null}',
      '{"subtotalCents":1000}','{"sku":null}','{"discountCents":null}','{"refundedCents":2000}'] loop
    begin
      perform apply_payment_event(evt || patch);
      raise exception using errcode = 'ZX001', message = 'Accepted mismatched event';
    exception when no_data_found or raise_exception then null;
    end;
  end loop;

  -- Force the second write to fail after the attempt has been updated.
  alter table orders add constraint test_failure check (status <> 'paid') not valid;
  begin
    perform apply_payment_event(evt);
    raise exception 'Expected failure';
  exception when check_violation then null;
  end;
  assert (select status = 'initiated' and last_webhook_event_id is null from payments where order_id=oid);
  alter table orders drop constraint test_failure;
  -- Null checkout metadata: apply only with an unambiguous attempt.
  begin
    assert (apply_payment_event(evt - 'attemptId')->>'updated')::boolean;
    assert not (apply_payment_event(evt - 'attemptId')->>'updated')::boolean;
    raise exception using errcode = 'ZX002', message = 'Rollback single attempt fixture';
  exception when sqlstate 'ZX002' then null;
  end;
  insert into payments(order_id,provider,mode,checkout_session_id,amount_cents)
    values(oid,'waffo','prod','other-session',1900);
  begin
    perform apply_payment_event(evt - 'attemptId');
    raise exception 'Accepted ambiguous payment attempt';
  exception when too_many_rows then null;
  end;
  assert (apply_payment_event(evt)->>'updated')::boolean;
  assert not (apply_payment_event(evt - 'attemptId')->>'updated')::boolean;
  assert not (apply_payment_event(evt)->>'updated')::boolean;
  assert not (apply_payment_event(evt || '{"kind":"checkout.expired","eventId":"late","checkoutSessionId":"test-session"}')->>'updated')::boolean;
  assert (select status='pending' from software_submissions where id=sid);
  assert not close_checkout(oid,aid,buyer,'prod','canceled');
  assert (select status = 'paid' from orders where id=oid);
  assert (select charged_cents=1990 from orders where id=oid);
  assert (apply_payment_event(evt || '{"kind":"payment.case","caseTime":"2026-12-26T10:00:00Z","caseId":"test","caseStatus":"open"}')->>'updated')::boolean;
  assert not (apply_payment_event(evt || '{"kind":"payment.case","caseTime":"2026-12-25T10:00:00Z","caseId":"test","caseStatus":"closed"}')->>'updated')::boolean;
  assert (select payment_cases->'test'->>'status'='open' from orders where id=oid);
  assert (apply_payment_event(evt || '{"kind":"payment.refunded","refundedCents":100}')->>'updated')::boolean;
  assert not (apply_payment_event(evt || '{"kind":"payment.refunded","refundedCents":100}')->>'updated')::boolean;
  assert not (apply_payment_event(evt)->>'updated')::boolean;
  assert (select status='partially_refunded' and refunded_cents=100 from orders where id=oid);
  assert (apply_payment_event(evt || '{"kind":"payment.refunded","eventId":"refund","refundedCents":1990}')->>'updated')::boolean;
  assert not (apply_payment_event(evt)->>'updated')::boolean;
  assert (select status = 'refunded' from orders where id=oid);
  assert (select status = 'refunded' from payments where id=aid);
  assert not has_function_privilege('authenticated','public.save_checkout(jsonb,jsonb,jsonb)','execute');
  assert not has_function_privilege('anon','public.apply_payment_event(jsonb)','execute');
  assert has_function_privilege('service_role','public.apply_payment_event(jsonb)','execute');
end;
$$;
rollback;
