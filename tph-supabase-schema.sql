create table if not exists public.tph_clubs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  club_name text not null,
  city text not null,
  stadium text not null,
  colour text not null,
  secondary text not null,
  logo text,
  budget numeric not null default 5,
  capacity integer not null default 9000,
  matchday integer not null default 1,
  squad jsonb not null default '[]'::jsonb,
  xi jsonb not null default '[]'::jsonb,
  results jsonb not null default '{}'::jsonb,
  staff jsonb not null default '{}'::jsonb,
  manager_name text not null,
  updated_at timestamptz not null default now(),
  infinite_budget boolean not null default false,
  formation text not null default '4-3-3',
  tactics text not null default 'Balanced'
);

create table if not exists public.tph_global_players (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  nationality text not null,
  position text not null,
  ovr integer not null,
  potential integer not null,
  team_name text not null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.tph_league_state (
  id text primary key default 'main',
  matchday integer not null default 1,
  results jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.tph_matches (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null,
  home_team text not null,
  away_team text not null,
  kickoff timestamptz not null,
  status text not null default 'scheduled',
  home_setup jsonb,
  away_setup jsonb,
  home_score integer,
  away_score integer,
  created_at timestamptz not null default now()
);

alter table public.tph_clubs enable row level security;
alter table public.tph_global_players enable row level security;
alter table public.tph_league_state enable row level security;
alter table public.tph_matches enable row level security;

drop policy if exists "clubs readable" on public.tph_clubs;
drop policy if exists "club insert" on public.tph_clubs;
drop policy if exists "club update" on public.tph_clubs;
drop policy if exists "club delete" on public.tph_clubs;
drop policy if exists "global players readable" on public.tph_global_players;
drop policy if exists "admin creates global players" on public.tph_global_players;
drop policy if exists "admin deletes global players" on public.tph_global_players;
drop policy if exists "league state readable" on public.tph_league_state;
drop policy if exists "league state update" on public.tph_league_state;
drop policy if exists "league state insert" on public.tph_league_state;
drop policy if exists "admin updates club money" on public.tph_clubs;
drop policy if exists "matches readable" on public.tph_matches;
drop policy if exists "matches create" on public.tph_matches;
drop policy if exists "matches update" on public.tph_matches;

create policy "clubs readable" on public.tph_clubs for select to authenticated using (true);
create policy "club insert" on public.tph_clubs for insert to authenticated with check (auth.uid()=user_id);
create policy "club update" on public.tph_clubs for update to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "club delete" on public.tph_clubs for delete to authenticated using (auth.uid()=user_id);

create policy "global players readable" on public.tph_global_players for select to authenticated using (true);
create policy "admin creates global players" on public.tph_global_players for insert to authenticated
  with check ((auth.jwt()->>'email')='hildingws2013@gmail.com' and auth.uid()=created_by);
create policy "admin deletes global players" on public.tph_global_players for delete to authenticated
  using ((auth.jwt()->>'email')='hildingws2013@gmail.com');

create policy "league state readable" on public.tph_league_state for select to authenticated using (true);
create policy "league state update" on public.tph_league_state for update to authenticated using (true);
create policy "league state insert" on public.tph_league_state for insert to authenticated with check (true);
create policy "admin updates club money" on public.tph_clubs for update to authenticated
  using ((auth.jwt()->>'email')='hildingws2013@gmail.com')
  with check ((auth.jwt()->>'email')='hildingws2013@gmail.com');

create policy "matches readable" on public.tph_matches for select to authenticated using (true);
create policy "matches create" on public.tph_matches for insert to authenticated with check (auth.uid()=created_by);
create policy "matches update" on public.tph_matches for update to authenticated using (true) with check (true);

do $$ begin
  begin alter publication supabase_realtime add table public.tph_clubs; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.tph_global_players; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.tph_league_state; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.tph_matches; exception when duplicate_object then null; end;
end $$;

alter table public.tph_clubs drop constraint if exists tph_clubs_user_id_fkey;

-- Safe setup SQL: rerunning this file does not delete clubs or matches.
-- Run RESET-MULTIPLAYER.sql only for an intentional full reset.
