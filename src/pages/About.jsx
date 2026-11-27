import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Code2 } from 'lucide-react';
import { config } from '../lib/config';
import { teamPhoto } from '../data/seed';
import { useTitle } from '../components/ui';

const REPO_URL = (typeof window !== 'undefined' && window.APP_CONFIG?.repoUrl) || '';

export default function About() {
  useTitle('About');
  const location = useLocation();
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [location.hash]);

  return (
    <div className="page">
      <div className="wrap">
        <header className="page-head">
          <div>
            <h1>About {config.siteName}</h1>
            <p>An international platform for youth workers to exchange knowledge, share resources and good practices, and discover AI tools. It was created as a result of an international youth work project and is open to everyone who works with young people.</p>
          </div>
        </header>

        <section className="about-grid" style={{ marginBottom: '4rem' }}>
          <div className="prose">
            <h2 style={{ marginTop: 0 }}>Why Youth-niverse?</h2>
            <p>Youth + universe. Every youth worker carries a small world of methods, languages, stories and experiments. {config.siteName} brings those worlds into one shared universe for youth work in the age of AI: a place to bring what you made, take what you need, and talk it through with colleagues from other countries.</p>
            <p>Youth workers everywhere are asking the same questions. Which AI tools are safe to use with young people? How do we keep the human connection at the centre? How do we teach young people to tell what is real? Answers exist, but they are scattered across countries, languages and organisations. This platform collects them in one place and keeps them open.</p>
            <h2>What you will find</h2>
            <ul>
              <li><Link to="/guide">The project guide</Link>, <em>AI Guide for Youth Organizations</em>, in eight chapters, with case studies.</li>
              <li><Link to="/resources">Educational resources</Link> to download: workshop plans, prompt cards, templates and checklists.</li>
              <li><Link to="/tools">A directory of AI tools</Link> with practical uses in youth work, rated by members.</li>
              <li><Link to="/community">A community space</Link> for questions, ideas, good practices and partner searches.</li>
              <li><Link to="/gallery">A gallery</Link> of moments from the mobility and project activities.</li>
            </ul>
          </div>
          <div>
            {teamPhoto && (
              <figure className="team-photo" style={{ margin: '0 0 2rem' }}>
                <img src={teamPhoto.src} alt={teamPhoto.alt} loading="lazy" style={{ aspectRatio: '4 / 3' }} />
              </figure>
            )}
            <div className="download-panel">
              <h2>Start with the guide</h2>
              <p>Eight practical chapters on AI in youth work: ethics, tools, prompting, case studies, spotting AI content, NGO implementation and engaging young people.</p>
              <Link className="btn" to="/guide"><BookOpen aria-hidden="true" />Open the guide</Link>
            </div>
          </div>
        </section>

        <section id="built-with-ai" className="about-grid" style={{ marginBottom: '4rem', scrollMarginTop: '90px' }}>
          <div>
            <h2>How we built it with AI</h2>
            <p className="muted">One goal of the project was to show how AI can help create a real digital product. This platform is that example. Here is the process, so other organisations can repeat it.</p>
            <p className="muted">Want to build something similar? Read chapter 4 of the guide on prompting, and download the workshop plan <Link to="/resources?kind=activity">Build a mini app with AI in 3 hours</Link>.</p>
          </div>
          <ol className="timeline">
            <li style={{ '--c': 'var(--sun)' }}><h3>A written brief</h3><p>We started from the project task: a real, public platform with a homepage, resources, the guide, AI tools, a community space and a gallery, easy to use on phones.</p></li>
            <li style={{ '--c': 'var(--pink)' }}><h3>Choosing the approach</h3><p>We looked at AI app builders such as Base44, Lovable and Emergent, and AI coding agents. We chose an AI coding agent (Claude Code) working with open, free technologies (React, Supabase, GitHub Pages), so the platform costs nothing to host and nobody is locked in.</p></li>
            <li style={{ '--c': 'var(--mint)' }}><h3>Design from youth work itself</h3><p>The look comes from the training room: sticky notes on a wall, marker colours, a circle of people. Text is set in Atkinson Hyperlegible, a typeface designed for readers with low vision.</p></li>
            <li style={{ '--c': 'var(--sky)' }}><h3>Content: people first, AI second</h3><p>Our team wrote and designed the guide. AI converted it into web chapters and drafted the starter tools list, extra case studies and printable materials. AI-drafted content is open to correction by any member.</p></li>
            <li style={{ '--c': 'var(--peach)' }}><h3>Security and privacy by design</h3><p>Every rule about who can change what is enforced by the database, not only by the website. Emails are never shown, and uploads require confirming consent and rights.</p></li>
            <li style={{ '--c': 'var(--sun)' }}><h3>Testing and launch</h3><p>We tested on phones and laptops, fixed what was unclear, added photos from the mobility and opened the doors.</p></li>
          </ol>
        </section>

        <section id="grow" style={{ marginBottom: '4rem', scrollMarginTop: '90px' }}>
          <div className="section-head">
            <div>
              <h2>After the project: how the platform keeps growing</h2>
              <p>A project ends on a date. A community does not have to.</p>
            </div>
          </div>
          <ul className="grow-list">
            <li style={{ '--c': 'var(--sky)' }}><h3>Free to run</h3><p>It runs on free hosting plans, so it can stay online after the project budget ends.</p></li>
            <li style={{ '--c': 'var(--pink)' }}><h3>Owned by its members</h3><p>Every member can publish resources, tools and discussions. Partner organisations can name moderators.</p></li>
            <li style={{ '--c': 'var(--mint)' }}><h3>Open source</h3><p>The code is public. Another organisation can copy it, translate it or build its own version for a new project.</p></li>
            <li style={{ '--c': 'var(--sun)' }}><h3>Next steps</h3><p>Ideas on the table: more languages, an events calendar, monthly online meet-ups and member-written case studies. <Link to="/community">Vote or add yours</Link>.</p></li>
          </ul>
          {REPO_URL && <p style={{ marginTop: '1.5rem' }}><a className="btn btn-ghost" href={REPO_URL} target="_blank" rel="noopener noreferrer"><Code2 aria-hidden="true" />See the code on GitHub</a></p>}
        </section>

        <section id="community-rules" className="about-grid" style={{ scrollMarginTop: '90px' }}>
          <div>
            <h2>Community rules</h2>
            <p className="muted">Short and simple, so everyone can follow them. Moderators may remove content that breaks them. If you see a problem, use the Report button.</p>
          </div>
          <ol className="steps" style={{ margin: 0 }}>
            <li><div><strong>Be respectful</strong><span>Disagree with ideas, not people. Remember that many members write in a second language.</span></div></li>
            <li><div><strong>Protect young people</strong><span>Never post personal data of participants, and only share photos of people who agreed (for minors, with a parent's or guardian's consent).</span></div></li>
            <li><div><strong>Share what you may share</strong><span>Upload your own work or material with an open licence. Credit sources.</span></div></li>
            <li><div><strong>Be honest about AI</strong><span>Say when something was made with AI, and check facts before you post them.</span></div></li>
            <li><div><strong>No spam, ads or hate</strong><span>Commercial promotion, discrimination and harassment are removed.</span></div></li>
          </ol>
        </section>
      </div>
    </div>
  );
}
