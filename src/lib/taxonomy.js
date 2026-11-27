// Shared vocabularies used by the forms, filters and the database checks.
// If you add a value here, add it to the matching CHECK constraint in supabase/schema.sql.

export const RESOURCE_KINDS = [
  { id: 'guide', label: 'Guide or handbook' },
  { id: 'toolkit', label: 'Toolkit' },
  { id: 'activity', label: 'Activity or workshop plan' },
  { id: 'worksheet', label: 'Worksheet or checklist' },
  { id: 'presentation', label: 'Presentation' },
  { id: 'template', label: 'Template' },
  { id: 'video', label: 'Video or audio' },
  { id: 'research', label: 'Research or report' },
  { id: 'other', label: 'Other' },
];

export const TOOL_CATEGORIES = [
  { id: 'assistants', label: 'Chat assistants', hint: 'Ask, draft, brainstorm' },
  { id: 'research', label: 'Research and sources', hint: 'Find and check information' },
  { id: 'writing', label: 'Writing and language', hint: 'Rewrite, simplify, translate' },
  { id: 'images', label: 'Images and design', hint: 'Posters, visuals, social media' },
  { id: 'presentations', label: 'Presentations and visuals', hint: 'Slides and diagrams' },
  { id: 'video-audio', label: 'Video and audio', hint: 'Captions, podcasts, music' },
  { id: 'learning', label: 'Quizzes and learning', hint: 'Interactive sessions' },
  { id: 'accessibility', label: 'Accessibility and inclusion', hint: 'Make it work for everyone' },
  { id: 'productivity', label: 'Collaboration and notes', hint: 'Boards, meetings, planning' },
  { id: 'automation', label: 'Automation', hint: 'Connect apps, skip repetitive work' },
  { id: 'app-builders', label: 'App and website builders', hint: 'Build digital products' },
];

export const PRICING = [
  { id: 'free', label: 'Free' },
  { id: 'freemium', label: 'Free plan available' },
  { id: 'paid', label: 'Paid' },
];

export const THREAD_CATEGORIES = [
  { id: 'question', label: 'Questions', single: 'Question', color: 'sky' },
  { id: 'good-practice', label: 'Good practices', single: 'Good practice', color: 'mint' },
  { id: 'idea', label: 'Ideas', single: 'Idea', color: 'sun' },
  { id: 'opportunity', label: 'Opportunities', single: 'Opportunity', color: 'peach' },
  { id: 'introduction', label: 'Introductions', single: 'Introduction', color: 'pink' },
];

export const TOPIC_SUGGESTIONS = [
  'AI literacy', 'Media literacy', 'Digital youth work', 'Inclusion', 'Participation',
  'Ethics', 'Erasmus+', 'Youthpass', 'Non-formal education', 'Mental health',
  'Environment', 'Entrepreneurship', 'Human rights', 'Online safety',
];

// Languages offered for resources. Names are rendered with Intl.DisplayNames.
export const LANGUAGE_CODES = [
  'en', 'fr', 'de', 'es', 'it', 'pt', 'nl', 'pl', 'ro', 'bg', 'el', 'hr', 'sr', 'bs', 'mk',
  'sq', 'sl', 'sk', 'cs', 'hu', 'lt', 'lv', 'et', 'fi', 'sv', 'da', 'no', 'is', 'ga', 'mt',
  'tr', 'uk', 'ka', 'hy', 'az', 'ru', 'ar', 'multi',
];

// ISO 3166-1 alpha-2 codes, Europe first, then the rest of the world.
const EUROPE = 'AL AD AM AT AZ BY BE BA BG HR CY CZ DK EE FI FR GE DE GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH TR UA GB'.split(' ');
const WORLD = 'AF DZ AO AR AU BD BJ BO BR BF BI KH CM CA CV CF TD CL CN CO KM CD CG CR CI CU DJ DO EC EG SV GQ ER ET FJ GA GM GH GT GN GW HT HN HK IN ID IR IQ IL JM JP JO KZ KE KR KW KG LA LB LS LR LY MG MW MY MV ML MR MU MX MN MA MZ MM NA NP NZ NI NE NG OM PK PS PA PG PY PE PH QA RW SA SN SL SG SO ZA SS LK SD SR SY TW TJ TZ TH TG TT TN TM UG AE US UY UZ VE VN YE ZM ZW'.split(' ');
export const COUNTRY_CODES = [...EUROPE, ...WORLD];

const regionNames = safeDisplayNames('region');
const languageNames = safeDisplayNames('language');

function safeDisplayNames(type) {
  try { return new Intl.DisplayNames(['en'], { type }); } catch { return null; }
}

export function countryName(code) {
  if (!code) return '';
  if (code === 'XK') return 'Kosovo';
  return regionNames?.of(code) || code;
}

export function languageName(code) {
  if (!code) return '';
  if (code === 'multi') return 'Multilingual';
  return languageNames?.of(code) || code;
}

export function flag(code) {
  if (!code || code.length !== 2) return '';
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export const sortedCountries = () =>
  COUNTRY_CODES.map((code) => ({ code, name: countryName(code) })).sort((a, b) => a.name.localeCompare(b.name));

export const sortedLanguages = () =>
  LANGUAGE_CODES.map((code) => ({ code, name: languageName(code) })).sort((a, b) =>
    a.code === 'multi' ? 1 : b.code === 'multi' ? -1 : a.name.localeCompare(b.name));

export const labelOf = (list, id) => list.find((x) => x.id === id)?.label || id;

// Files people may upload as resources (also enforced by the storage bucket).
export const UPLOAD_TYPES = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  odt: 'application/vnd.oasis.opendocument.text',
  odp: 'application/vnd.oasis.opendocument.presentation',
  ods: 'application/vnd.oasis.opendocument.spreadsheet',
  rtf: 'application/rtf',
  txt: 'text/plain',
  md: 'text/markdown',
  csv: 'text/csv',
  epub: 'application/epub+zip',
  zip: 'application/zip',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  mp4: 'video/mp4',
  webm: 'video/webm',
};
export const MAX_RESOURCE_BYTES = 50 * 1024 * 1024;
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

export function fileExtension(name = '') {
  const m = /\.([a-z0-9]+)$/i.exec(name);
  return m ? m[1].toLowerCase() : '';
}

export function mimeFor(file) {
  return UPLOAD_TYPES[fileExtension(file.name)] || null;
}
