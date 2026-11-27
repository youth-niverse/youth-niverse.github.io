import { Link, useNavigate, useParams } from 'react-router-dom';
import { ExternalLink, MessagesSquare } from 'lucide-react';
import { api } from '../lib/api';
import { TOOL_CATEGORIES, PRICING, labelOf } from '../lib/taxonomy';
import { fullDate, hostOf, safeHttpsUrl } from '../lib/format';
import { useAsync, useTitle, Crumb, Loading, ErrorBox, Empty, Byline } from '../components/ui';
import { DeleteButton, ReportButton } from '../components/ContentActions';
import { useToast } from '../components/providers';
import { VoteButton, toolColor } from './Tools';
import { ShareButton } from './ResourceDetail';

export default function ToolDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: tool, loading, error, reload, setData } = useAsync(() => api.tools.get(id), [id]);
  useTitle(tool?.name || 'AI tool');
  const url = tool && safeHttpsUrl(tool.url);
  const uses = (tool?.use_cases || '').split('\n').map((s) => s.trim()).filter(Boolean);

  return (
    <div className="page">
      <div className="wrap">
        <Crumb to="/tools">All AI tools</Crumb>
        {loading && <Loading rows={2} />}
        {error && <ErrorBox error={error} retry={reload} />}
        {!loading && !error && !tool && <Empty title="This tool is not listed any more" action={<Link className="btn" to="/tools">Back to AI tools</Link>} />}
        {tool && (
          <div className="detail">
            <article className="detail-main">
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                <span className="tool-mark" style={{ '--c': toolColor(tool.category), width: 64, height: 64, fontSize: '1.6rem', borderRadius: 16 }} aria-hidden="true">{tool.name.slice(0, 1)}</span>
                <div>
                  <h1 style={{ margin: 0 }}>{tool.name}</h1>
                  <span className="muted">{hostOf(tool.url)}</span>
                </div>
              </div>
              <p style={{ fontSize: 'var(--step-1)', lineHeight: 1.5, maxWidth: 'var(--measure)' }}>{tool.summary}</p>
              {uses.length > 0 && (
                <>
                  <h2 style={{ fontSize: 'var(--step-1)', marginTop: '2rem' }}>How youth workers use it</h2>
                  <ul className="use-list">{uses.map((u) => <li key={u}>{u}</li>)}</ul>
                </>
              )}
              {tool.tags?.length > 0 && <div className="chips" style={{ marginTop: '1.5rem' }}>{tool.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>}
              <div className="form-note small" style={{ marginTop: '2rem', maxWidth: 'var(--measure)' }}>
                Before using any AI tool with young people, check its age limits and privacy terms, and never enter participants' personal data. See the guide chapter on ethics and safety.
              </div>
              <div className="btn-row" style={{ marginTop: '2rem' }}>
                <ShareButton title={tool.name} />
                <Link className="btn btn-ghost btn-small" to={`/community/new?category=question&title=${encodeURIComponent(`Experiences with ${tool.name}?`)}`}><MessagesSquare aria-hidden="true" />Ask about it</Link>
                <ReportButton type="tool" id={tool.id} />
                <DeleteButton authorId={tool.author_id} onDelete={async () => { await api.tools.remove(tool.id); toast('Tool removed'); navigate('/tools'); }} />
              </div>
            </article>
            <aside className="detail-aside">
              {url && <a className="btn btn-blue" href={url} target="_blank" rel="noopener noreferrer nofollow"><ExternalLink aria-hidden="true" />Visit {tool.name}</a>}
              <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                <VoteButton tool={tool} onChange={(next) => setData(next)} />
                <span className="small muted">Recommend it if it helped you</span>
              </div>
              <dl>
                <dt>Category</dt><dd>{labelOf(TOOL_CATEGORIES, tool.category)}</dd>
                <dt>Price</dt><dd>{labelOf(PRICING, tool.pricing)}</dd>
                <dt>Added</dt><dd>{fullDate(tool.created_at)}</dd>
              </dl>
              <Byline profile={tool.author} prefix="Added by" />
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
