import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Plus, ThumbsUp } from 'lucide-react';
import { api } from '../lib/api';
import { TOOL_CATEGORIES, PRICING, labelOf } from '../lib/taxonomy';
import { hostOf, plural } from '../lib/format';
import { useAsync, useTitle, PageHead, Loading, ErrorBox, Empty } from '../components/ui';
import { useRequireAuth, useToast } from '../components/providers';

const CAT_COLORS = {
  assistants: 'var(--sky)', research: 'var(--mint)', writing: 'var(--sun)', images: 'var(--pink)', presentations: 'var(--peach)',
  'video-audio': 'var(--pink)', learning: 'var(--sun)', accessibility: 'var(--mint)', productivity: 'var(--sky)', automation: 'var(--mint)', 'app-builders': 'var(--peach)',
};
export const toolColor = (category) => CAT_COLORS[category] || 'var(--sky)';

export function VoteButton({ tool, onChange }) {
  const requireAuth = useRequireAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const click = () => requireAuth(async () => {
    setBusy(true);
    const next = { ...tool, voted: !tool.voted, votes: tool.votes + (tool.voted ? -1 : 1) };
    onChange?.(next);
    try {
      await api.tools.toggleVote(tool.id, tool.voted);
    } catch (err) {
      onChange?.(tool);
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  });
  return (
    <button type="button" className="vote-btn" aria-pressed={tool.voted} onClick={click} disabled={busy}
      aria-label={`${tool.voted ? 'Remove your recommendation for' : 'Recommend'} ${tool.name}. ${plural(tool.votes, 'vote')}`}>
      <ThumbsUp aria-hidden="true" />{tool.votes}
    </button>
  );
}

export function ToolCard({ tool, onChange, compact }) {
  return (
    <article className="tool-card">
      <div className="tool-top">
        <span className="tool-mark" style={{ '--c': toolColor(tool.category) }} aria-hidden="true">{tool.name.slice(0, 1)}</span>
        <div>
          <h3><Link to={`/tools/${tool.id}`}>{tool.name}</Link></h3>
          <span className="host">{hostOf(tool.url)}</span>
        </div>
      </div>
      <p>{tool.summary}</p>
      <div className="tool-foot">
        <span className="tag">{compact ? labelOf(TOOL_CATEGORIES, tool.category) : labelOf(PRICING, tool.pricing)}</span>
        {onChange ? <VoteButton tool={tool} onChange={onChange} /> : <span className="small muted"><ThumbsUp size={14} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> {tool.votes}</span>}
      </div>
    </article>
  );
}

export default function Tools() {
  useTitle('AI tools for youth work');
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const pricing = params.get('pricing') || '';
  const sort = params.get('sort') || 'popular';
  const requireAuth = useRequireAuth();
  const navigate = useNavigate();
  const { data, loading, error, reload, setData } = useAsync(() => api.tools.list(), []);

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const counts = {};
  (data || []).forEach((t) => { counts[t.category] = (counts[t.category] || 0) + 1; });
  const needle = q.trim().toLowerCase();
  const shown = (data || [])
    .filter((t) => (!category || t.category === category) && (!pricing || t.pricing === pricing))
    .filter((t) => !needle || [t.name, t.summary, t.use_cases, ...(t.tags || [])].join(' ').toLowerCase().includes(needle))
    .sort((a, b) => {
      if (sort === 'new') return b.created_at > a.created_at ? 1 : -1;
      if (sort === 'az') return a.name.localeCompare(b.name);
      return b.votes - a.votes || a.name.localeCompare(b.name);
    });
  const replace = (next) => setData((all) => all.map((t) => (t.id === next.id ? next : t)));

  return (
    <div className="page">
      <div className="wrap">
        <PageHead title="AI tools for youth work" lead="Tools that youth workers use with groups and in their own work: what each one does, how it helps, and what to watch out for.">
          <button type="button" className="btn btn-blue" onClick={() => requireAuth(() => navigate('/tools/new'))}><Plus aria-hidden="true" />Add a tool</button>
        </PageHead>

        <div className="layout-side">
          <nav className="side-nav" aria-label="Tool categories">
            <button type="button" aria-pressed={!category} onClick={() => set('category', '')}>All tools <span className="count">{data?.length ?? ''}</span></button>
            {TOOL_CATEGORIES.map((c) => (
              <button type="button" key={c.id} aria-pressed={category === c.id} onClick={() => set('category', c.id)}>
                {c.label} <span className="count">{counts[c.id] || 0}</span>
              </button>
            ))}
          </nav>
          <div>
            <div className="toolbar" role="search">
              <label className="search">
                <span className="visually-hidden">Search tools</span>
                <Search aria-hidden="true" />
                <input className="input" type="search" placeholder="Search tools, uses or tags" value={q} onChange={(e) => set('q', e.target.value)} />
              </label>
              <label>
                <span className="visually-hidden">Price</span>
                <select className="select" value={pricing} onChange={(e) => set('pricing', e.target.value)}>
                  <option value="">Any price</option>
                  {PRICING.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                </select>
              </label>
              <label>
                <span className="visually-hidden">Sort</span>
                <select className="select" value={sort} onChange={(e) => set('sort', e.target.value === 'popular' ? '' : e.target.value)}>
                  <option value="popular">Most recommended</option>
                  <option value="new">Newest</option>
                  <option value="az">A to Z</option>
                </select>
              </label>
            </div>
            {category && <p className="muted" style={{ marginTop: '-0.5rem' }}>{TOOL_CATEGORIES.find((c) => c.id === category)?.hint}.</p>}
            {loading && !data && <Loading rows={3} />}
            {error && <ErrorBox error={error} retry={reload} />}
            {data && (shown.length ? (
              <>
                <p className="result-count" aria-live="polite">{plural(shown.length, 'tool')}</p>
                <div className="tool-grid">{shown.map((t) => <ToolCard key={t.id} tool={t} onChange={replace} />)}</div>
              </>
            ) : (
              <Empty title="No tools match" action={<Link className="btn btn-blue" to="/tools/new">Add a tool</Link>}>
                Try another word or category, or add the tool you are looking for.
              </Empty>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
