-- ============================================================
-- HabitQuest Datenbank-Setup
-- Diesen kompletten Code in Supabase unter "SQL Editor" einfügen
-- und auf "Run" klicken.
-- ============================================================

-- Tabelle: profiles (ein Eintrag pro Nutzer, für Trial & Bezahlstatus)
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  trial_started_at timestamptz default now(),
  is_paid boolean default false,
  stripe_customer_id text,
  created_at timestamptz default now()
);

-- Tabelle: habits (alle Gewohnheiten der Nutzer)
create table if not exists habits (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  skill_key text not null default 'sport',
  level int not null default 1,
  xp int not null default 0,
  streak int not null default 0,
  log jsonb not null default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Sicherheit: Row Level Security aktivieren
alter table profiles enable row level security;
alter table habits enable row level security;

-- Regel: Nutzer sehen/bearbeiten nur ihr eigenes Profil
create policy "Nutzer sehen eigenes Profil"
  on profiles for select
  using (auth.uid() = id);

create policy "Nutzer bearbeiten eigenes Profil"
  on profiles for update
  using (auth.uid() = id);

create policy "Nutzer legen eigenes Profil an"
  on profiles for insert
  with check (auth.uid() = id);

-- Regel: Nutzer sehen/bearbeiten nur ihre eigenen Habits
create policy "Nutzer sehen eigene Habits"
  on habits for select
  using (auth.uid() = user_id);

create policy "Nutzer legen eigene Habits an"
  on habits for insert
  with check (auth.uid() = user_id);

create policy "Nutzer bearbeiten eigene Habits"
  on habits for update
  using (auth.uid() = user_id);

create policy "Nutzer löschen eigene Habits"
  on habits for delete
  using (auth.uid() = user_id);
