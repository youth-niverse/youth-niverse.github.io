import { useId } from 'react';
import { Link } from 'react-router-dom';
import { AtSign, Globe } from 'lucide-react';
import { project, euDisclaimer } from '../data/project';
import { bundledUrl } from '../lib/api/shared';
import { countryName, flag } from '../lib/taxonomy';
import { hashHue, initials } from '../lib/format';

// Flag colours, top to bottom, used for the stamp stripes. Add a country here when a new partner joins.
const FLAG_STRIPES = {
  NL: ['#AE1C28', '#FFFFFF', '#21468B'],
  ES: ['#AA151B', '#F1BF00', '#F1BF00', '#AA151B'],
  SI: ['#FFFFFF', '#0057B8', '#ED1C24'],
  TR: ['#E30A17'],
  PL: ['#FFFFFF', '#DC143C'],
  MK: ['#D20000', '#FFE600', '#D20000'],
  DE: ['#000000', '#DD0000', '#FFCE00'],
  IT: ['#009246', '#FFFFFF', '#CE2B37'],
  FR: ['#002395', '#FFFFFF', '#ED2939'],
  RO: ['#002B7F', '#FCD116', '#CE1126'],
  BG: ['#FFFFFF', '#00966E', '#D62612'],
  HR: ['#FF0000', '#FFFFFF', '#171796'],
  RS: ['#C6363C', '#0C4076', '#FFFFFF'],
  GR: ['#0D5EAF', '#FFFFFF', '#0D5EAF', '#FFFFFF'],
  PT: ['#006600', '#FF0000'],
  LT: ['#FDB913', '#006A44', '#C1272D'],
  EE: ['#0072CE', '#000000', '#FFFFFF'],
  LV: ['#9E3039', '#FFFFFF', '#9E3039'],
  AT: ['#ED2939', '#FFFFFF', '#ED2939'],
  HU: ['#CE2939', '#FFFFFF', '#477050'],
};
const FALLBACK_STRIPES = [['#FFD84D', '#FFA6C2'], ['#86E3C6', '#AFD2FF'], ['#FFC690', '#FFD84D'], ['#AFD2FF', '#FFA6C2'], ['#FFA6C2', '#86E3C6']];
const TILTS = [-4, 3, -2.5, 4, -3, 2];

// Postage-stamp badge in the partner's flag colours, used until a real logo is added.
function StampMark({ org, size }) {
  const uid = `stamp${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const stripes = FLAG_STRIPES[org.country] || FALLBACK_STRIPES[hashHue(org.name)];
  const letters = initials(org.short || org.name);
  // Stripes cover the rotated inner square (about 116 units across), so every flag colour shows.
  const band = 116 / stripes.length;
  const holes = [];
  for (let i = 5; i < 100; i += 10) holes.push([i, 0], [i, 100], [0, i], [100, i]);
  return (
    <svg className="org-stamp" viewBox="0 0 100 100" width={size} height={size} aria-hidden="true"
      style={{ '--tilt': `${TILTS[hashHue(org.name) % TILTS.length]}deg` }}>
      <defs>
        <mask id={`${uid}m`}>
          <rect width="100" height="100" fill="#fff" />
          {holes.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.4" fill="#000" />)}
        </mask>
        <clipPath id={`${uid}c`}><rect x="9" y="9" width="82" height="82" rx="3" /></clipPath>
        <linearGradient id={`${uid}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B2A4A" stopOpacity="0" />
          <stop offset="1" stopColor="#1B2A4A" stopOpacity=".28" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="#fff" mask={`url(#${uid}m)`} />
      <g clipPath={`url(#${uid}c)`}>
        <g transform="rotate(-28 50 50)">
          {stripes.map((c, i) => <rect key={i} x="-50" y={-8 + i * band} width="200" height={band + 0.5} fill={c} />)}
        </g>
        {org.country === 'TR' && (
          <g transform="translate(70 27)">
            <circle r="11" fill="#fff" />
            <circle cx="3" r="8.8" fill="#E30A17" />
          </g>
        )}
        <rect x="9" y="9" width="82" height="82" fill={`url(#${uid}g)`} />
      </g>
      <rect x="9" y="9" width="82" height="82" rx="3" fill="none" stroke="#1B2A4A" strokeOpacity=".12" />
      <text x="50" y={letters.length > 1 ? 57 : 59} textAnchor="middle" className="stamp-letters"
        fontSize={letters.length > 1 ? 30 : 38}>{letters}</text>
      {org.country && (
        <g>
          <rect x="33" y="70" width="34" height="14" rx="7" fill="#1B2A4A" />
          <text x="50" y="80" textAnchor="middle" className="stamp-code">{org.country}</text>
        </g>
      )}
    </svg>
  );
}

export function OrgMark({ org, size = 64 }) {
  if (org.logo) {
    return <img className="org-logo" src={bundledUrl(org.logo)} alt={`${org.name} logo`} width={size} height={size} style={{ width: size, height: size }} />;
  }
  return <StampMark org={org} size={size} />;
}

export function OrgLinks({ links, small }) {
  return (
    <div className="btn-row">
      {links.map((l) => (
        <a key={l.url} className={`btn btn-ghost ${small ? 'btn-small' : 'btn-small'}`} href={l.url} target="_blank" rel="noopener noreferrer">
          {l.type === 'instagram' ? <AtSign aria-hidden="true" /> : <Globe aria-hidden="true" />}
          {l.type === 'instagram' ? 'Instagram' : 'Website'}
        </a>
      ))}
    </div>
  );
}

export function OrgCard({ org }) {
  return (
    <article className="org-card">
      <OrgMark org={org} size={92} />
      <div>
        <h3>{org.name}</h3>
        {org.country && <p className="muted small">{flag(org.country)} {countryName(org.country)}</p>}
      </div>
      {org.links.length > 0 && <OrgLinks links={org.links} />}
    </article>
  );
}

// Compact row of organisations for the homepage.
export function PartnersStrip() {
  return (
    <ul className="partners-strip">
      {project.organisations.map((o) => {
        const url = o.links[0]?.url;
        const inner = (
          <>
            <OrgMark org={o} size={60} />
            <span>
              <strong>{o.short || o.name}</strong>
              {o.country && <small>{flag(o.country)} {countryName(o.country)}</small>}
            </span>
          </>
        );
        return (
          <li key={o.name}>
            {url ? <a href={url} target="_blank" rel="noopener noreferrer" title={o.name}>{inner}</a> : <Link to="/project" title={o.name}>{inner}</Link>}
          </li>
        );
      })}
    </ul>
  );
}

export function EuFunding({ variant = 'footer' }) {
  return (
    <div className={`eu-funding ${variant}`}>
      <span className="eu-logo-wrap">
        <img src={bundledUrl(project.funding.logo)} alt={project.funding.logoAlt} />
      </span>
      <p>{euDisclaimer()}</p>
    </div>
  );
}

const cleanHandle = (h = '') => h.replace(/^@/, '').replace(/[^A-Za-z0-9._]/g, '').slice(0, 30);

export function TeamCard({ person }) {
  const handle = cleanHandle(person.instagram);
  return (
    <article className="team-card">
      <span className={`avatar lg c${hashHue(person.name)}`} aria-hidden="true">{initials(person.name)}</span>
      <h3>{person.name}</h3>
      <p className="muted small">
        {person.country && <>{flag(person.country)} {countryName(person.country)}</>}
        {person.organisation && <><br />{person.organisation}</>}
        {person.role && <><br />{person.role}</>}
      </p>
      {handle && (
        <a className="btn btn-ghost btn-small" href={`https://www.instagram.com/${handle}/`} target="_blank" rel="noopener noreferrer">
          <AtSign aria-hidden="true" />{handle}
        </a>
      )}
    </article>
  );
}
