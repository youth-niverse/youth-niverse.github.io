import { Link } from 'react-router-dom';
import { AtSign, Globe } from 'lucide-react';
import { project, euDisclaimer } from '../data/project';
import { bundledUrl } from '../lib/api/shared';
import { countryName, flag } from '../lib/taxonomy';
import { hashHue, initials } from '../lib/format';

const MARK_COLORS = ['var(--sun)', 'var(--pink)', 'var(--mint)', 'var(--sky)', 'var(--peach)'];

export function OrgMark({ org, size = 64 }) {
  if (org.logo) {
    return <img className="org-logo" src={bundledUrl(org.logo)} alt={`${org.name} logo`} width={size} height={size} style={{ width: size, height: size }} />;
  }
  return (
    <span className="org-mark" style={{ width: size, height: size, '--c': MARK_COLORS[hashHue(org.name)] }} aria-hidden="true">
      {initials(org.short || org.name)}
    </span>
  );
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
      <OrgMark org={org} size={72} />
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
            <OrgMark org={o} size={52} />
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
