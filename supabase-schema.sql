create table if not exists public.n10_clubs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  club_name text not null,
  manager_name text not null,
  initials text not null check (char_length(initials) between 1 and 3),
  colour text not null,
  budget numeric not null default 5,
  average_rating integer not null default 68,
  replaced_team text not null default 'North Harbor',
  created_at timestamptz not null default now(),
  unique (user_id),
  unique (club_name)
);

alter table public.n10_clubs enable row level security;

create policy "Public clubs are readable"
  on public.n10_clubs for select
  to anon, authenticated
  using (true);

create policy "Users can create their club"
  on public.n10_clubs for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their club"
  on public.n10_clubs for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

alter publication supabase_realtime add table public.n10_clubs;
