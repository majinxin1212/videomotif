begin;

create table if not exists public.software_submissions (
  id uuid primary key default gen_random_uuid(),
  tier text not null check (tier in ('free', 'fastpass', 'featured', 'sponsored')),
  name text not null check (char_length(name) between 2 and 80),
  official_url text not null,
  pricing_url text,
  download_url text,
  app_store_url text,
  google_play_url text,
  web_app_url text,
  logo_url text,
  screenshot_url text,
  demo_video_url text,
  tagline text not null check (char_length(tagline) between 10 and 180),
  description text,
  category text not null,
  platforms text[] not null check (cardinality(platforms) >= 1),
  pricing_model text not null check (pricing_model in ('Free', 'Freemium', 'One-time', 'Paid')),
  starting_price text,
  free_export_max text not null check (free_export_max in ('4K', '1080p', '720p', 'Trial only')),
  watermark text not null check (watermark in ('None', 'Conditional', 'Always on free', 'Trial only')),
  account_required text not null check (account_required in ('No', 'Optional', 'Yes')),
  ai_editing boolean not null default false,
  auto_captions boolean not null default false,
  beginner_friendly boolean not null default false,
  browser_supported boolean not null default false,
  free_limits_details text not null check (char_length(free_limits_details) between 10 and 1000),
  hardware_requirements text,
  key_features text[],
  use_cases text,
  best_for text,
  not_for text,
  alternatives_text text,
  company_name text,
  social_url text,
  promo_code text,
  contact_email text not null,
  backlink_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.software_submissions enable row level security;

-- Allow public visitors to insert new submissions; keep reads/updates private to service role / Supabase dashboard.
create policy "Allow public insert software submissions"
  on public.software_submissions
  for insert
  to anon, authenticated
  with check (status = 'pending');

create index if not exists software_submissions_status_created_idx
  on public.software_submissions (status, created_at desc);

commit;
