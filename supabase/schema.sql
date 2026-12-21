-- Run this once in the Supabase SQL editor (Project > SQL Editor > New query).
-- Both tables have row level security ON and NO public policies. Only your server
-- (using the service role key) can read or write them. Visitors can never read anything.

create table if not exists public.subscribers (
  id                uuid primary key default gen_random_uuid(),
  email             text not null unique,
  topics            text[] not null default '{blog,articles}',
  status            text not null default 'pending' check (status in ('pending', 'confirmed', 'unsubscribed')),
  confirm_token     uuid default gen_random_uuid(),
  unsubscribe_token uuid not null default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  confirmed_at      timestamptz
);
alter table public.subscribers enable row level security;

create table if not exists public.notes (
  id         uuid primary key default gen_random_uuid(),
  message    text not null check (char_length(message) between 3 and 800),
  contact    text,
  status     text not null default 'new' check (status in ('new', 'read', 'done', 'archived')),
  has_link   boolean not null default false,
  ip_hash    text,
  created_at timestamptz not null default now()
);
alter table public.notes enable row level security;

-- Webinar registrations. Newsletter consent is NOT stored here: it lives in
-- public.subscribers, so event emails and marketing consent stay separate.
create table if not exists public.webinar_registrations (
  id               uuid primary key default gen_random_uuid(),
  event            text not null default 'build-behind-the-code',
  full_name        text not null check (char_length(full_name) between 2 and 120),
  email            text not null,
  phone            text,
  country          text not null,
  level            text not null,
  experience       text not null,
  topics           text[] not null default '{}',
  expectations     text check (char_length(expectations) <= 1000),
  heard_from       text not null,
  heard_from_other text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (event, email)
);
alter table public.webinar_registrations enable row level security;

-- Handy views for the Supabase dashboard:
--   select full_name, email, country, level from webinar_registrations order by created_at desc;
--   select heard_from, count(*) from webinar_registrations group by 1 order by 2 desc;
--   select * from notes where status = 'new' order by created_at desc;
--   select email, topics from subscribers where status = 'confirmed';


-- Newsletter issues (approval flow). Each file in content/newsletter becomes one row the first
-- morning it is due. Nothing is sent to subscribers until you approve it from the email.
create table if not exists public.newsletter_issues (
  slug             text primary key,
  subject          text not null,
  status           text not null default 'pending' check (status in ('pending', 'sending', 'sent', 'discarded')),
  approve_token    uuid not null unique default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  last_notified_at timestamptz,
  approved_at      timestamptz,
  sent_at          timestamptz,
  sent_count       int not null default 0,
  failed_count     int not null default 0
);
alter table public.newsletter_issues enable row level security;

-- One row per subscriber per issue. This is what stops anyone getting the same issue twice,
-- and lets a half-finished send carry on where it stopped.
create table if not exists public.newsletter_deliveries (
  issue_slug    text not null references public.newsletter_issues(slug) on delete cascade,
  subscriber_id uuid not null references public.subscribers(id) on delete cascade,
  status        text not null default 'sending' check (status in ('sending', 'sent', 'failed')),
  attempts      int not null default 1,
  error         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  primary key (issue_slug, subscriber_id)
);
alter table public.newsletter_deliveries enable row level security;

--   select slug, status, sent_count, failed_count, sent_at from newsletter_issues order by created_at desc;
--   select s.email, d.status, d.error from newsletter_deliveries d join subscribers s on s.id = d.subscriber_id where d.issue_slug = 'your-issue' and d.status <> 'sent';

-- Confirmation reminders. Run this once before using "Resend newsletter confirmations".
-- It remembers when each person was last sent a confirmation email and how many they have had,
-- so reminders can be spaced out and capped (3 emails in total, at least 3 days apart).
alter table public.subscribers add column if not exists confirmation_sent_at timestamptz;
alter table public.subscribers add column if not exists confirmation_count int not null default 0;

--   select count(*) from subscribers where status = 'pending';
