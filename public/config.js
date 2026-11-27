// AgorAI runtime configuration.
// Fill in the two Supabase values to switch from demo mode (data stays in each
// visitor's browser) to the shared, live database. Both values are public by
// design: Supabase protects the data with the row-level security rules in
// supabase/schema.sql. Never put the service_role / secret key here.
window.APP_CONFIG = {
  siteName: 'AgorAI',
  tagline: 'The open square for youth workers and AI',
  // Supabase dashboard > Project Settings > API (or "Connect")
  supabaseUrl: '',          // e.g. https://abcdefghijkl.supabase.co
  supabaseKey: '',          // the publishable key (sb_publishable_...) or the legacy "anon public" key
  contactEmail: '',         // shown in the footer if set
  repoUrl: 'https://github.com/luleviktihomir49-ops/agorai', // link to the code, shown on the About page
};
