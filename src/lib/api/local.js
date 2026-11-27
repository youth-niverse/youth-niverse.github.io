// Demo backend: everything is stored in this browser (localStorage + IndexedDB for files).
// It mirrors the Supabase API so the whole site can be tried before the database is connected.
import { get as idbGet, set as idbSet, del as idbDel } from 'idb-keyval';
import { seedTools, seedThreads, seedResources, seedPhotos } from '../../data/seed';
import manifest from '../../data/materials-manifest.json';
import { ApiError, bundledUrl, matches } from './shared';

const KEY = 'youthniverse-demo-v1';
const SESSION_KEY = 'youthniverse-demo-session';
const listeners = new Set();
const blobUrls = new Map();

const uid = () => crypto.randomUUID();
const nowIso = () => new Date().toISOString();
const daysAgo = (d) => new Date(Date.now() - d * 86400000).toISOString();

function seedDb() {
  return {
    users: [],
    resources: seedResources.map((r, i) => ({
      id: uid(), description: '', topics: [], downloads: 0, author_id: null, external_url: null, file_path: null,
      file_size: manifest[r.bundled_path]?.size ?? null, created_at: daysAgo(3 + i), ...r,
    })),
    tools: seedTools.map((t, i) => ({ id: uid(), author_id: null, tags: [], created_at: daysAgo(10 + i), ...t })),
    tool_votes: [],
    threads: seedThreads.map((t, i) => ({ id: uid(), author_id: null, created_at: daysAgo(2 + i), last_activity_at: daysAgo(2 + i), ...t })),
    replies: [],
    thread_likes: [],
    photos: (seedPhotos || []).map((p, i) => ({ id: uid(), author_id: null, file_path: null, created_at: daysAgo(1 + i / 10), ...p })),
    reports: [],
  };
}

let db = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* fall through to seed */ }
  const fresh = seedDb();
  localStorage.setItem(KEY, JSON.stringify(fresh));
  return fresh;
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    throw new ApiError('This browser has no space left for demo data. Clear site data and try again.');
  }
}

const sessionUserId = () => localStorage.getItem(SESSION_KEY);
const findUser = (id) => db.users.find((u) => u.id === id);

function currentUser() {
  const u = findUser(sessionUserId());
  return u ? { id: u.id, email: u.email, profile: u.profile } : null;
}

function requireUser() {
  const u = currentUser();
  if (!u) throw new ApiError('Sign in to do this.', 'auth');
  return u;
}

function canModify(row) {
  const u = requireUser();
  if (row.author_id === u.id || ['admin', 'moderator'].includes(u.profile.role)) return u;
  throw new ApiError('You do not have permission to do that.');
}

function author(id) {
  const p = findUser(id)?.profile;
  return p ? { id: p.id, display_name: p.display_name, country: p.country, organisation: p.organisation } : null;
}

function emit(event) {
  const user = currentUser();
  listeners.forEach((cb) => cb(user, event));
}

async function hash(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`youthniverse-demo:${text}`));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function fileUrl(key) {
  if (blobUrls.has(key)) return blobUrls.get(key);
  const blob = await idbGet(key);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  blobUrls.set(key, url);
  return url;
}

async function mapResource(r) {
  let url = r.external_url;
  if (r.bundled_path) url = bundledUrl(r.bundled_path);
  if (r.file_path) url = await fileUrl(r.file_path);
  return { ...r, author: author(r.author_id), url, downloadUrl: url, isFile: Boolean(r.file_path || r.bundled_path) };
}

async function mapPhoto(p) {
  const url = p.file_path ? await fileUrl(p.file_path) : bundledUrl(p.bundled_path);
  return { ...p, author: author(p.author_id), url };
}

const byNewest = (a, b) => (b.created_at > a.created_at ? 1 : -1);
const delay = () => new Promise((r) => setTimeout(r, 120));

export const api = {
  mode: 'demo',

  auth: {
    async getUser() {
      return currentUser();
    },
    onChange(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    async signUp({ email, password, display_name, country, organisation }) {
      await delay();
      const normalized = email.trim().toLowerCase();
      if (db.users.some((u) => u.email === normalized)) throw new ApiError('An account with this email already exists. Sign in instead.');
      const id = uid();
      db.users.push({
        id, email: normalized, pw: await hash(password),
        profile: {
          id, display_name: display_name.trim().slice(0, 60), country: country || null, organisation: organisation || null, bio: null,
          role: db.users.length === 0 ? 'admin' : 'member', created_at: nowIso(),
        },
      });
      save();
      localStorage.setItem(SESSION_KEY, id);
      emit('SIGNED_IN');
      return { needsConfirmation: false };
    },
    async signIn({ email, password }) {
      await delay();
      const u = db.users.find((x) => x.email === email.trim().toLowerCase());
      if (!u || u.pw !== (await hash(password))) throw new ApiError('That email and password do not match an account.');
      localStorage.setItem(SESSION_KEY, u.id);
      emit('SIGNED_IN');
    },
    async signOut() {
      localStorage.removeItem(SESSION_KEY);
      emit('SIGNED_OUT');
    },
    async resetPassword() {
      throw new ApiError('Password reset emails work once the live database is connected. In demo mode, create a new account instead.');
    },
    async updatePassword(password) {
      const u = findUser(requireUser().id);
      u.pw = await hash(password);
      save();
    },
  },

  profiles: {
    async update({ display_name, country, organisation, bio }) {
      const u = findUser(requireUser().id);
      Object.assign(u.profile, { display_name, country: country || null, organisation: organisation || null, bio: bio || null });
      save();
      emit('USER_UPDATED');
      return u.profile;
    },
    async get(id) {
      return findUser(id)?.profile || null;
    },
    async contributions(id) {
      const pick = (rows, key) => rows.filter((r) => r.author_id === id).sort(byNewest).map((r) => ({ id: r.id, [key]: r[key], created_at: r.created_at }));
      return {
        resources: pick(db.resources, 'title'), tools: pick(db.tools, 'name'), threads: pick(db.threads, 'title'),
        photos: db.photos.filter((p) => p.author_id === id).length,
      };
    },
  },

  async stats() {
    return {
      resources: db.resources.length, tools: db.tools.length, threads: db.threads.length,
      members: db.users.length, photos: db.photos.length,
    };
  },

  resources: {
    async list({ q, kind, language, topic, sort = 'new', limit = 60 } = {}) {
      await delay();
      let rows = db.resources.filter((r) => (!kind || r.kind === kind) && (!language || r.language === language)
        && (!topic || r.topics.includes(topic)) && (matches(r.title, q) || matches(r.description, q)));
      rows = rows.sort(sort === 'popular' ? (a, b) => b.downloads - a.downloads || byNewest(a, b) : byNewest);
      return Promise.all(rows.slice(0, limit).map(mapResource));
    },
    async get(id) {
      const r = db.resources.find((x) => x.id === id);
      return r ? mapResource(r) : null;
    },
    async topics() {
      return [...new Set(db.resources.flatMap((r) => r.topics))].sort((a, b) => a.localeCompare(b));
    },
    async create({ title, description, kind, language, topics, external_url, file }) {
      const u = requireUser();
      await delay();
      const id = uid();
      const row = {
        id, title, description, kind, language, topics, external_url: file ? null : external_url,
        file_path: null, file_name: null, file_size: null, file_type: null, bundled_path: null,
        downloads: 0, author_id: u.id, created_at: nowIso(),
      };
      if (file) {
        const key = `resource:${id}`;
        await idbSet(key, file);
        Object.assign(row, { file_path: key, file_name: file.name, file_size: file.size, file_type: file.type });
      }
      db.resources.push(row);
      save();
      return mapResource(row);
    },
    async update(id, patch) {
      const r = db.resources.find((x) => x.id === id);
      canModify(r);
      Object.assign(r, patch);
      save();
      return mapResource(r);
    },
    async remove(resource) {
      const r = db.resources.find((x) => x.id === resource.id);
      canModify(r);
      db.resources = db.resources.filter((x) => x.id !== r.id);
      db.reports = db.reports.filter((x) => x.target_id !== r.id);
      if (r.file_path) await idbDel(r.file_path);
      save();
    },
    async countDownload(id) {
      const r = db.resources.find((x) => x.id === id);
      if (r) { r.downloads += 1; save(); }
    },
  },

  tools: {
    async list() {
      await delay();
      const me = sessionUserId();
      return db.tools.sort(byNewest).map((t) => ({
        ...t, author: author(t.author_id),
        votes: db.tool_votes.filter((v) => v.tool_id === t.id).length,
        voted: db.tool_votes.some((v) => v.tool_id === t.id && v.user_id === me),
      }));
    },
    async get(id) {
      const rows = await api.tools.list();
      return rows.find((t) => t.id === id) || null;
    },
    async create(data) {
      const u = requireUser();
      const row = { id: uid(), ...data, author_id: u.id, created_at: nowIso() };
      db.tools.push(row);
      save();
      return { ...row, author: author(u.id), votes: 0, voted: false };
    },
    async toggleVote(id, voted) {
      const u = requireUser();
      db.tool_votes = db.tool_votes.filter((v) => !(v.tool_id === id && v.user_id === u.id));
      if (!voted) db.tool_votes.push({ tool_id: id, user_id: u.id });
      save();
    },
    async remove(id) {
      canModify(db.tools.find((x) => x.id === id));
      db.tools = db.tools.filter((x) => x.id !== id);
      db.tool_votes = db.tool_votes.filter((v) => v.tool_id !== id);
      save();
    },
  },

  threads: {
    async list({ q, category } = {}) {
      await delay();
      return db.threads
        .filter((t) => (!category || t.category === category) && (matches(t.title, q) || matches(t.body, q)))
        .sort((a, b) => (b.pinned - a.pinned) || (b.last_activity_at > a.last_activity_at ? 1 : -1))
        .map((t) => ({
          ...t, author: author(t.author_id),
          reply_count: db.replies.filter((r) => r.thread_id === t.id).length,
          like_count: db.thread_likes.filter((l) => l.thread_id === t.id).length,
        }));
    },
    async get(id) {
      await delay();
      const t = db.threads.find((x) => x.id === id);
      if (!t) return null;
      const me = sessionUserId();
      return {
        ...t, author: author(t.author_id),
        like_count: db.thread_likes.filter((l) => l.thread_id === id).length,
        liked: db.thread_likes.some((l) => l.thread_id === id && l.user_id === me),
        replies: db.replies.filter((r) => r.thread_id === id).sort((a, b) => (a.created_at > b.created_at ? 1 : -1))
          .map((r) => ({ ...r, author: author(r.author_id) })),
      };
    },
    async create({ title, body, category }) {
      const u = requireUser();
      const row = { id: uid(), title, body, category, pinned: false, author_id: u.id, created_at: nowIso(), last_activity_at: nowIso() };
      db.threads.push(row);
      save();
      return row;
    },
    async update(id, patch) {
      const t = db.threads.find((x) => x.id === id);
      canModify(t);
      Object.assign(t, patch);
      save();
      return t;
    },
    async reply(threadId, body) {
      const u = requireUser();
      const row = { id: uid(), thread_id: threadId, body, author_id: u.id, created_at: nowIso() };
      db.replies.push(row);
      const t = db.threads.find((x) => x.id === threadId);
      if (t) t.last_activity_at = row.created_at;
      save();
      return { ...row, author: author(u.id) };
    },
    async toggleLike(id, liked) {
      const u = requireUser();
      db.thread_likes = db.thread_likes.filter((l) => !(l.thread_id === id && l.user_id === u.id));
      if (!liked) db.thread_likes.push({ thread_id: id, user_id: u.id });
      save();
    },
    async remove(id) {
      canModify(db.threads.find((x) => x.id === id));
      db.threads = db.threads.filter((x) => x.id !== id);
      db.replies = db.replies.filter((r) => r.thread_id !== id);
      db.thread_likes = db.thread_likes.filter((l) => l.thread_id !== id);
      save();
    },
    async removeReply(id) {
      canModify(db.replies.find((x) => x.id === id));
      db.replies = db.replies.filter((r) => r.id !== id);
      save();
    },
  },

  photos: {
    async list() {
      await delay();
      return Promise.all([...db.photos].sort(byNewest).map(mapPhoto));
    },
    async upload({ blob, album, caption, width, height, name }) {
      const u = requireUser();
      const id = uid();
      const key = `photo:${id}`;
      await idbSet(key, blob);
      const row = { id, album, caption, width, height, original_name: name || null, file_path: key, bundled_path: null, author_id: u.id, created_at: nowIso() };
      db.photos.push(row);
      save();
      return mapPhoto(row);
    },
    async update(id, { album, caption }) {
      const p = db.photos.find((x) => x.id === id);
      canModify(p);
      Object.assign(p, { album, caption });
      save();
      return p;
    },
    async remove(photo) {
      const p = db.photos.find((x) => x.id === photo.id);
      canModify(p);
      db.photos = db.photos.filter((x) => x.id !== p.id);
      if (p.file_path) await idbDel(p.file_path);
      save();
    },
  },

  reports: {
    async create({ target_type, target_id, reason }) {
      const u = requireUser();
      db.reports.push({ id: uid(), target_type, target_id, reason, reporter_id: u.id, status: 'open', created_at: nowIso() });
      save();
    },
    async list() {
      const u = requireUser();
      if (!['admin', 'moderator'].includes(u.profile.role)) return [];
      return [...db.reports].sort(byNewest).map((r) => ({ ...r, reporter: author(r.reporter_id) }));
    },
    async resolve(id) {
      const r = db.reports.find((x) => x.id === id);
      if (r) { r.status = 'resolved'; save(); }
    },
  },

  resetDemo() {
    localStorage.removeItem(KEY);
    localStorage.removeItem(SESSION_KEY);
    db = load();
    emit('SIGNED_OUT');
  },
};
