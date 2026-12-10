-- AbroLabs — run this once in Supabase → SQL Editor.
-- Public visitors can read content and send contact messages.
-- Only users listed in public.admins can change anything.

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);
insert into public.site_settings (id) values (1) on conflict do nothing;

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  video_url text,
  tag text default '',
  image_url text,
  sort int default 0,
  title_en text, title_am text, title_om text,
  body_en text, body_am text, body_om text,
  created_at timestamptz default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  category text default '',
  image_url text,
  url text,
  year text,
  client text,
  location text,
  services text,
  tech text,
  video_url text,
  gallery jsonb default '[]'::jsonb,
  service text,
  sort int default 0,
  published boolean default true,
  title_en text, title_am text, title_om text,
  summary_en text, summary_am text, summary_om text,
  body_en text, body_am text, body_om text,
  created_at timestamptz default now()
);
-- (Safe to re-run: adds the case-study columns to an older projects table.)
alter table public.projects add column if not exists slug text unique;
alter table public.projects add column if not exists service text;
alter table public.services add column if not exists slug text unique;
alter table public.services add column if not exists video_url text;
alter table public.projects add column if not exists client text;
alter table public.projects add column if not exists location text;
alter table public.projects add column if not exists services text;
alter table public.projects add column if not exists tech text;
alter table public.projects add column if not exists video_url text;
alter table public.projects add column if not exists gallery jsonb default '[]'::jsonb;
alter table public.projects add column if not exists body_en text;
alter table public.projects add column if not exists body_am text;
alter table public.projects add column if not exists body_om text;

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  "group" text not null default 'developer'
    check ("group" in ('leader', 'developer', 'designer', 'engineer')),
  photo_url text,
  github text, linkedin text, telegram text,
  sort int default 0,
  published boolean default true,
  role_en text, role_am text, role_om text,
  bio_en text, bio_am text, bio_om text,
  created_at timestamptz default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  contact text not null check (char_length(contact) between 3 and 160),
  service text,
  message text not null check (char_length(message) between 1 and 4000),
  handled boolean default false,
  created_at timestamptz default now()
);

alter table public.admins enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.projects enable row level security;
alter table public.team_members enable row level security;
alter table public.messages enable row level security;

-- Admins can see the admins table (to check their own access).
create policy "admins read self" on public.admins for select using (user_id = auth.uid());

-- Public read
create policy "public read settings" on public.site_settings for select using (true);
create policy "public read services" on public.services for select using (true);
create policy "public read projects" on public.projects for select using (published or public.is_admin());
create policy "public read team" on public.team_members for select using (published or public.is_admin());

-- Admin write
create policy "admin write settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write services" on public.services for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write team" on public.team_members for all using (public.is_admin()) with check (public.is_admin());

-- Contact form: anyone may insert, only admins read/update/delete.
create policy "anyone send message" on public.messages for insert with check (true);
create policy "admin read messages" on public.messages for select using (public.is_admin());
create policy "admin update messages" on public.messages for update using (public.is_admin());
create policy "admin delete messages" on public.messages for delete using (public.is_admin());

-- Storage bucket for uploaded images and videos
insert into storage.buckets (id, name, public) values ('media', 'media', true)
  on conflict (id) do nothing;
create policy "public read media" on storage.objects for select using (bucket_id = 'media');
create policy "admin upload media" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy "admin update media" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
create policy "admin delete media" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- Table privileges for the API roles. Row Level Security above still decides
-- which rows each role can see or change.
grant usage on schema public to anon, authenticated;
grant select on public.site_settings, public.services, public.projects, public.team_members to anon, authenticated;
grant insert on public.messages to anon, authenticated;
grant select, insert, update, delete on public.site_settings, public.services, public.projects, public.team_members, public.messages to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- After creating your user in Authentication → Users, make it an admin:
-- insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
