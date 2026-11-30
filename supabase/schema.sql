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
