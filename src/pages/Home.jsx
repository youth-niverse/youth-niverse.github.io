import { Link } from 'react-router-dom';
import { FolderOpen, BookOpen, Sparkles, MessagesSquare, Images, Users, Download, MessageCircle, Upload } from 'lucide-react';
import { api } from '../lib/api';
import { config } from '../lib/config';
import { teamPhoto } from '../data/seed';
import { caseStudies } from '../data/guide';
import { projectGuide } from '../data/project-guide';
import { THREAD_CATEGORIES, labelOf, RESOURCE_KINDS } from '../lib/taxonomy';
import { plural, timeAgo } from '../lib/format';
import { useAsync, useTitle, Byline, FileTile } from '../components/ui';
import { ToolCard } from './Tools';
import { PartnersStrip } from '../components/Project';
import { project } from '../data/project';

const NOTE_COLORS = ['var(--sun)', 'var(--pink)', 'var(--mint)', 'var(--sky)', 'var(--peach)', 'var(--sun)'];
const TILTS = ['-2.2deg', '1.6deg', '-1deg', '2.4deg', '-1.8deg', '1.2deg'];

async function loadHome() {
  // Each part loads on its own, so one failing request does not blank the whole page.
  const [stats, resources, threads, tools] = await Promise.allSettled([
    api.stats(),
    api.resources.list({ limit: 4 }),
    api.threads.list({ limit: 6 }),
    api.tools.list(),
  ]);
  const value = (r, fallback) => (r.status === 'fulfilled' ? r.value : fallback);
  return { stats: value(stats, null), resources: value(resources, []), threads: value(threads, []), tools: value(tools, []) };
}

function buildNotes({ resources, threads, tools }) {
  const items = [
    ...threads.map((t) => ({ key: `t${t.id}`, to: `/community/${t.id}`, icon: MessagesSquare, kind: labelOf(THREAD_CATEGORIES.map((c) => ({ id: c.id, label: c.single })), t.category), title: t.title, who: t.author, at: t.last_activity_at || t.created_at })),
    ...resources.map((r) => ({ key: `r${r.id}`, to: `/resources/${r.id}`, icon: FolderOpen, kind: labelOf(RESOURCE_KINDS, r.kind), title: r.title, who: r.author, at: r.created_at })),
    ...tools.slice(0, 4).map((t) => ({ key: `a${t.id}`, to: `/tools/${t.id}`, icon: Sparkles, kind: 'AI tool', title: `${t.name}: ${t.summary}`, who: t.author, at: t.created_at })),
  ];
  return items.sort((a, b) => (b.at > a.at ? 1 : -1)).slice(0, 6);
}

function Wall({ data }) {
  const notes = data ? buildNotes(data) : [];
  return (
    <div className="wall" aria-label="Latest activity on the platform">
      <span className="wall-label"><span className="pulse" aria-hidden="true" />Latest on the wall</span>
      {(data ? notes : Array.from({ length: 6 }, (_, i) => ({ key: i }))).map((n, i) => (
        n.to ? (
          <Link key={n.key} to={n.to} className="note" style={{ '--c': NOTE_COLORS[i], '--r': TILTS[i], '--d': `${0.08 * i}s` }}>
            <span className="note-kind"><n.icon aria-hidden="true" />{n.kind}</span>
            <span className="note-title">{n.title}</span>
            <span className="note-by">{n.who ? n.who.display_name : `${config.siteName} team`}, {timeAgo(n.at)}</span>
          </Link>
        ) : <span key={n.key} className="note" style={{ '--c': NOTE_COLORS[i], '--r': TILTS[i], opacity: 0.5 }} aria-hidden="true" />
      ))}
    </div>
  );
}

export default function Home() {
  useTitle(null);
  const { data } = useAsync(loadHome, []);
  const s = data?.stats;
  const topTools = data ? [...data.tools].sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name)).slice(0, 6) : [];

  const spaces = [
    { to: '/resources', icon: FolderOpen, c: 'var(--sky)', title: 'Resources', text: 'Upload, find and download toolkits, workshop plans, worksheets and templates.', count: s && plural(s.resources, 'resource') },
    { to: '/guide', icon: BookOpen, c: 'var(--sun)', title: 'Guide', text: 'A practical guide to AI in youth work, with case studies you can adapt.', count: `${projectGuide.chapters.length} chapters, ${caseStudies.length} case studies` },
    { to: '/tools', icon: Sparkles, c: 'var(--pink)', title: 'AI tools', text: 'Discover AI tools tested by youth workers: what they do and how to use them with groups.', count: s && plural(s.tools, 'tool') },
    { to: '/community', icon: MessagesSquare, c: 'var(--mint)', title: 'Community', text: 'Ask questions, share good practices and find partners for new projects.', count: s && plural(s.threads, 'discussion') },
    { to: '/gallery', icon: Images, c: 'var(--peach)', title: 'Gallery', text: 'Photos and memories from the mobility and project activities.', count: s && plural(s.photos, 'photo') },
    { to: '/join', icon: Users, c: 'var(--line)', title: 'Join', text: 'Free for everyone who works with young people, in any country.', count: s && plural(s.members, 'member') },
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <h1>Where youth workers trade what works.</h1>
            <p className="hero-lead">
              {config.siteName} is an open, international space to share educational resources and good practices,
              discover AI tools that help in youth work, and learn from colleagues across borders.
            </p>
            <div className="btn-row">
              <Link to="/resources" className="btn btn-blue"><FolderOpen aria-hidden="true" />Browse resources</Link>
              <Link to="/guide" className="btn btn-ghost"><BookOpen aria-hidden="true" />Read the guide</Link>
            </div>
            {s && (
              <p className="hero-counts" aria-label="Platform in numbers">
                <span><strong>{s.resources}</strong> resources</span>
                <span><strong>{s.tools}</strong> AI tools</span>
                <span><strong>{s.threads}</strong> discussions</span>
                <span><strong>{s.members}</strong> members</span>
              </p>
            )}
          </div>
          <Wall data={data} />
        </div>
      </section>

      <section className="section" aria-labelledby="spaces-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 id="spaces-title">Six spaces, one universe</h2>
              <p>Everything is free to read and download. Join to upload, comment and add tools.</p>
            </div>
          </div>
          <nav className="plaza" aria-label="Platform sections">
            {spaces.map(({ to, icon: Icon, c, title, text, count }) => (
              <Link key={to} to={to}>
                <span className="plaza-icon" style={{ '--c': c }}><Icon aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="plaza-count">{count || ' '}</span>
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="built-title">
        <div className="wrap team-band">
          {teamPhoto ? (
            <figure className="team-photo" style={{ margin: 0 }}>
              <img src={teamPhoto.src} alt={teamPhoto.alt} width={teamPhoto.width} height={teamPhoto.height} loading="lazy" />
              <figcaption>{teamPhoto.caption}</figcaption>
            </figure>
          ) : (
            <div className="wall" aria-hidden="true">
              {['Write the brief together', 'Build it with an AI agent', 'Test it with real people', 'Grow it as a community'].map((t, i) => (
                <span key={t} className="note" style={{ '--c': NOTE_COLORS[i + 1], '--r': TILTS[i], animation: 'none' }}><span className="note-title">{t}</span></span>
              ))}
            </div>
          )}
          <div>
            <h2 id="built-title">Built by youth workers, with AI</h2>
            <p className="muted">
              This platform is itself a project result. During our mobility we worked in international teams
              and used AI tools to plan, write, design and code it. Here is how we did it, so you can do it too.
            </p>
            <ol className="steps">
              <li><div><strong>We wrote a brief together</strong><span>What youth workers need, which spaces the platform has, who it is for.</span></div></li>
              <li><div><strong>An AI coding agent built it</strong><span>We described the platform; the agent wrote the code, the database rules and the starter content. We reviewed and decided.</span></div></li>
              <li><div><strong>We tested and improved it</strong><span>Checked it on phones and laptops, fixed what was unclear, added our photos.</span></div></li>
              <li><div><strong>Now it is yours</strong><span>Every member can add resources, tools and ideas, so it keeps growing after the project.</span></div></li>
            </ol>
            <Link to="/about#built-with-ai" className="btn btn-ghost">How we built it</Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="partners-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 id="partners-title">Made together by</h2>
              <p>Youth organisations from across Europe, in the Erasmus+ project <em>{project.title}</em>, co-funded by the European Union.</p>
            </div>
            <Link to="/project" className="btn btn-ghost">About the project</Link>
          </div>
          <PartnersStrip />
        </div>
      </section>

      <section className="section section-alt" aria-label="Latest">
        <div className="wrap two-col">
          <div>
            <div className="section-head">
              <h2>New resources</h2>
              <Link to="/resources">All resources</Link>
            </div>
            <div className="rows">
              {(data?.resources || []).slice(0, 4).map((r) => (
                <article className="row-card" key={r.id} style={{ gridTemplateColumns: 'auto minmax(0, 1fr)' }}>
                  <FileTile resource={r} />
                  <div>
                    <h3><Link to={`/resources/${r.id}`}>{r.title}</Link></h3>
                    <div className="meta">
                      <span>{labelOf(RESOURCE_KINDS, r.kind)}</span>
                      <span><Download aria-hidden="true" />{r.downloads}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <div>
            <div className="section-head">
              <h2>From the community</h2>
              <Link to="/community">All discussions</Link>
            </div>
            <div className="rows">
              {(data?.threads || []).slice(0, 4).map((t) => (
                <article className={`thread-row ${t.pinned ? 'pinned' : ''}`} key={t.id} style={{ gridTemplateColumns: '1fr' }}>
                  <div>
                    <h3 style={{ marginTop: 0 }}><Link to={`/community/${t.id}`}>{t.title}</Link></h3>
                    <div className="thread-stats">
                      <Byline profile={t.author} />
                      <span><MessageCircle aria-hidden="true" />{plural(t.reply_count, 'reply', 'replies')}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="tools-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 id="tools-title">AI tools youth workers recommend</h2>
              <p>Ranked by members' votes. Know a tool that helps? Add it and explain how you use it.</p>
            </div>
            <Link to="/tools" className="btn btn-ghost">See all {data ? data.tools.length : ''} tools</Link>
          </div>
          <div className="tool-grid">
            {topTools.map((t) => <ToolCard key={t.id} tool={t} compact />)}
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="grow-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 id="grow-title">An expanding universe</h2>
              <p>The project ends; the platform does not. It grows with every member who adds something.</p>
            </div>
            <Link to="/join" className="btn btn-blue"><Upload aria-hidden="true" />Join and contribute</Link>
          </div>
          <ul className="grow-list">
            <li style={{ '--c': 'var(--sky)' }}><h3>Share one thing you made</h3><p>A workshop plan, a worksheet, a presentation. Upload it with a short description so others can reuse it.</p></li>
            <li style={{ '--c': 'var(--pink)' }}><h3>Review a tool honestly</h3><p>Add AI tools you use and vote for the ones that work. Say what to watch out for, too.</p></li>
            <li style={{ '--c': 'var(--mint)' }}><h3>Answer a question</h3><p>Someone in another country is facing what you solved last year. Your reply is a good practice.</p></li>
            <li style={{ '--c': 'var(--sun)' }}><h3>Bring your next project</h3><p>Use the community to find partners, and add photos from new mobilities to the gallery.</p></li>
          </ul>
        </div>
      </section>
    </>
  );
}

