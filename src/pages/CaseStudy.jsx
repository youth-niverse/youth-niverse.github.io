import { Link, NavLink, useParams } from 'react-router-dom';
import { Info, MessagesSquare } from 'lucide-react';
import { caseStudies } from '../data/guide';
import { useTitle, Crumb, Empty } from '../components/ui';
import { Markdown } from '../components/ContentActions';

export default function CaseStudy() {
  const { slug } = useParams();
  const index = caseStudies.findIndex((c) => c.slug === slug);
  const cs = caseStudies[index];
  useTitle(cs ? cs.title : 'Case study');

  if (!cs) {
    return (
      <div className="page"><div className="wrap">
        <Crumb to="/guide">Guide</Crumb>
        <Empty title="This case study does not exist" action={<Link to="/guide" className="btn">Back to the guide</Link>} />
      </div></div>
    );
  }
  const next = caseStudies[index + 1];

  return (
    <div className="page">
      <div className="wrap chapter-layout">
        <nav className="chapter-toc" aria-label="Case studies">
          <Crumb to="/guide">Guide and case studies</Crumb>
          <ol>
            {caseStudies.map((c) => <li key={c.slug}><NavLink to={`/cases/${c.slug}`}>{c.title}</NavLink></li>)}
          </ol>
        </nav>
        <article>
          <p className="muted small" style={{ marginBottom: '.5rem' }}>Case study {index + 1} of {caseStudies.length}</p>
          <h1 style={{ maxWidth: 'var(--measure)' }}>{cs.title}</h1>
          <div className="chips" style={{ margin: '1rem 0 1.5rem' }}>
            {cs.setting?.format && <span className="tag sun">{cs.setting.format}</span>}
            {cs.setting?.ageGroup && <span className="tag sky">Ages {cs.setting.ageGroup}</span>}
            {cs.setting?.duration && <span className="tag mint">{cs.setting.duration}</span>}
            {cs.tools?.map((t) => <span key={t} className="tag">{t}</span>)}
          </div>
          <p className="illustrative">
            <Info aria-hidden="true" />
            <span>This is an illustrative case built from common practice in youth work, not a report on one specific organisation. Have a real story? <Link to="/community/new?category=good-practice">Share it in the community</Link> and it can be added here.</span>
          </p>
          <Markdown source={cs.body} />
          <div className="chapter-pager">
            <Link to="/community/new?category=good-practice"><small>Tried something similar?</small><MessagesSquare size={16} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} aria-hidden="true" />Share your experience</Link>
            {next && <Link className="next" to={`/cases/${next.slug}`}><small>Next case study</small>{next.title}</Link>}
          </div>
        </article>
      </div>
    </div>
  );
}
