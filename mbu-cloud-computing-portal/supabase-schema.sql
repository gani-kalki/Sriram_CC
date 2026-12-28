-- Supabase SQL Schema for MBU Cloud Computing & Data Science Student Portal
-- Run this in your Supabase SQL Editor to enable persistent cloud storage + database sync.

-- 1. Create a public/private storage bucket named 'mbu-portal-files' in Supabase Storage UI
--    (or via SQL):
insert into storage.buckets (id, name, public)
values ('mbu-portal-files', 'mbu-portal-files', true)
on conflict (id) do nothing;

-- 2. Portal records table (stores modules metadata, notes metadata, experiments, hackathons, projects, career, profile)
create table if not exists public.portal_records (
  id text primary key,
  collection text not null,         -- e.g. 'module_pdf', 'module_note', 'experiment', 'hackathon', 'project', 'career', 'profile'
  parent_id text,                   -- e.g. 'module-1' for module notes
  payload jsonb not null default '{}'::jsonb,
  file_path text,
  file_url text,
  file_name text,
  file_size bigint,
  mime_type text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_portal_records_collection on public.portal_records(collection);
create index if not exists idx_portal_records_parent on public.portal_records(parent_id);

-- 3. Enable Row Level Security (adjust policies for your auth setup)
alter table public.portal_records enable row level security;

-- Development/Personal Portal policy (replace with auth.uid() check for multi-user production)
create policy "Allow anon read/write for personal portal"
  on public.portal_records
  for all
  using (true)
  with check (true);
