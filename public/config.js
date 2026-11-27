// Youth-niverse runtime configuration.
// Fill in the two Supabase values to switch from demo mode (data stays in each
// visitor's browser) to the shared, live database. Both values are public by
// design: Supabase protects the data with the row-level security rules in
// supabase/schema.sql. Never put the service_role / secret key here.
window.APP_CONFIG = {
  siteName: 'Youth-niverse',
  tagline: 'A shared universe for youth workers and AI',
  logo: 'logos/rico.png',   // logo shown top left on every page (and in the footer)
  // Supabase dashboard > Project Settings > API (or "Connect")
  supabaseUrl: 'https://dvggubikgkukeawkgzyl.supabase.co',
  supabaseKey: 'sb_publishable_aTAxA1QbUELzUyfWh05NSw_pfVS3bsa', // publishable key (public by design)
  contactEmail: '',         // shown in the footer if set
  // Credit in the footer of every page.
  credit: { name: 'Tihomir Junior Lulevik', url: 'https://www.linkedin.com/in/tihomir-lulevik/', label: 'LinkedIn' },
  repoUrl: 'https://github.com/youth-niverse/youth-niverse.github.io', // link to the code, shown on the About page
};
