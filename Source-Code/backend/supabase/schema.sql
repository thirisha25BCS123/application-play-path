-- =====================================================================
-- PlayPath PostgreSQL / Supabase Schema
-- Tables, Foreign Key Relationships, Indexes & Row Level Security (RLS)
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------- Updated-at trigger helper ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ---------- 1. Parent Profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------- 2. Child Profiles ----------
create table if not exists public.children (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  date_of_birth date not null check (date_of_birth <= current_date),
  avatar_color text not null default '#6B57B8' check (avatar_color ~ '^#[0-9A-Fa-f]{6}$'),
  avatar_icon text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_children_user_id on public.children (user_id);

drop trigger if exists trg_children_updated_at on public.children;
create trigger trg_children_updated_at
  before update on public.children
  for each row execute function public.set_updated_at();

-- ---------- 3. Milestone Records ----------
create table if not exists public.milestone_records (
  id uuid primary key default gen_random_uuid(),
  child_id text not null references public.children (id) on delete cascade,
  milestone_id text not null,
  domain text check (domain in ('physical', 'cognitive', 'language', 'social', 'emotional')),
  title text,
  status text not null check (status in ('not_yet', 'emerging', 'achieved')),
  achieved_date date,
  note text,
  updated_at timestamptz not null default timezone('utc', now()),
  unique (child_id, milestone_id)
);

create index if not exists idx_milestone_records_child_id on public.milestone_records (child_id);
create index if not exists idx_milestone_records_child_status on public.milestone_records (child_id, status);
create index if not exists idx_milestone_records_updated_at on public.milestone_records (updated_at desc);

drop trigger if exists trg_milestone_records_updated_at on public.milestone_records;
create trigger trg_milestone_records_updated_at
  before update on public.milestone_records
  for each row execute function public.set_updated_at();

-- ---------- 4. Milestone Status History ----------
create table if not exists public.milestone_history (
  id uuid primary key default gen_random_uuid(),
  milestone_record_id uuid not null references public.milestone_records (id) on delete cascade,
  child_id text not null references public.children (id) on delete cascade,
  status text not null check (status in ('not_yet', 'emerging', 'achieved')),
  note text,
  recorded_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_milestone_history_record_id on public.milestone_history (milestone_record_id);
create index if not exists idx_milestone_history_child_recorded on public.milestone_history (child_id, recorded_at desc);

-- ---------- 5. Parent Observations ----------
create table if not exists public.observations (
  id text primary key,
  child_id text not null references public.children (id) on delete cascade,
  type text not null default 'observation' check (type in ('observation', 'development_update')),
  title text not null check (char_length(btrim(title)) between 1 and 140),
  note text not null default '',
  observed_date date not null default current_date,
  photo_uri text,
  domain text check (domain in ('physical', 'cognitive', 'language', 'social', 'emotional')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_observations_child_id on public.observations (child_id);
create index if not exists idx_observations_child_date on public.observations (child_id, observed_date desc);

drop trigger if exists trg_observations_updated_at on public.observations;
create trigger trg_observations_updated_at
  before update on public.observations
  for each row execute function public.set_updated_at();

-- ---------- 6. Activity Records ----------
create table if not exists public.activity_records (
  id uuid primary key default gen_random_uuid(),
  child_id text not null references public.children (id) on delete cascade,
  activity_id text not null,
  domain text check (domain in ('physical', 'cognitive', 'language', 'social', 'emotional')),
  title text,
  duration_minutes integer not null default 0 check (duration_minutes >= 0 and duration_minutes <= 240),
  is_tried boolean not null default false,
  is_favorite boolean not null default false,
  last_tried_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now()),
  unique (child_id, activity_id)
);

create index if not exists idx_activity_records_child_id on public.activity_records (child_id);
create index if not exists idx_activity_records_child_tried on public.activity_records (child_id, is_tried);
create index if not exists idx_activity_records_child_fav on public.activity_records (child_id, is_favorite);

drop trigger if exists trg_activity_records_updated_at on public.activity_records;
create trigger trg_activity_records_updated_at
  before update on public.activity_records
  for each row execute function public.set_updated_at();

-- =====================================================================
-- Row Level Security (RLS) — Strict Parent-Specific Data Access
-- =====================================================================

alter table public.profiles enable row level security;
alter table public.children enable row level security;
alter table public.milestone_records enable row level security;
alter table public.milestone_history enable row level security;
alter table public.observations enable row level security;
alter table public.activity_records enable row level security;

-- Helper: check that the authenticated parent owns the child row
create or replace function public.owns_child(target_child_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.children c
    where c.id = target_child_id
      and c.user_id = auth.uid()
  );
$$;

-- Profiles policies
create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid());
create policy "profiles_insert_own" on public.profiles
  for insert with check (id = auth.uid());
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- Children policies
create policy "children_select_own" on public.children
  for select using (user_id = auth.uid());
create policy "children_insert_own" on public.children
  for insert with check (user_id = auth.uid());
create policy "children_update_own" on public.children
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "children_delete_own" on public.children
  for delete using (user_id = auth.uid());

-- Milestone records policies
create policy "milestone_records_select_own" on public.milestone_records
  for select using (public.owns_child(child_id));
create policy "milestone_records_insert_own" on public.milestone_records
  for insert with check (public.owns_child(child_id));
create policy "milestone_records_update_own" on public.milestone_records
  for update using (public.owns_child(child_id)) with check (public.owns_child(child_id));
create policy "milestone_records_delete_own" on public.milestone_records
  for delete using (public.owns_child(child_id));

-- Milestone history policies
create policy "milestone_history_select_own" on public.milestone_history
  for select using (public.owns_child(child_id));
create policy "milestone_history_insert_own" on public.milestone_history
  for insert with check (public.owns_child(child_id));
create policy "milestone_history_delete_own" on public.milestone_history
  for delete using (public.owns_child(child_id));

-- Observations policies
create policy "observations_select_own" on public.observations
  for select using (public.owns_child(child_id));
create policy "observations_insert_own" on public.observations
  for insert with check (public.owns_child(child_id));
create policy "observations_update_own" on public.observations
  for update using (public.owns_child(child_id)) with check (public.owns_child(child_id));
create policy "observations_delete_own" on public.observations
  for delete using (public.owns_child(child_id));

-- Activity records policies
create policy "activity_records_select_own" on public.activity_records
  for select using (public.owns_child(child_id));
create policy "activity_records_insert_own" on public.activity_records
  for insert with check (public.owns_child(child_id));
create policy "activity_records_update_own" on public.activity_records
  for update using (public.owns_child(child_id)) with check (public.owns_child(child_id));
create policy "activity_records_delete_own" on public.activity_records
  for delete using (public.owns_child(child_id));
