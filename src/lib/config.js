const raw = (typeof window !== 'undefined' && window.APP_CONFIG) || {};

export const config = {
  siteName: raw.siteName || 'Youth-niverse',
  tagline: raw.tagline || 'A shared universe for youth workers and AI',
  logo: raw.logo || 'logos/rico.png',
  supabaseUrl: (raw.supabaseUrl || '').trim(),
  supabaseKey: (raw.supabaseKey || raw.supabaseAnonKey || '').trim(),
  contactEmail: (raw.contactEmail || '').trim(),
  credit: raw.credit?.name && /^https:\/\//.test(raw.credit.url || '') ? raw.credit : null,
};

export const isLive = Boolean(config.supabaseUrl && config.supabaseKey);
