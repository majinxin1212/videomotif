-- Unknown until editorial review. Preserve existing values and checks.
alter table public.software_submissions
  alter column free_export_max drop not null,
  alter column watermark drop not null,
  alter column account_required drop not null,
  alter column free_limits_details drop not null,
  alter column ai_editing drop not null,
  alter column ai_editing drop default,
  alter column auto_captions drop not null,
  alter column auto_captions drop default,
  alter column beginner_friendly drop not null,
  alter column beginner_friendly drop default;
