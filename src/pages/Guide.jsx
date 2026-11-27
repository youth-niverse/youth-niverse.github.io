import { Link } from 'react-router-dom';
import { Download, BookOpen, FileText } from 'lucide-react';
import { projectGuide } from '../data/project-guide';
import { caseStudies } from '../data/guide';
import { bundledUrl } from '../lib/api/shared';
import { useTitle, PageHead } from '../components/ui';

const CASE_COLORS = ['var(--mint)', 'var(--pink)', 'var(--sun)', 'var(--sky)', 'var(--peach)', 'var(--mint)'];

export default function Guide() {
  useTitle('Guide and case studies');
  const g = projectGuide;
  const first = g.chapters[0];

  return (
    <div className="page">
      <div className="wrap">
        <div className="guide-hero">
          <PageHead title={g.title} lead={g.subtitle || 'The project guide: read it chapter by chapter on any device, or download it to print and share.'} />
          <aside className="download-panel" aria-label="Download the guide">
            <h2>Take it with you</h2>
            <p>The full guide as a PDF{g.pages ? `, ${g.pages} pages` : ''}. Free to share with colleagues and partners.</p>
            <div className="btn-row">
              {g.pdf && <a className="btn" href={bundledUrl(g.pdf)} download={g.pdfName || true}><Download aria-hidden="true" />Download PDF</a>}
              {first && <Link className="btn btn-ghost" style={{ color: '#fff', borderColor: 'rgba(255,255,255,.35)' }} to={`/guide/${first.slug}`}><BookOpen aria-hidden="true" />Start reading</Link>}
            </div>
          </aside>
        </div>

        <section aria-labelledby="chapters-title" style={{ marginBottom: '4rem' }}>
          <h2 id="chapters-title" className="visually-hidden">Chapters</h2>
          {g.chapters.length ? (
            <ol className="chapter-list">
              {g.chapters.map((c) => (
                <li key={c.slug}>
                  <Link to={`/guide/${c.slug}`}>
                    <div>
                      <h3>{c.title}</h3>
                      {c.summary && <p>{c.summary}</p>}
                    </div>
                    {c.minutes ? <span className="mins">{c.minutes} min read</span> : <span />}
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <div className="empty"><h3>The guide chapters are being added</h3><p>Check back soon.</p></div>
          )}
        </section>

        <section aria-labelledby="cases-title">
          <div className="section-head">
            <div>
              <h2 id="cases-title">More practical case studies</h2>
              <p>Step-by-step scenarios that build on chapter 5: what was done, which tools, what to watch out for and how to try it yourself.</p>
            </div>
            <Link to="/community/new?category=good-practice" className="btn btn-ghost"><FileText aria-hidden="true" />Share your own case</Link>
          </div>
          <div className="case-grid">
            {caseStudies.map((c, i) => (
              <article className="case-card" key={c.slug} style={{ '--c': CASE_COLORS[i % CASE_COLORS.length] }}>
                <div className="chips">
                  {c.setting?.format && <span className="tag">{c.setting.format}</span>}
                  {c.setting?.ageGroup && <span className="tag">Ages {c.setting.ageGroup}</span>}
                </div>
                <h3><Link to={`/cases/${c.slug}`}>{c.title}</Link></h3>
                <p>{c.summary}</p>
                {c.tools?.length > 0 && <p className="small" style={{ flex: 0 }}><strong>Tools:</strong> {c.tools.join(', ')}</p>}
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
