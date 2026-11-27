-- =====================================================================
-- Youth-niverse database setup for Supabase
-- How to use: Supabase dashboard > SQL Editor > New query > paste the
-- whole of supabase/setup.sql (this schema + starter content) > Run.
-- It is safe to run again: nothing is deleted, starter rows are skipped
-- if they already exist.
-- Security model: everyone can read; signed-in members can add content;
-- only the author or a moderator can change or delete it. These rules
-- are enforced here, in the database, not only in the website code.
-- =====================================================================


-- ---------- Profiles (public info about members; emails stay private) --
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  country text check (country is null or country ~ '^[A-Z]{2}$'),
  organisation text check (organisation is null or char_length(organisation) <= 120),
  bio text check (bio is null or char_length(bio) <= 500),
  role text not null default 'member' check (role in ('member', 'moderator', 'admin')),
  created_at timestamptz not null default now()
);

-- Creates the profile automatically when someone signs up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := left(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 60);
  v_country text := upper(coalesce(new.raw_user_meta_data ->> 'country', ''));
  v_org text := left(trim(coalesce(new.raw_user_meta_data ->> 'organisation', '')), 120);
begin
  if v_name = '' then v_name := 'Member'; end if;
  if v_country !~ '^[A-Z]{2}$' then v_country := null; end if;
  insert into public.profiles (id, display_name, country, organisation)
  values (new.id, v_name, v_country, nullif(v_org, ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_moderator() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('moderator', 'admin')
  );
$$;

-- ---------- Resources -------------------------------------------------
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 160),
  description text not null default '' check (char_length(description) <= 4000),
  kind text not null default 'other' check (kind in ('guide', 'toolkit', 'activity', 'worksheet', 'presentation', 'template', 'video', 'research', 'other')),
  language text not null default 'en' check (char_length(language) between 2 and 8),
  topics text[] not null default '{}' check (cardinality(topics) <= 8),
  file_path text,
  file_name text check (file_name is null or char_length(file_name) <= 255),
  file_size bigint,
  file_type text,
  external_url text check (external_url is null or external_url ~ '^https://'),
  bundled_path text,
  downloads integer not null default 0,
  author_id uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  constraint resource_has_content check (file_path is not null or external_url is not null or bundled_path is not null)
);
create index if not exists resources_created_idx on public.resources (created_at desc);
create index if not exists resources_author_idx on public.resources (author_id);

-- Anyone may count a download; nothing else about the row can be changed this way.
create or replace function public.count_download(rid uuid) returns void
language sql security definer set search_path = '' as $$
  update public.resources set downloads = downloads + 1 where id = rid;
$$;

-- ---------- AI tools ----------------------------------------------------
create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  url text not null check (url ~ '^https://'),
  summary text not null check (char_length(summary) between 10 and 300),
  use_cases text not null default '' check (char_length(use_cases) <= 2000),
  category text not null check (category in ('assistants', 'research', 'writing', 'images', 'presentations', 'video-audio', 'learning', 'accessibility', 'productivity', 'automation', 'app-builders')),
  pricing text not null default 'freemium' check (pricing in ('free', 'freemium', 'paid')),
  tags text[] not null default '{}' check (cardinality(tags) <= 8),
  author_id uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists tools_author_idx on public.tools (author_id);

create table if not exists public.tool_votes (
  tool_id uuid not null references public.tools (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (tool_id, user_id)
);

-- ---------- Community ---------------------------------------------------
create table if not exists public.threads (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 160),
  body text not null check (char_length(body) between 1 and 10000),
  category text not null check (category in ('question', 'good-practice', 'idea', 'opportunity', 'introduction')),
  pinned boolean not null default false,
  author_id uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now()
);
create index if not exists threads_activity_idx on public.threads (pinned desc, last_activity_at desc);
create index if not exists threads_author_idx on public.threads (author_id);

create table if not exists public.replies (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.threads (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  author_id uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists replies_thread_idx on public.replies (thread_id, created_at);

create table if not exists public.thread_likes (
  thread_id uuid not null references public.threads (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (thread_id, user_id)
);

create or replace function public.touch_thread() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.threads set last_activity_at = now() where id = new.thread_id;
  return new;
end $$;
drop trigger if exists replies_touch_thread on public.replies;
create trigger replies_touch_thread after insert on public.replies
  for each row execute function public.touch_thread();

-- ---------- Gallery -----------------------------------------------------
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  album text not null check (char_length(album) between 1 and 80),
  caption text not null default '' check (char_length(caption) <= 300),
  file_path text,
  bundled_path text,
  original_name text check (original_name is null or char_length(original_name) <= 200),
  width integer,
  height integer,
  author_id uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  constraint photo_has_file check (file_path is not null or bundled_path is not null)
);
create index if not exists photos_created_idx on public.photos (created_at desc);

-- ---------- Reports (seen only by moderators) ---------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('resource', 'tool', 'thread', 'reply', 'photo')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 500),
  reporter_id uuid references public.profiles (id) on delete set null default auth.uid(),
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

-- =====================================================================
-- Row-level security
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.resources enable row level security;
alter table public.tools enable row level security;
alter table public.tool_votes enable row level security;
alter table public.threads enable row level security;
alter table public.replies enable row level security;
alter table public.thread_likes enable row level security;
alter table public.photos enable row level security;
alter table public.reports enable row level security;

-- Profiles
drop policy if exists "profiles are public" on public.profiles;
create policy "profiles are public" on public.profiles for select to anon, authenticated using (true);
drop policy if exists "members edit own profile" on public.profiles;
create policy "members edit own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Resources
drop policy if exists "resources are public" on public.resources;
create policy "resources are public" on public.resources for select to anon, authenticated using (true);
drop policy if exists "members add resources" on public.resources;
create policy "members add resources" on public.resources for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and (file_path is null or file_path like (select auth.uid())::text || '/%')
  );
drop policy if exists "authors and moderators edit resources" on public.resources;
create policy "authors and moderators edit resources" on public.resources for update to authenticated
  using (author_id = (select auth.uid()) or public.is_moderator())
  with check (author_id = (select auth.uid()) or public.is_moderator());
drop policy if exists "authors and moderators delete resources" on public.resources;
create policy "authors and moderators delete resources" on public.resources for delete to authenticated
  using (author_id = (select auth.uid()) or public.is_moderator());

-- Tools
drop policy if exists "tools are public" on public.tools;
create policy "tools are public" on public.tools for select to anon, authenticated using (true);
drop policy if exists "members add tools" on public.tools;
create policy "members add tools" on public.tools for insert to authenticated
  with check (author_id = (select auth.uid()));
drop policy if exists "authors and moderators edit tools" on public.tools;
create policy "authors and moderators edit tools" on public.tools for update to authenticated
  using (author_id = (select auth.uid()) or public.is_moderator())
  with check (author_id = (select auth.uid()) or public.is_moderator());
drop policy if exists "authors and moderators delete tools" on public.tools;
create policy "authors and moderators delete tools" on public.tools for delete to authenticated
  using (author_id = (select auth.uid()) or public.is_moderator());

-- Tool votes
drop policy if exists "votes are public" on public.tool_votes;
create policy "votes are public" on public.tool_votes for select to anon, authenticated using (true);
drop policy if exists "members vote" on public.tool_votes;
create policy "members vote" on public.tool_votes for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "members remove own vote" on public.tool_votes;
create policy "members remove own vote" on public.tool_votes for delete to authenticated using (user_id = (select auth.uid()));

-- Threads
drop policy if exists "threads are public" on public.threads;
create policy "threads are public" on public.threads for select to anon, authenticated using (true);
drop policy if exists "members start threads" on public.threads;
create policy "members start threads" on public.threads for insert to authenticated
  with check (author_id = (select auth.uid()));
drop policy if exists "authors and moderators edit threads" on public.threads;
create policy "authors and moderators edit threads" on public.threads for update to authenticated
  using (author_id = (select auth.uid()) or public.is_moderator())
  with check (author_id = (select auth.uid()) or public.is_moderator());
drop policy if exists "authors and moderators delete threads" on public.threads;
create policy "authors and moderators delete threads" on public.threads for delete to authenticated
  using (author_id = (select auth.uid()) or public.is_moderator());

-- Replies
drop policy if exists "replies are public" on public.replies;
create policy "replies are public" on public.replies for select to anon, authenticated using (true);
drop policy if exists "members reply" on public.replies;
create policy "members reply" on public.replies for insert to authenticated
  with check (author_id = (select auth.uid()));
drop policy if exists "authors and moderators edit replies" on public.replies;
create policy "authors and moderators edit replies" on public.replies for update to authenticated
  using (author_id = (select auth.uid()) or public.is_moderator())
  with check (author_id = (select auth.uid()) or public.is_moderator());
drop policy if exists "authors and moderators delete replies" on public.replies;
create policy "authors and moderators delete replies" on public.replies for delete to authenticated
  using (author_id = (select auth.uid()) or public.is_moderator());

-- Thread likes
drop policy if exists "likes are public" on public.thread_likes;
create policy "likes are public" on public.thread_likes for select to anon, authenticated using (true);
drop policy if exists "members like" on public.thread_likes;
create policy "members like" on public.thread_likes for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "members remove own like" on public.thread_likes;
create policy "members remove own like" on public.thread_likes for delete to authenticated using (user_id = (select auth.uid()));

-- Photos
drop policy if exists "photos are public" on public.photos;
create policy "photos are public" on public.photos for select to anon, authenticated using (true);
drop policy if exists "members add photos" on public.photos;
create policy "members add photos" on public.photos for insert to authenticated
  with check (author_id = (select auth.uid()) and file_path like (select auth.uid())::text || '/%');
drop policy if exists "authors and moderators edit photos" on public.photos;
create policy "authors and moderators edit photos" on public.photos for update to authenticated
  using (author_id = (select auth.uid()) or public.is_moderator())
  with check (author_id = (select auth.uid()) or public.is_moderator());
drop policy if exists "authors and moderators delete photos" on public.photos;
create policy "authors and moderators delete photos" on public.photos for delete to authenticated
  using (author_id = (select auth.uid()) or public.is_moderator());

-- Reports
drop policy if exists "members report" on public.reports;
create policy "members report" on public.reports for insert to authenticated with check (reporter_id = (select auth.uid()));
drop policy if exists "moderators read reports" on public.reports;
create policy "moderators read reports" on public.reports for select to authenticated using (public.is_moderator());
drop policy if exists "moderators resolve reports" on public.reports;
create policy "moderators resolve reports" on public.reports for update to authenticated
  using (public.is_moderator()) with check (public.is_moderator());

-- =====================================================================
-- Table privileges: which columns the website may write at all.
-- (Counters, roles, pins and bundled files can only be set here, by SQL.)
-- =====================================================================
revoke all on public.profiles, public.resources, public.tools, public.tool_votes, public.threads,
  public.replies, public.thread_likes, public.photos, public.reports from anon, authenticated;

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.resources, public.tools, public.tool_votes, public.threads,
  public.replies, public.thread_likes, public.photos to anon, authenticated;

grant update (display_name, country, organisation, bio) on public.profiles to authenticated;

grant insert (title, description, kind, language, topics, file_path, file_name, file_size, file_type, external_url, author_id) on public.resources to authenticated;
grant update (title, description, kind, language, topics) on public.resources to authenticated;
grant delete on public.resources to authenticated;

grant insert (name, url, summary, use_cases, category, pricing, tags, author_id) on public.tools to authenticated;
grant update (name, url, summary, use_cases, category, pricing, tags) on public.tools to authenticated;
grant delete on public.tools to authenticated;

grant insert (tool_id, user_id), delete on public.tool_votes to authenticated;

grant insert (title, body, category, author_id) on public.threads to authenticated;
grant update (title, body, category) on public.threads to authenticated;
grant delete on public.threads to authenticated;

grant insert (thread_id, body, author_id) on public.replies to authenticated;
grant update (body) on public.replies to authenticated;
grant delete on public.replies to authenticated;

grant insert (thread_id, user_id), delete on public.thread_likes to authenticated;

grant insert (album, caption, file_path, width, height, original_name, author_id) on public.photos to authenticated;
grant update (album, caption) on public.photos to authenticated;
grant delete on public.photos to authenticated;

grant insert (target_type, target_id, reason, reporter_id) on public.reports to authenticated;
grant select on public.reports to authenticated;
grant update (status) on public.reports to authenticated;

revoke execute on function public.count_download(uuid) from public;
grant execute on function public.count_download(uuid) to anon, authenticated;
grant execute on function public.is_moderator() to anon, authenticated;

-- =====================================================================
-- File storage: public buckets, members upload into their own folder.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('resources', 'resources', true, 52428800, array[
    'application/pdf', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.oasis.opendocument.text', 'application/vnd.oasis.opendocument.presentation',
    'application/vnd.oasis.opendocument.spreadsheet', 'application/rtf', 'text/plain', 'text/markdown',
    'text/csv', 'application/epub+zip', 'application/zip', 'image/png', 'image/jpeg', 'image/webp',
    'image/gif', 'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'video/mp4', 'video/webm']),
  ('gallery', 'gallery', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "youth-niverse members upload to own folder" on storage.objects;
create policy "youth-niverse members upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id in ('resources', 'gallery') and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "youth-niverse members see own files" on storage.objects;
create policy "youth-niverse members see own files" on storage.objects for select to authenticated
  using (bucket_id in ('resources', 'gallery') and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_moderator()));

drop policy if exists "youth-niverse members delete own files" on storage.objects;
create policy "youth-niverse members delete own files" on storage.objects for delete to authenticated
  using (bucket_id in ('resources', 'gallery') and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_moderator()));
