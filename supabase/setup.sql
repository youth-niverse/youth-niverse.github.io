-- =====================================================================
-- AgorAI database setup for Supabase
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

drop policy if exists "agorai members upload to own folder" on storage.objects;
create policy "agorai members upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id in ('resources', 'gallery') and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "agorai members see own files" on storage.objects;
create policy "agorai members see own files" on storage.objects for select to authenticated
  using (bucket_id in ('resources', 'gallery') and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_moderator()));

drop policy if exists "agorai members delete own files" on storage.objects;
create policy "agorai members delete own files" on storage.objects for delete to authenticated
  using (bucket_id in ('resources', 'gallery') and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_moderator()));

-- =====================================================================
-- Starter content (generated by scripts/build-seed.mjs)
-- =====================================================================

insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('365cae1f-0fe4-5dad-b974-632bff1f4327', 'ChatGPT', 'https://chatgpt.com', 'General-purpose AI assistant for drafting, brainstorming, explaining topics and working with files.', 'Draft a first version of a session plan or an energiser, then adapt it to your group.
Rewrite an info letter for parents in simpler language.
Role-play a difficult conversation with a participant before you have it.', 'assistants', 'freemium', array['planning', 'writing']::text[], null, now() - interval '30 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('62d9ad3c-8c0c-54a8-97d8-7af5cb079192', 'Claude', 'https://claude.ai', 'AI assistant that is strong with long documents, careful writing and small interactive tools.', 'Upload a long programme guide or call text and ask what it means for your project idea.
Turn workshop notes into a clear report structure.
Create a simple interactive quiz or checklist page to share with a group.', 'assistants', 'freemium', array['documents', 'writing']::text[], null, now() - interval '31 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('56de696c-01c5-561b-bb50-516dc0d5cb6a', 'Gemini', 'https://gemini.google.com', 'Google''s AI assistant, connected to Google Workspace tools like Docs, Gmail and Drive.', 'Summarise long email threads with partners before a project meeting.
Brainstorm activity ideas directly inside a shared Google Doc.
Ask for a first translation of a short text, then have a native speaker check it.', 'assistants', 'freemium', array['google', 'planning']::text[], null, now() - interval '32 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('4fc3b69d-b2ca-50d6-aa8b-a0d79cc28aac', 'Microsoft Copilot', 'https://copilot.microsoft.com', 'Microsoft''s AI assistant, also built into Word, PowerPoint, Excel and Teams in many organisations.', 'Draft a first slide deck for a training from your outline.
Clean up and summarise a participant registration spreadsheet without sharing it outside your organisation''s account.
Prepare meeting minutes from your notes.', 'assistants', 'freemium', array['office', 'planning']::text[], null, now() - interval '33 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('08fc9f26-d6fd-533f-b673-3571b89e3335', 'Perplexity', 'https://www.perplexity.ai', 'AI search engine that answers questions with links to the sources it used.', 'Collect background information for a workshop topic and check every source it links.
Find recent examples and articles to start a discussion.
Show young people how to compare an AI answer with its sources.', 'research', 'freemium', array['search', 'sources']::text[], null, now() - interval '34 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('dd90788a-332d-57aa-b578-e57d769acf78', 'NotebookLM', 'https://notebooklm.google.com', 'Upload your own sources and ask questions that are answered only from them, with citations.', 'Load a programme guide, your project application and partner documents, then ask questions about them.
Generate a study guide or FAQ for participants from your training materials.
Create an audio overview of a long report for people who prefer listening.', 'research', 'freemium', array['documents', 'sources']::text[], null, now() - interval '35 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('626ed1b5-e274-5e14-9401-4f22eda7c1e8', 'Elicit', 'https://elicit.com', 'Research assistant that finds academic papers and summarises their findings.', 'Find research on youth participation or digital youth work for a project rationale.
Compare what several studies say about a method before you use it.', 'research', 'freemium', array['research', 'evidence']::text[], null, now() - interval '36 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('9505bc94-6897-5198-bc3b-9f82764f4a2d', 'DeepL', 'https://www.deepl.com', 'High-quality machine translation for texts and whole documents in many languages.', 'Translate infopacks and schedules for multilingual exchanges.
Help participants read materials in their own language.
Always ask a speaker of the language to check important texts.', 'writing', 'freemium', array['translation', 'multilingual']::text[], null, now() - interval '37 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('f8a141af-24d8-5ef5-a634-f3b8921021da', 'Google Translate', 'https://translate.google.com', 'Free translation for text, documents, websites, camera images and spoken conversations.', 'Use conversation mode on a phone when participants do not share a language.
Point the camera at a sign or menu during a mobility.
Get a rough idea of a partner''s message before you reply.', 'writing', 'free', array['translation', 'mobile']::text[], null, now() - interval '38 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('1be88d49-101e-5d3b-8726-8a4fc0f3c821', 'Goblin Tools', 'https://goblin.tools', 'Small, simple tools that break tasks into steps, change the tone of a text and estimate time, designed with neurodivergent people in mind.', 'Break a big task like "prepare the exchange" into small steps with a young person.
Check how a message might sound to the reader before sending it.
Turn messy notes into a clear to-do list.', 'accessibility', 'free', array['neurodiversity', 'planning']::text[], null, now() - interval '39 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('e7edf79b-eba7-53c5-9af0-5a020cf3ddcf', 'Be My Eyes', 'https://www.bemyeyes.com', 'App for blind and low-vision people with AI image descriptions and volunteer video calls.', 'Support visually impaired participants in reading printed materials or signs.
Use it as an example when talking with young people about AI that removes barriers.', 'accessibility', 'free', array['visual impairment', 'mobile']::text[], null, now() - interval '40 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('a07a8c0f-fd8a-5025-a768-1e623c80690c', 'ElevenLabs', 'https://elevenlabs.io', 'Realistic AI voices for text-to-speech, dubbing and audio content in many languages.', 'Create audio versions of texts for participants who find reading hard.
Produce a short podcast intro or audio guide for your project.
Only clone a voice with that person''s clear written consent.', 'video-audio', 'freemium', array['text-to-speech', 'podcast']::text[], null, now() - interval '41 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('8510d4c1-f8fd-5c48-98e7-a173d6b82951', 'Canva', 'https://www.canva.com', 'Design tool for posters, social media posts and presentations, with built-in AI features for text and images.', 'Make promotion visuals for your activity with young people.
Resize one design for Instagram, a poster and a certificate.
Eligible non-profit organisations can apply for Canva''s non-profit programme.', 'images', 'freemium', array['design', 'visibility']::text[], null, now() - interval '42 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('5013b1bb-b17a-5e9f-9db5-e325c83ed81f', 'Adobe Firefly', 'https://firefly.adobe.com', 'Adobe''s image generator for creating and editing pictures from text descriptions.', 'Create illustrations for a workshop or a story-telling activity.
Compare generated and real photos in a media-literacy session.
Label AI-generated images clearly when you publish them.', 'images', 'freemium', array['images', 'creativity']::text[], null, now() - interval '43 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('1f36b5da-d0d5-5229-be50-fd45f4cd5f1f', 'Gamma', 'https://gamma.app', 'Creates presentations, documents and simple web pages from an outline or a prompt.', 'Turn a session outline into a first slide deck in minutes, then edit it.
Create a one-page project summary to share with partners.', 'presentations', 'freemium', array['slides', 'visibility']::text[], null, now() - interval '44 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('a34d4579-b590-5edb-b0a0-a24a635bf50a', 'Napkin AI', 'https://www.napkin.ai', 'Turns written text into diagrams, flowcharts and visuals you can edit.', 'Visualise your project''s timeline or the steps of a method.
Make a training handout easier to scan with a diagram.', 'presentations', 'freemium', array['diagrams', 'handouts']::text[], null, now() - interval '45 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('bb2d8a0b-355e-56c5-af0c-942ae11c027a', 'Suno', 'https://suno.com', 'Creates songs with lyrics and vocals from a short description.', 'Write a group song about the exchange with participants'' own lyrics.
Start a conversation about creativity, authorship and copyright in the age of AI.', 'video-audio', 'freemium', array['music', 'creativity']::text[], null, now() - interval '46 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('09823364-f93e-5d88-8452-094ef43b90d4', 'CapCut', 'https://www.capcut.com', 'Video editor for phone and desktop with automatic captions and many AI editing features.', 'Let participants edit short videos about their activity on their phones.
Add automatic captions so videos are accessible, and check them for errors.', 'video-audio', 'freemium', array['video', 'captions']::text[], null, now() - interval '47 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('04257cb4-f36e-52da-89de-eb3b9f9739f8', 'Descript', 'https://www.descript.com', 'Edit audio and video by editing the written transcript; good for podcasts and interviews.', 'Produce a youth podcast where young people edit their own episodes.
Remove filler words and create a transcript for accessibility.', 'video-audio', 'freemium', array['podcast', 'transcripts']::text[], null, now() - interval '48 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('f658f594-c79e-54b9-abf5-9a1b3f46cb4a', 'Otter.ai', 'https://otter.ai', 'Records meetings and creates live transcripts, summaries and action items.', 'Get a transcript of an online partner meeting.
Always tell everyone that the meeting is being recorded and transcribed, and ask for consent.', 'productivity', 'freemium', array['meetings', 'notes']::text[], null, now() - interval '49 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('305fb90e-af25-5a7e-b242-b860ca4ddefa', 'Miro', 'https://miro.com', 'Online whiteboard for workshops, with AI that can cluster and summarise sticky notes.', 'Run an online brainstorming session with partners in different countries.
Cluster participants'' ideas after a world café and summarise the themes.', 'productivity', 'freemium', array['online workshops', 'collaboration']::text[], null, now() - interval '50 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('f66e055f-866e-52e1-b5ca-10c0ee911566', 'Padlet', 'https://padlet.com', 'Shared boards where groups post text, photos, links and videos, with AI helpers to set up boards.', 'Collect daily reflections during an exchange on one shared wall.
Create a resource board for participants before they travel.', 'productivity', 'freemium', array['collaboration', 'reflection']::text[], null, now() - interval '51 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('c87dbb5d-89f2-5762-9d40-2e7c45f99b41', 'Mentimeter', 'https://www.mentimeter.com', 'Interactive presentations with live polls, word clouds and quizzes, plus an AI builder.', 'Check the energy and expectations of a group at the start of a training.
Run anonymous polls on sensitive topics so everyone can answer honestly.', 'learning', 'freemium', array['polls', 'participation']::text[], null, now() - interval '52 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('8e47d334-e385-5775-a8a7-12dbd92138af', 'Kahoot!', 'https://kahoot.com', 'Game-based quizzes played on phones, with AI that helps create questions.', 'Make a fun quiz about the host country or the project topic.
Recap the day with a short quiz before the evening programme.', 'learning', 'freemium', array['quiz', 'energiser']::text[], null, now() - interval '53 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('62ef51c8-591b-59a0-aa41-d1aa685c3112', 'MagicSchool', 'https://www.magicschool.ai', 'A set of AI tools for educators: lesson plans, rubrics, texts at different levels and more.', 'Adapt a text to several reading levels for a mixed group.
Create a rubric for a youth project presentation.
Made for school teachers, so adapt outputs to non-formal learning.', 'learning', 'freemium', array['education', 'differentiation']::text[], null, now() - interval '54 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('d98da73b-266d-5ad4-92a8-9cad6490c5c4', 'Lovable', 'https://lovable.dev', 'Build web apps and websites by describing them in a chat, without writing code yourself.', 'Prototype an app idea with young people in a single workshop.
Build a simple website for a youth initiative and keep improving it by chatting.', 'app-builders', 'freemium', array['no-code', 'prototyping']::text[], null, now() - interval '55 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('fd30acd7-e59d-5957-81c3-5eabdd333bc7', 'Base44', 'https://base44.com', 'Creates working apps with a database and user accounts from a written description.', 'Build a sign-up or volunteer-matching tool for a local youth project.
Turn a paper process, like borrowing equipment, into a small app.', 'app-builders', 'freemium', array['no-code', 'apps']::text[], null, now() - interval '56 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('e0f857ab-1726-5db6-8921-0e074e16948b', 'Emergent', 'https://emergent.sh', 'An AI platform where agents plan, build and deploy full-stack apps from your description.', 'Go from a youth council''s idea to a working prototype.
Learn the steps of product development: brief, build, test, improve.', 'app-builders', 'freemium', array['no-code', 'agents']::text[], null, now() - interval '57 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('bd7af588-b25b-570f-aa6e-d0fc79d36c44', 'Claude Code', 'https://claude.com/claude-code', 'AI coding agent that writes, runs and fixes real code from instructions. AgorAI itself was built with it.', 'Build and maintain a real website or tool with a volunteer who is comfortable with a terminal.
Ask it to explain existing code so a new volunteer can take over a project.', 'app-builders', 'paid', array['coding', 'agents']::text[], null, now() - interval '58 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('b32cb63b-9a3b-5625-ae0f-3b753c5c0d09', 'Grammarly', 'https://www.grammarly.com', 'Checks grammar, spelling, clarity and tone, and can rewrite text with generative AI.', 'Polish an application or report you wrote in your second language.
Change the tone of an email to partners, from casual to formal.
Do not paste participants'' personal data into it.', 'writing', 'freemium', array['grammar', 'tone']::text[], null, now() - interval '59 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('b3cbf53a-203e-5111-9df4-805dd9efde6d', 'QuillBot', 'https://quillbot.com', 'Paraphrases and improves sentences, with grammar checking and summaries.', 'Rephrase a complicated paragraph in simpler words for a handout.
Show young people how paraphrasing tools work and talk about honesty in schoolwork.', 'writing', 'freemium', array['paraphrasing', 'simplify']::text[], null, now() - interval '60 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('727fce96-ab8f-5c0d-87ed-6a22a1390289', 'Midjourney', 'https://www.midjourney.com', 'Image generator known for rich, detailed and visually polished results.', 'Create illustrations for a campaign or a storytelling activity.
Check the age limits and terms before using it with young people, and label AI images when you publish them.', 'images', 'paid', array['images', 'campaigns']::text[], null, now() - interval '61 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('f47bd4eb-32ac-5441-ad84-04037ba811d4', 'Dovetail', 'https://dovetail.com', 'Tags and groups common themes from interview transcripts and open-ended survey answers.', 'Find the main needs in answers from a youth consultation or focus group.
Remove names and identifying details before you upload anything.', 'research', 'freemium', array['surveys', 'analysis']::text[], null, now() - interval '62 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('b1424dc3-3a08-5cc8-8048-075c06e9eecf', 'Fireflies.ai', 'https://fireflies.ai', 'Joins online meetings to record, transcribe and summarise them, with action items.', 'Keep notes and action points from online partner meetings.
Always tell everyone the meeting is recorded and ask for their agreement.', 'productivity', 'freemium', array['meetings', 'notes']::text[], null, now() - interval '63 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('1621258c-a423-5127-b5bf-978b14cb84f0', 'Notion AI', 'https://www.notion.com', 'A workspace for notes, wikis and project plans, with AI to write, summarise and search your team''s knowledge.', 'Build a shared team space for prompts, tools and lessons learned, as the guide suggests.
Summarise long project documents for a new team member.', 'productivity', 'freemium', array['knowledge base', 'teamwork']::text[], null, now() - interval '64 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('20fa5afd-7241-512a-8fb9-1846254ded7f', 'Make', 'https://www.make.com', 'Connects apps and automates workflows visually, for example from a sign-up form to a spreadsheet and an email.', 'Send a confirmation email automatically when someone registers for your activity.
Collect feedback form answers in one sheet.
Check where participants'' data is stored before connecting services.', 'automation', 'freemium', array['workflows', 'no-code']::text[], null, now() - interval '65 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('94b8f014-2eff-5675-a591-f4c52cc0157a', 'Zapier', 'https://zapier.com', 'Automates repetitive tasks between thousands of web services.', 'Post new events from your calendar to your team chat.
Save email attachments from partners to a shared folder automatically.', 'automation', 'freemium', array['workflows', 'no-code']::text[], null, now() - interval '66 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('424e16ed-c843-589e-96c6-aafa667ff2af', 'n8n', 'https://n8n.io', 'Open-source workflow automation for more advanced flows, including AI steps. Can be self-hosted.', 'Build an automated flow that sorts and summarises incoming applications, with a human making every decision.
Self-host it if your organisation needs to keep data in its own systems.', 'automation', 'freemium', array['workflows', 'open source']::text[], null, now() - interval '67 days') on conflict (id) do nothing;
insert into public.tools (id, name, url, summary, use_cases, category, pricing, tags, author_id, created_at) values ('fd07591a-4573-5c1b-9799-ff5cfc620793', 'Runway', 'https://runwayml.com', 'AI tools to generate and edit video.', 'Experiment with short creative videos in a media workshop.
Use it to discuss how realistic AI video has become and how to verify what we see.', 'video-audio', 'freemium', array['video', 'media literacy']::text[], null, now() - interval '68 days') on conflict (id) do nothing;

insert into public.threads (id, title, body, category, pinned, author_id, created_at, last_activity_at) values ('996e8306-4930-5b61-ab38-f22f192917a8', 'Welcome to AgorAI: introduce yourself here', 'This is the meeting point of the square. Reply with a short introduction so others can find you:

1. Your name and the country you work in
2. What kind of youth work you do (youth centre, exchanges, trainings, street work, online...)
3. One thing you would like to learn about AI, and one thing you could share

It is fine to write in simple English. Nobody here is judging your grammar.', 'introduction', true, null, now() - interval '2 days', now() - interval '2 days') on conflict (id) do nothing;
insert into public.threads (id, title, body, category, pinned, author_id, created_at, last_activity_at) values ('3b4a86b3-2581-560d-b66f-08a35d90b0b4', 'Which AI tool saved you the most time this month?', 'Tell us the tool, the task and how you checked the result. Short answers are welcome. If the tool is not yet in the AI tools section, add it there too so others can find it.', 'question', false, null, now() - interval '3 days', now() - interval '3 days') on conflict (id) do nothing;
insert into public.threads (id, title, body, category, pinned, author_id, created_at, last_activity_at) values ('cec1ee1d-5f5b-5462-a947-45d4614c800e', 'How do you tell participants when you use AI?', 'Some youth workers add a line to the infopack, some say it at the start of the activity, some label every AI image. What works for you, and how do young people react? Share your wording if you have a good one.', 'good-practice', false, null, now() - interval '4 days', now() - interval '4 days') on conflict (id) do nothing;
insert into public.threads (id, title, body, category, pinned, author_id, created_at, last_activity_at) values ('47981db6-5adf-5186-ad0e-2c971f3ea82f', 'What should AgorAI add next?', 'The platform grows with its users. Ideas so far: an events calendar, versions in more languages, a mentoring corner for new youth workers, monthly online meet-ups. Add your idea or vote for one by replying.', 'idea', false, null, now() - interval '5 days', now() - interval '5 days') on conflict (id) do nothing;
insert into public.threads (id, title, body, category, pinned, author_id, created_at, last_activity_at) values ('4bdf17ea-9dd0-5b5d-a6df-543e1fa682ca', 'Post trainings, exchanges and calls for partners here', 'Looking for partners for a project, or have free places in a training? Start a new thread in the Opportunities category with: what it is, where and when, who can apply, the deadline and a link.', 'opportunity', false, null, now() - interval '6 days', now() - interval '6 days') on conflict (id) do nothing;

insert into public.resources (id, title, description, kind, language, topics, bundled_path, file_name, file_size, file_type, author_id, created_at) values ('4d59123c-cd1f-5566-aada-94b6d9f7e109', 'AI Guide for Youth Organizations (project guide)', 'The project guide in full, as designed by our team: why AI matters in youth work, ethical and responsible use, AI tools, practical instructions for prompting and checking outputs, case studies and good practices, how to tell AI from reality, AI implementation plans for NGOs, and methods to engage young people through AI. 54 pages. You can also read it chapter by chapter in the Guide section.', 'guide', 'en', array['AI literacy', 'Digital youth work', 'Ethics', 'Erasmus+']::text[], 'materials/ai-guide-for-youth-organizations.pdf', 'AI-Guide-for-Youth-Organizations.pdf', 6476536, 'application/pdf', null, now() - interval '3 days') on conflict (id) do nothing;
insert into public.resources (id, title, description, kind, language, topics, bundled_path, file_name, file_size, file_type, author_id, created_at) values ('6890806d-4d57-5792-b37e-abf88d15c8dd', 'Prompt cards for youth workers', '24 ready-to-use prompts in four groups: planning activities, working with participants, communication and visibility, reflection and recognition. Print them, cut them out and use them in team meetings or trainings.', 'toolkit', 'en', array['AI literacy', 'Non-formal education']::text[], 'materials/prompt-cards.pdf', 'prompt-cards.pdf', 377354, 'application/pdf', null, now() - interval '4 days') on conflict (id) do nothing;
insert into public.resources (id, title, description, kind, language, topics, bundled_path, file_name, file_size, file_type, author_id, created_at) values ('2807a24b-d47e-5826-a33e-487e1b560338', 'Real or fake? A workshop on AI-generated media', 'A 90-minute session plan for young people aged 14 to 19 about AI-generated images, voices and deepfakes, with a timed agenda, debrief questions, adaptations and safeguarding notes.', 'activity', 'en', array['Media literacy', 'Online safety', 'AI literacy']::text[], 'materials/workshop-real-or-fake.pdf', 'workshop-real-or-fake.pdf', 244607, 'application/pdf', null, now() - interval '5 days') on conflict (id) do nothing;
insert into public.resources (id, title, description, kind, language, topics, bundled_path, file_name, file_size, file_type, author_id, created_at) values ('c7996062-d1fa-5122-949a-8f6c598aa9e4', 'Build a mini app with AI in 3 hours', 'Workshop plan for young people or youth workers with no coding experience. Groups write an app brief, build a prototype with an AI app builder and present it, with an ethics and data checklist.', 'activity', 'en', array['Digital youth work', 'Participation', 'Entrepreneurship']::text[], 'materials/workshop-build-an-app.pdf', 'workshop-build-an-app.pdf', 228911, 'application/pdf', null, now() - interval '6 days') on conflict (id) do nothing;
insert into public.resources (id, title, description, kind, language, topics, bundled_path, file_name, file_size, file_type, author_id, created_at) values ('c5290a7e-a704-504c-828b-5f9229ba8c6e', 'AI use policy template for youth organisations', 'An editable Word template to write your organisation''s rules for using AI: principles, allowed and not allowed uses, data protection, working with minors, transparency and training. A starting point, not legal advice.', 'template', 'en', array['Ethics', 'Online safety']::text[], 'materials/ai-policy-template.docx', 'ai-policy-template.docx', 7898, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', null, now() - interval '7 days') on conflict (id) do nothing;
insert into public.resources (id, title, description, kind, language, topics, bundled_path, file_name, file_size, file_type, author_id, created_at) values ('2c6eee46-d265-5504-aac2-c9460108cced', 'Checklist: safe and ethical AI in youth activities', 'A one-page checklist for before, during and after an activity that uses AI, plus questions for your organisation.', 'worksheet', 'en', array['Ethics', 'Online safety', 'Inclusion']::text[], 'materials/safe-ai-checklist.pdf', 'safe-ai-checklist.pdf', 93177, 'application/pdf', null, now() - interval '8 days') on conflict (id) do nothing;


-- =====================================================================
-- After you create your own account on the website, make yourself admin
-- (admins and moderators can delete any content and see reports).
-- Replace the email, remove the two dashes at the start, and run:
-- update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.org');
-- =====================================================================
