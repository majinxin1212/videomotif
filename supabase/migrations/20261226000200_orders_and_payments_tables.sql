-- Standard 3-table payment architecture:
--   1. public.software_submissions  (pure form & editorial review data)
--   2. public.orders                (commercial order lifecycle & SKU snapshot)
--   3. public.payments              (multi-provider checkout attempts, webhooks & ledger)
begin;

-- 1. Restore software_submissions to pure form data (clean up columns from previous draft migration)
drop index if exists public.software_submissions_checkout_session_idx;
drop index if exists public.software_submissions_provider_order_idx;

drop policy if exists "Allow public insert software submissions" on public.software_submissions;

alter table public.software_submissions
  drop column if exists payment_provider,
  drop column if exists payment_status,
  drop column if exists payment_sku,
  drop column if exists payment_amount_cents,
  drop column if exists payment_currency,
  drop column if exists checkout_session_id,
  drop column if exists provider_order_id,
  drop column if exists last_webhook_event_id,
  drop column if exists paid_at;

create policy "Allow public insert software submissions"
  on public.software_submissions
  for insert
  to anon, authenticated
  with check (status = 'pending');

-- 2. Commercial orders table (1 submission -> 0..N orders, supports retries/upgrades/renewals)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  submission_id uuid references public.software_submissions(id) on delete set null,
  sku text not null check (sku in ('submit:fastpass', 'submit:featured', 'sponsor:1m', 'sponsor:3m', 'sponsor:6m')),
  item_name text not null,
  amount_cents integer not null check (amount_cents > 0),
  currency text not null default 'USD',
  buyer_email text not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'expired', 'canceled', 'refunded')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_submission_id_idx on public.orders (submission_id);
create index if not exists orders_status_created_idx on public.orders (status, created_at desc);

alter table public.orders enable row level security;
-- No anon/authenticated policies: orders are readable/writable only by server-side service role.

-- 3. Multi-provider payments ledger (1 order -> 1..N payment attempts across Waffo, Creem, Stripe, etc.)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null,
  mode text not null default 'prod' check (mode in ('test', 'prod')),
  checkout_session_id text,
  checkout_url text,
  provider_order_id text,
  amount_cents integer not null check (amount_cents > 0),
  currency text not null default 'USD',
  status text not null default 'initiated' check (status in ('initiated', 'succeeded', 'expired', 'failed', 'refunded')),
  last_webhook_event_id text,
  raw_webhook_payload jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payments_order_id_idx on public.payments (order_id);
create index if not exists payments_checkout_session_idx
  on public.payments (checkout_session_id)
  where checkout_session_id is not null;
create index if not exists payments_provider_order_idx
  on public.payments (provider_order_id)
  where provider_order_id is not null;

alter table public.payments enable row level security;
-- No anon/authenticated policies: payments are readable/writable only by server-side service role.

commit;
