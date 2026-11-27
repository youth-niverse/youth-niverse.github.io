import { Link, NavLink, useParams } from 'react-router-dom';
import { Printer, Download } from 'lucide-react';
import { projectGuide } from '../data/project-guide';
import { bundledUrl } from '../lib/api/shared';
import { useTitle, Crumb, Empty } from '../components/ui';
import { Markdown } from '../components/ContentActions';

export default function GuideChapter() {
  const { slug } = useParams();
  const g = projectGuide;
  const index = g.chapters.findIndex((c) => c.slug === slug);
  const chapter = g.chapters[index];
  useTitle(chapter ? chapter.title : 'Guide');

  if (!chapter) {
    return (
      <div className="page"><div className="wrap">
        <Crumb to="/guide">Guide</Crumb>
        <Empty title="This chapter does not exist" action={<Link to="/guide" className="btn">Back to the guide</Link>} />
      </div></div>
    );
  }
  const prev = g.chapters[index - 1];
  const next = g.chapters[index + 1];

  return (
    <div className="page">
      <div className="wrap chapter-layout">
        <nav className="chapter-toc" aria-label="Guide chapters">
          <Crumb to="/guide">{g.title}</Crumb>
          <ol>
            {g.chapters.map((c) => <li key={c.slug}><NavLink to={`/guide/${c.slug}`}>{c.title}</NavLink></li>)}
          </ol>
        </nav>
        <article>
          <p className="muted small" style={{ marginBottom: '.5rem' }}>Chapter {index + 1} of {g.chapters.length}{chapter.minutes ? `, ${chapter.minutes} min read` : ''}</p>
          <h1 style={{ maxWidth: 'var(--measure)' }}>{chapter.title}</h1>
          <div className="btn-row no-print" style={{ margin: '1rem 0 2rem' }}>
            <button type="button" className="btn btn-ghost btn-small" onClick={() => window.print()}><Printer aria-hidden="true" />Print chapter</button>
            {g.pdf && <a className="btn btn-ghost btn-small" href={bundledUrl(g.pdf)} download={g.pdfName || true}><Download aria-hidden="true" />Full guide (PDF)</a>}
          </div>
          <Markdown source={chapter.body} />
          <nav className="chapter-pager" aria-label="Chapter navigation">
            {prev && <Link to={`/guide/${prev.slug}`}><small>Previous</small>{prev.title}</Link>}
            {next && <Link className="next" to={`/guide/${next.slug}`}><small>Next</small>{next.title}</Link>}
          </nav>
        </article>
      </div>
    </div>
  );
}
