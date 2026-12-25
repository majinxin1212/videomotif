-- Provider-agnostic payment tracking on software_submissions.
-- Works uniformly across Waffo Pancake, Creem, Stripe, Paddle, etc.
begin;

alter table public.software_submissions
  add column if not exists payment_provider text,
  add column if not exists payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'pending', 'paid', 'failed', 'refunded')),
  add column if not exists payment_sku text,
  add column if not exists payment_amount_cents integer,
  add column if not exists payment_currency text not null default 'USD',
  add column if not exists checkout_session_id text,
  add column if not exists provider_order_id text,
  add column if not exists last_webhook_event_id text,
  add column if not exists paid_at timestamptz;

create index if not exists software_submissions_checkout_session_idx
  on public.software_submissions (checkout_session_id)
  where checkout_session_id is not null;

create index if not exists software_submissions_provider_order_idx
  on public.software_submissions (provider_order_id)
  where provider_order_id is not null;

-- Prevent public anon inserts from forging payment_status = 'paid'.
-- Only the server-side service role (after webhook verification) may mark paid.
drop policy if exists "Allow public insert software submissions" on public.software_submissions;

create policy "Allow public insert software submissions"
  on public.software_submissions
  for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and payment_status in ('unpaid', 'pending')
  );

commit;
