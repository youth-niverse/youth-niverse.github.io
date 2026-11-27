import { Link } from 'react-router-dom';
import { BookOpen, Images } from 'lucide-react';
import { project } from '../data/project';
import { teamPhoto } from '../data/seed';
import { config } from '../lib/config';
import { useTitle } from '../components/ui';
import { OrgCard, TeamCard, EuFunding } from '../components/Project';

export default function Project() {
  useTitle(project.title || 'The project');
  const facts = [
    project.title && ['Project', project.title],
    project.number && ['Project number', project.number],
    project.dates && ['When', project.dates],
    project.place && ['Where', project.place],
    ['Programme', project.action || 'Erasmus+'],
    ['Funding', 'Co-funded by the European Union'],
  ].filter(Boolean);

  return (
    <div className="page">
      <div className="wrap">
        <header className="page-head">
          <div>
            <h1>{project.title || 'The project'}</h1>
            <p>
              {config.siteName} was created by youth workers from {project.organisations.length} youth organisations in different countries
              during the Erasmus+ project {project.title ? <em>{project.title}</em> : 'behind it'}. It was selected as the best result of the
              project and is now its official online home.
            </p>
          </div>
        </header>

        <section className="about-grid" style={{ marginBottom: '4rem', alignItems: 'start' }}>
          <div className="prose">
            <h2 style={{ marginTop: 0 }}>What we did</h2>
            <p>We met for an international mobility to explore how artificial intelligence can support youth work, and how to use it responsibly. In international teams we wrote a practical guide, <em>AI Guide for Youth Organizations</em>, and built this platform with the help of AI.</p>
            <p>The goal is simple: everything we learned stays open and keeps growing, so youth workers in any country can use it, add to it and learn from each other.</p>
            <div className="btn-row" style={{ marginTop: '1.5rem' }}>
              <Link to="/guide" className="btn btn-blue"><BookOpen aria-hidden="true" />Read the guide</Link>
              <Link to="/gallery" className="btn btn-ghost"><Images aria-hidden="true" />See the photos</Link>
            </div>
          </div>
          <div className="form-grid">
            {teamPhoto && (
              <figure className="team-photo" style={{ margin: 0 }}>
                <img src={teamPhoto.src} alt={teamPhoto.alt} loading="lazy" style={{ aspectRatio: '4 / 3' }} />
              </figure>
            )}
            <dl className="facts">
              {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </div>
        </section>

        <section aria-labelledby="orgs-title" style={{ marginBottom: '4rem' }}>
          <div className="section-head">
            <div>
              <h2 id="orgs-title">The organisations</h2>
              <p>Youth organisations that took part in the project. Follow them to see what they do next.</p>
            </div>
          </div>
          <div className="org-grid">
            {project.organisations.map((o) => <OrgCard key={o.name} org={o} />)}
          </div>
        </section>

        {project.team.length > 0 && (
          <section aria-labelledby="team-title" style={{ marginBottom: '4rem' }}>
            <div className="section-head">
              <div>
                <h2 id="team-title">The team</h2>
                <p>The youth workers who built {config.siteName}.</p>
              </div>
            </div>
            <div className="team-grid">
              {project.team.map((p) => <TeamCard key={p.name} person={p} />)}
            </div>
          </section>
        )}

        <section aria-label="EU funding">
          <EuFunding variant="page" />
        </section>
      </div>
    </div>
  );
}
