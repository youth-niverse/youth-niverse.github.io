// Live backend: Supabase (Postgres + Auth + Storage).
// Security lives in supabase/schema.sql (row-level security); this file only calls the API.
import { createClient } from '@supabase/supabase-js';
import { config, isLive } from '../config';
import { bundledUrl, cleanSearch, ApiError, safeFileName, siteRootUrl } from './shared';

// Only created when the site is configured; demo mode never touches Supabase.
const sb = isLive
  ? createClient(config.supabaseUrl, config.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
  })
  : null;

// '!author_id' tells Supabase which link to profiles to use (likes and votes also link to profiles).
const AUTHOR = 'author:profiles!author_id(id, display_name, country, organisation)';

function must({ data, error, count }) {
  if (error) throw toApiError(error);
  return count !== undefined && data === null ? count : data;
}

function toApiError(error) {
  const msg = error?.message || 'Something went wrong.';
  if (/Invalid login credentials/i.test(msg)) return new ApiError('That email and password do not match an account.');
  if (/Email not confirmed/i.test(msg)) return new ApiError('Confirm your email first: open the link we sent you, then sign in.');
  if (/User already registered/i.test(msg)) return new ApiError('An account with this email already exists. Sign in instead.');
  if (/rate limit/i.test(msg)) return new ApiError('Too many attempts in a short time. Wait a few minutes and try again.');
  if (/row-level security|permission denied/i.test(msg)) return new ApiError('You do not have permission to do that.');
  if (/mime type|invalid_mime/i.test(msg)) return new ApiError('This file type is not allowed.');
  if (/exceeded the maximum allowed size|Payload too large/i.test(msg)) return new ApiError('This file is too large.');
  if (/Failed to fetch|NetworkError/i.test(msg)) return new ApiError('Could not reach the server. Check your internet connection and try again.');
  return new ApiError(msg);
}

let cachedUser = null;

async function loadProfile(id) {
  const { data } = await sb.from('profiles').select('*').eq('id', id).maybeSingle();
  return data;
}

async function buildUser(session) {
  if (!session?.user) return null;
  const profile = await loadProfile(session.user.id);
  return { id: session.user.id, email: session.user.email, profile };
}

async function requireUser() {
  const { data } = await sb.auth.getSession();
  if (!data.session) throw new ApiError('Sign in to do this.', 'auth');
  return data.session.user;
}

async function currentUserId() {
  const { data } = await sb.auth.getSession();
  return data.session?.user?.id || null;
}

const publicUrl = (bucket, path, download) =>
  sb.storage.from(bucket).getPublicUrl(path, download ? { download } : undefined).data.publicUrl;

function mapResource(r) {
  let url = r.external_url || null;
  let downloadUrl = url;
  if (r.file_path) {
    url = publicUrl('resources', r.file_path);
    downloadUrl = publicUrl('resources', r.file_path, r.file_name || true);
  } else if (r.bundled_path) {
    url = downloadUrl = bundledUrl(r.bundled_path);
  }
  return { ...r, url, downloadUrl, isFile: Boolean(r.file_path || r.bundled_path) };
}

const mapPhoto = (p) => ({ ...p, url: p.file_path ? publicUrl('gallery', p.file_path) : bundledUrl(p.bundled_path) });

const countOf = (rel) => (Array.isArray(rel) ? rel[0]?.count ?? 0 : 0);

export const api = {
  mode: 'live',

  auth: {
    async getUser() {
      const { data } = await sb.auth.getSession();
      cachedUser = await buildUser(data.session);
      return cachedUser;
    },
    onChange(cb) {
      const { data } = sb.auth.onAuthStateChange((event, session) => {
        // Defer: calling Supabase inside this callback can deadlock the client.
        setTimeout(async () => {
          cachedUser = await buildUser(session);
          cb(cachedUser, event);
        }, 0);
      });
      return () => data.subscription.unsubscribe();
    },
    async signUp({ email, password, display_name, country, organisation }) {
      const res = await sb.auth.signUp({
        email, password,
        options: { data: { display_name, country, organisation }, emailRedirectTo: siteRootUrl() },
      });
      if (res.error) throw toApiError(res.error);
      if (res.data.user && Array.isArray(res.data.user.identities) && res.data.user.identities.length === 0) {
        throw new ApiError('An account with this email already exists. Sign in instead.');
      }
      return { needsConfirmation: !res.data.session };
    },
    async signIn({ email, password }) {
      must(await sb.auth.signInWithPassword({ email, password }));
    },
    async signOut() {
      await sb.auth.signOut();
    },
    async resetPassword(email) {
      must(await sb.auth.resetPasswordForEmail(email, { redirectTo: `${siteRootUrl()}?recovery=1` }));
    },
    async updatePassword(password) {
      must(await sb.auth.updateUser({ password }));
    },
  },

  profiles: {
    async update(patch) {
      const user = await requireUser();
      const { display_name, country, organisation, bio } = patch;
      return must(await sb.from('profiles').update({ display_name, country, organisation, bio }).eq('id', user.id).select().single());
    },
    async get(id) {
      return must(await sb.from('profiles').select('id, display_name, country, organisation, bio, role, created_at').eq('id', id).maybeSingle());
    },
    async contributions(id) {
      const [resources, tools, threads, photos] = await Promise.all([
        sb.from('resources').select('id, title, created_at').eq('author_id', id).order('created_at', { ascending: false }).limit(50),
        sb.from('tools').select('id, name, created_at').eq('author_id', id).order('created_at', { ascending: false }).limit(50),
        sb.from('threads').select('id, title, created_at').eq('author_id', id).order('created_at', { ascending: false }).limit(50),
        sb.from('photos').select('id', { count: 'exact', head: true }).eq('author_id', id),
      ]);
      return { resources: resources.data || [], tools: tools.data || [], threads: threads.data || [], photos: photos.count || 0 };
    },
  },

  async stats() {
    const head = (t) => sb.from(t).select('id', { count: 'exact', head: true });
    const [resources, tools, threads, members, photos] = await Promise.all(
      ['resources', 'tools', 'threads', 'profiles', 'photos'].map(head));
    return {
      resources: resources.count || 0, tools: tools.count || 0, threads: threads.count || 0,
      members: members.count || 0, photos: photos.count || 0,
    };
  },

  resources: {
    async list({ q, kind, language, topic, sort = 'new', limit = 60 } = {}) {
      let query = sb.from('resources').select(`*, ${AUTHOR}`).limit(limit);
      if (kind) query = query.eq('kind', kind);
      if (language) query = query.eq('language', language);
      if (topic) query = query.contains('topics', [topic]);
      const s = cleanSearch(q);
      if (s) query = query.or(`title.ilike.%${s}%,description.ilike.%${s}%`);
      query = sort === 'popular'
        ? query.order('downloads', { ascending: false }).order('created_at', { ascending: false })
        : query.order('created_at', { ascending: false });
      return must(await query).map(mapResource);
    },
    async get(id) {
      const row = must(await sb.from('resources').select(`*, ${AUTHOR}`).eq('id', id).maybeSingle());
      return row ? mapResource(row) : null;
    },
    async topics() {
      const rows = must(await sb.from('resources').select('topics').limit(500));
      return [...new Set(rows.flatMap((r) => r.topics || []))].sort((a, b) => a.localeCompare(b));
    },
    async create({ title, description, kind, language, topics, external_url, file }) {
      const user = await requireUser();
      let fileFields = {};
      if (file) {
        const path = `${user.id}/${crypto.randomUUID()}-${safeFileName(file.name)}`;
        must(await sb.storage.from('resources').upload(path, file, { contentType: file.type, upsert: false }));
        fileFields = { file_path: path, file_name: file.name, file_size: file.size, file_type: file.type };
      }
      const res = await sb.from('resources')
        .insert({ title, description, kind, language, topics, external_url: file ? null : external_url, author_id: user.id, ...fileFields })
        .select(`*, ${AUTHOR}`).single();
      if (res.error && fileFields.file_path) await sb.storage.from('resources').remove([fileFields.file_path]);
      return mapResource(must(res));
    },
    async update(id, { title, description, kind, language, topics }) {
      await requireUser();
      return mapResource(must(await sb.from('resources').update({ title, description, kind, language, topics }).eq('id', id).select(`*, ${AUTHOR}`).single()));
    },
    async remove(resource) {
      await requireUser();
      must(await sb.from('resources').delete().eq('id', resource.id));
      if (resource.file_path) await sb.storage.from('resources').remove([resource.file_path]);
    },
    async countDownload(id) {
      await sb.rpc('count_download', { rid: id });
    },
  },

  tools: {
    async list() {
      const rows = must(await sb.from('tools').select(`*, ${AUTHOR}, tool_votes(count)`).order('created_at', { ascending: false }).limit(500));
      const uid = await currentUserId();
      let mine = new Set();
      if (uid) {
        const votes = must(await sb.from('tool_votes').select('tool_id').eq('user_id', uid));
        mine = new Set(votes.map((v) => v.tool_id));
      }
      return rows.map(({ tool_votes, ...t }) => ({ ...t, votes: countOf(tool_votes), voted: mine.has(t.id) }));
    },
    async get(id) {
      const row = must(await sb.from('tools').select(`*, ${AUTHOR}, tool_votes(count)`).eq('id', id).maybeSingle());
      if (!row) return null;
      const uid = await currentUserId();
      let voted = false;
      if (uid) voted = Boolean(must(await sb.from('tool_votes').select('tool_id').eq('tool_id', id).eq('user_id', uid).maybeSingle()));
      const { tool_votes, ...t } = row;
      return { ...t, votes: countOf(tool_votes), voted };
    },
    async create({ name, url, summary, use_cases, category, pricing, tags }) {
      const user = await requireUser();
      return must(await sb.from('tools').insert({ name, url, summary, use_cases, category, pricing, tags, author_id: user.id }).select(`*, ${AUTHOR}`).single());
    },
    async toggleVote(id, voted) {
      const user = await requireUser();
      if (voted) must(await sb.from('tool_votes').delete().eq('tool_id', id).eq('user_id', user.id));
      else must(await sb.from('tool_votes').insert({ tool_id: id, user_id: user.id }));
    },
    async remove(id) {
      await requireUser();
      must(await sb.from('tools').delete().eq('id', id));
    },
  },

  threads: {
    async list({ q, category, limit = 100 } = {}) {
      let query = sb.from('threads').select(`*, ${AUTHOR}, replies(count), thread_likes(count)`)
        .order('pinned', { ascending: false }).order('last_activity_at', { ascending: false }).limit(limit);
      if (category) query = query.eq('category', category);
      const s = cleanSearch(q);
      if (s) query = query.or(`title.ilike.%${s}%,body.ilike.%${s}%`);
      const rows = must(await query);
      return rows.map(({ replies, thread_likes, ...t }) => ({ ...t, reply_count: countOf(replies), like_count: countOf(thread_likes) }));
    },
    async get(id) {
      const row = must(await sb.from('threads').select(`*, ${AUTHOR}, thread_likes(count)`).eq('id', id).maybeSingle());
      if (!row) return null;
      const replies = must(await sb.from('replies').select(`*, ${AUTHOR}`).eq('thread_id', id).order('created_at', { ascending: true }));
      const uid = await currentUserId();
      let liked = false;
      if (uid) liked = Boolean(must(await sb.from('thread_likes').select('thread_id').eq('thread_id', id).eq('user_id', uid).maybeSingle()));
      const { thread_likes, ...t } = row;
      return { ...t, like_count: countOf(thread_likes), liked, replies };
    },
    async create({ title, body, category }) {
      const user = await requireUser();
      return must(await sb.from('threads').insert({ title, body, category, author_id: user.id }).select().single());
    },
    async update(id, { title, body, category }) {
      await requireUser();
      return must(await sb.from('threads').update({ title, body, category }).eq('id', id).select().single());
    },
    async reply(threadId, body) {
      const user = await requireUser();
      return must(await sb.from('replies').insert({ thread_id: threadId, body, author_id: user.id }).select(`*, ${AUTHOR}`).single());
    },
    async toggleLike(id, liked) {
      const user = await requireUser();
      if (liked) must(await sb.from('thread_likes').delete().eq('thread_id', id).eq('user_id', user.id));
      else must(await sb.from('thread_likes').insert({ thread_id: id, user_id: user.id }));
    },
    async remove(id) {
      await requireUser();
      must(await sb.from('threads').delete().eq('id', id));
    },
    async removeReply(id) {
      await requireUser();
      must(await sb.from('replies').delete().eq('id', id));
    },
  },

  photos: {
    async list() {
      const rows = must(await sb.from('photos').select(`*, ${AUTHOR}`).order('created_at', { ascending: false }).limit(500));
      return rows.map(mapPhoto);
    },
    async upload({ blob, album, caption, width, height, name }) {
      const user = await requireUser();
      const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : blob.type === 'image/gif' ? 'gif' : 'jpg';
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      must(await sb.storage.from('gallery').upload(path, blob, { contentType: blob.type || 'image/jpeg', upsert: false }));
      const res = await sb.from('photos').insert({ album, caption, file_path: path, width, height, author_id: user.id, original_name: name?.slice(0, 200) || null })
        .select(`*, ${AUTHOR}`).single();
      if (res.error) await sb.storage.from('gallery').remove([path]);
      return mapPhoto(must(res));
    },
    async update(id, { album, caption }) {
      await requireUser();
      return must(await sb.from('photos').update({ album, caption }).eq('id', id).select().single());
    },
    async remove(photo) {
      await requireUser();
      must(await sb.from('photos').delete().eq('id', photo.id));
      if (photo.file_path) await sb.storage.from('gallery').remove([photo.file_path]);
    },
  },

  reports: {
    async create({ target_type, target_id, reason }) {
      const user = await requireUser();
      must(await sb.from('reports').insert({ target_type, target_id, reason, reporter_id: user.id }));
    },
    async list() {
      return must(await sb.from('reports').select('*, reporter:profiles!reporter_id(id, display_name)').order('created_at', { ascending: false }).limit(200));
    },
    async resolve(id) {
      must(await sb.from('reports').update({ status: 'resolved' }).eq('id', id));
    },
  },
};
