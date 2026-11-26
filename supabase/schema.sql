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

-- Handy views for the Supabase dashboard:
--   select * from notes where status = 'new' order by created_at desc;
--   select email, topics from subscribers where status = 'confirmed';
