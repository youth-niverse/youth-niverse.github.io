const raw = (typeof window !== 'undefined' && window.APP_CONFIG) || {};

export const config = {
  siteName: raw.siteName || 'AgorAI',
  tagline: raw.tagline || 'The open square for youth workers and AI',
  supabaseUrl: (raw.supabaseUrl || '').trim(),
  supabaseKey: (raw.supabaseKey || raw.supabaseAnonKey || '').trim(),
  contactEmail: (raw.contactEmail || '').trim(),
};

export const isLive = Boolean(config.supabaseUrl && config.supabaseKey);
