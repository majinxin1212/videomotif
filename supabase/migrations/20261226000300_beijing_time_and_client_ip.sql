-- Add Beijing time (Asia/Shanghai, "YYYY-MM-DD HH:mm:ss") display columns
-- across all 3 tables + client IP tracking on submissions and orders.
begin;

-- 1. software_submissions: ensure all form columns exist + Beijing time + submitter_ip
alter table public.software_submissions
  add column if not exists pricing_url text,
  add column if not exists download_url text,
  add column if not exists app_store_url text,
  add column if not exists google_play_url text,
  add column if not exists web_app_url text,
  add column if not exists logo_url text,
  add column if not exists screenshot_url text,
  add column if not exists demo_video_url text,
  add column if not exists description text,
  add column if not exists starting_price text,
  add column if not exists hardware_requirements text,
  add column if not exists key_features text[],
  add column if not exists use_cases text,
  add column if not exists best_for text,
  add column if not exists not_for text,
  add column if not exists alternatives_text text,
  add column if not exists company_name text,
  add column if not exists social_url text,
  add column if not exists promo_code text,
  add column if not exists backlink_url text,
  add column if not exists submitter_ip text,
  add column if not exists created_at_bj text not null
    default to_char(now() at time zone 'Asia/Shanghai', 'YYYY-MM-DD HH24:MI:SS');

update public.software_submissions
set created_at_bj = to_char(created_at at time zone 'Asia/Shanghai', 'YYYY-MM-DD HH24:MI:SS');

create index if not exists software_submissions_submitter_ip_idx
  on public.software_submissions (submitter_ip)
  where submitter_ip is not null;

-- 2. orders: Beijing time + client_ip
alter table public.orders
  add column if not exists client_ip text,
  add column if not exists created_at_bj text not null
    default to_char(now() at time zone 'Asia/Shanghai', 'YYYY-MM-DD HH24:MI:SS'),
  add column if not exists paid_at_bj text;

update public.orders
set
  created_at_bj = to_char(created_at at time zone 'Asia/Shanghai', 'YYYY-MM-DD HH24:MI:SS'),
  paid_at_bj = case
    when paid_at is not null then to_char(paid_at at time zone 'Asia/Shanghai', 'YYYY-MM-DD HH24:MI:SS')
    else null
  end;

-- 3. payments: Beijing time
alter table public.payments
  add column if not exists created_at_bj text not null
    default to_char(now() at time zone 'Asia/Shanghai', 'YYYY-MM-DD HH24:MI:SS'),
  add column if not exists paid_at_bj text;

update public.payments
set
  created_at_bj = to_char(created_at at time zone 'Asia/Shanghai', 'YYYY-MM-DD HH24:MI:SS'),
  paid_at_bj = case
    when paid_at is not null then to_char(paid_at at time zone 'Asia/Shanghai', 'YYYY-MM-DD HH24:MI:SS')
    else null
  end;

-- 4. Ensure service_role has explicit table privileges on all 3 tables
grant usage on schema public to anon, authenticated, service_role;
grant all on table public.software_submissions to service_role;
grant insert on table public.software_submissions to anon, authenticated;
grant all on table public.orders to service_role;
grant all on table public.payments to service_role;

commit;

-- Refresh PostgREST schema cache immediately so new columns are visible
notify pgrst, 'reload schema';
