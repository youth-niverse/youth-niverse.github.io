export class ApiError extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
}

// Strip characters that have meaning in PostgREST filter syntax.
export function cleanSearch(q) {
  return String(q || '').replace(/[%,()*\\:"'.]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
}

export function safeFileName(name = 'file') {
  const cleaned = name.normalize('NFKD').replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  return (cleaned || 'file').slice(-80);
}

// Files shipped inside the website (public/materials, public/gallery).
export function bundledUrl(path) {
  return new URL(path, document.baseURI).href;
}

export function siteRootUrl() {
  return `${window.location.origin}${window.location.pathname}`;
}

export function matches(text, q) {
  if (!q) return true;
  return String(text || '').toLowerCase().includes(String(q).toLowerCase().trim());
}
