-- Little Disciples: initial schema
-- Parents own everything. Children never have their own login.
-- Only minimal child information is stored: first name, age, and learning progress.
-- No audio and no full transcripts are stored in this database.

create extension if not exists "pgcrypto";

-- Parent accounts (one row per signed-in parent)
create table public.parents (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  consent_given_at timestamptz,          -- parent confirmed consent for child use
  consent_version text,
  created_at timestamptz not null default now()
);

create table public.children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  age smallint not null check (age between 3 and 12),
  translation text not null default 'WEB' check (translation in ('WEB', 'KJV')),
  tradition text not null default 'nondenominational',
  tradition_notes text not null default '' check (char_length(tradition_notes) <= 500),
  voice_id text,
  default_minutes smallint not null default 10 check (default_minutes between 3 and 45),
  bedtime text,                          -- "19:30"
  current_lesson_id text not null default 'gen-01-creation',
  created_at timestamptz not null default now()
);
create index children_parent_idx on public.children (parent_id);

create table public.lesson_progress (
  child_id uuid not null references public.children (id) on delete cascade,
  lesson_id text not null,
  step text not null default 'story' check (step in ('story', 'questions', 'application', 'prayer', 'done')),
  question_index smallint not null default 0,
  completed boolean not null default false,
  completed_at timestamptz,
  note text not null default '' check (char_length(note) <= 500),
  updated_at timestamptz not null default now(),
  primary key (child_id, lesson_id)
);

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children (id) on delete cascade,
  mode text not null check (mode in ('adventure', 'pray', 'ask', 'grow', 'bedtime')),
  lesson_id text,
  planned_minutes smallint not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  summary text not null default '' check (char_length(summary) <= 1000),
  topics text[] not null default '{}',
  provider_conversation_id text          -- ElevenLabs conversation id, for deletion requests
);
create index sessions_child_idx on public.sessions (child_id, started_at desc);

create table public.parent_alerts (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children (id) on delete cascade,
  category text not null check (category in ('safety', 'distress', 'big_question', 'other')),
  summary text not null check (char_length(summary) <= 500),
  acknowledged boolean not null default false,
  created_at timestamptz not null default now()
);
create index parent_alerts_child_idx on public.parent_alerts (child_id, created_at desc);

create table public.verse_progress (
  child_id uuid not null references public.children (id) on delete cascade,
  reference text not null,
  status text not null default 'learning' check (status in ('learning', 'memorized')),
  updated_at timestamptz not null default now(),
  primary key (child_id, reference)
);

create table public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents (id) on delete cascade,
  text text not null check (char_length(text) between 1 and 200),
  answered boolean not null default false,
  created_at timestamptz not null default now()
);

-- Row level security: a parent can only ever see their own family.
alter table public.parents enable row level security;
alter table public.children enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.sessions enable row level security;
alter table public.parent_alerts enable row level security;
alter table public.verse_progress enable row level security;
alter table public.prayer_requests enable row level security;

create policy "parent reads self" on public.parents
  for select using (id = auth.uid());
create policy "parent inserts self" on public.parents
  for insert with check (id = auth.uid());
create policy "parent updates self" on public.parents
  for update using (id = auth.uid()) with check (id = auth.uid());

create policy "parent manages children" on public.children
  for all using (parent_id = auth.uid()) with check (parent_id = auth.uid());

create or replace function public.owns_child(cid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.children c where c.id = cid and c.parent_id = auth.uid());
$$;

create policy "parent manages progress" on public.lesson_progress
  for all using (public.owns_child(child_id)) with check (public.owns_child(child_id));
create policy "parent manages sessions" on public.sessions
  for all using (public.owns_child(child_id)) with check (public.owns_child(child_id));
create policy "parent manages alerts" on public.parent_alerts
  for all using (public.owns_child(child_id)) with check (public.owns_child(child_id));
create policy "parent manages verses" on public.verse_progress
  for all using (public.owns_child(child_id)) with check (public.owns_child(child_id));
create policy "parent manages prayer requests" on public.prayer_requests
  for all using (parent_id = auth.uid()) with check (parent_id = auth.uid());

-- Create the parent row automatically when someone signs up.
create or replace function public.handle_new_parent()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.parents (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_parent();

-- Parent-controlled deletion: wipes every child, all progress and history.
create or replace function public.delete_family_data()
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.children where parent_id = auth.uid();
  delete from public.prayer_requests where parent_id = auth.uid();
$$;
grant execute on function public.delete_family_data() to authenticated;
