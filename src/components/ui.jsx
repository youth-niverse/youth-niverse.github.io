import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, X } from 'lucide-react';
import { flag, countryName } from '../lib/taxonomy';
import { hashHue, initials, timeAgo, fullDate } from '../lib/format';
import { config } from '../lib/config';

export function Logo({ size = 34 }) {
  // Six worlds on one orbit around a shared centre: the youth work universe.
  const dots = ['#FFD84D', '#FFA6C2', '#86E3C6', '#AFD2FF', '#FFC690', '#FFFFFF'];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#1B2A4A" />
      <g transform="translate(32 32)">
        <circle r="17" fill="none" stroke="#FFFFFF" strokeOpacity=".22" strokeWidth="1.5" />
        <circle r="3.2" fill="#FFFFFF" />
        {dots.map((c, i) => {
          const a = (i * Math.PI) / 3 - Math.PI / 2;
          return <circle key={c} cx={Math.cos(a) * 17} cy={Math.sin(a) * 17} r="5.2" fill={c} />;
        })}
      </g>
    </svg>
  );
}

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label={`${config.siteName} home`}>
      <Logo />
      <span>{config.siteName}</span>
    </Link>
  );
}

export function Avatar({ profile, size }) {
  if (!profile) return <span className={`avatar team ${size || ''}`} aria-hidden="true">Yn</span>;
  return (
    <span className={`avatar c${hashHue(profile.id || profile.display_name)} ${size || ''}`} aria-hidden="true">
      {initials(profile.display_name)}
    </span>
  );
}

export function AuthorName({ profile }) {
  if (!profile) return <strong>{config.siteName} team</strong>;
  return (
    <>
      <Link to={`/people/${profile.id}`} style={{ color: 'inherit' }}><strong>{profile.display_name}</strong></Link>
      {profile.country && <span title={countryName(profile.country)}> {flag(profile.country)} {countryName(profile.country)}</span>}
    </>
  );
}

export function Byline({ profile, date, prefix }) {
  return (
    <span className="byline">
      <Avatar profile={profile} />
      <span>
        {prefix}{prefix && ' '}<AuthorName profile={profile} />
        {date && <><br /><time dateTime={date} title={fullDate(date)}>{timeAgo(date)}</time></>}
      </span>
    </span>
  );
}

export function Crumb({ to, children }) {
  return <Link to={to} className="crumb"><ArrowLeft aria-hidden="true" />{children}</Link>;
}

export function PageHead({ title, lead, children }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {lead && <p>{lead}</p>}
      </div>
      {children && <div className="btn-row">{children}</div>}
    </header>
  );
}

export function Empty({ title, children, action }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function Loading({ rows = 4 }) {
  return (
    <div className="loading" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => <div className="skeleton" key={i} />)}
    </div>
  );
}

export function ErrorBox({ error, retry }) {
  return (
    <div className="error-box" role="alert">
      <p><strong>This part of the page did not load.</strong> {error?.message}</p>
      {retry && <button type="button" className="btn btn-ghost btn-small" onClick={retry}>Try again</button>}
    </div>
  );
}

// Renders text written by users: keeps line breaks, links https URLs, never injects HTML.
export function UserText({ text, className = 'user-text' }) {
  const parts = String(text || '').split(/(https:\/\/[^\s<>"')\]]+)/g);
  return (
    <div className={className}>
      {parts.map((p, i) => (i % 2 === 1
        ? <a key={i} href={p} target="_blank" rel="noopener noreferrer nofollow ugc">{p}</a>
        : <span key={i}>{p}</span>))}
    </div>
  );
}

export function Dialog({ title, onClose, children, labelledBy = 'dialog-title' }) {
  const ref = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    const el = ref.current;
    const focusable = el?.querySelector('input, textarea, select, button:not([data-close])');
    (focusable || el)?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && el) {
        const items = [...el.querySelectorAll('a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])')].filter((n) => !n.disabled);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby={labelledBy} ref={ref} tabIndex={-1}>
        <div className="dialog-head">
          <h2 id={labelledBy}>{title}</h2>
          <button type="button" className="icon-btn" data-close onClick={onClose} aria-label="Close"><X /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

const KIND_COLORS = { guide: 'var(--sun)', toolkit: 'var(--mint)', activity: 'var(--pink)', worksheet: 'var(--peach)', presentation: 'var(--sky)', template: 'var(--mint)', video: 'var(--pink)', research: 'var(--sky)', other: 'var(--line)' };

export function FileTile({ resource }) {
  const ext = resource.file_name ? resource.file_name.split('.').pop().slice(0, 4).toUpperCase() : 'LINK';
  return <span className="filetile" style={{ '--c': KIND_COLORS[resource.kind] || 'var(--sky)' }} aria-hidden="true">{ext}</span>;
}

// Small data-loading hook with reload support.
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ loading: true, data: null, error: null });
  const counter = useRef(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(() => {
    const id = ++counter.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    Promise.resolve()
      .then(fn)
      .then((data) => id === counter.current && setState({ loading: false, data, error: null }))
      .catch((error) => id === counter.current && setState({ loading: false, data: null, error }));
  }, deps);
  useEffect(() => { run(); }, [run]);
  return { ...state, reload: run, setData: (updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })) };
}

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${config.siteName}` : `${config.siteName}: ${config.tagline}`;
  }, [title]);
}

export function useDebounced(value, ms = 250) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
