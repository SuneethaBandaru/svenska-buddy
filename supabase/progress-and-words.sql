-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- It is safe to run more than once.
-- It adds what the Word bank, Progress and level features need.

-- 1. Dates, so the newest words and conversations can be shown first
alter table public.saved_words   add column if not exists created_at timestamptz not null default now();
alter table public.conversations add column if not exists created_at timestamptz not null default now();

-- 2. The user's level (beginner / intermediate)
alter table public.profiles add column if not exists level text not null default 'beginner';

-- 3. Row Level Security: each user can only see and change their own data
alter table public.saved_words   enable row level security;
alter table public.conversations enable row level security;
alter table public.profiles      enable row level security;

drop policy if exists "Users can read own words" on public.saved_words;
create policy "Users can read own words" on public.saved_words
  for select using (auth.uid() = user_id);

drop policy if exists "Users can delete own words" on public.saved_words;
create policy "Users can delete own words" on public.saved_words
  for delete using (auth.uid() = user_id);

drop policy if exists "Users can read own conversations" on public.conversations;
create policy "Users can read own conversations" on public.conversations
  for select using (auth.uid() = user_id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);
