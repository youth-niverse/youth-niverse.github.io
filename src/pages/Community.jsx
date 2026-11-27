import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, PenLine, MessageCircle, Heart, Pin } from 'lucide-react';
import { api } from '../lib/api';
import { THREAD_CATEGORIES } from '../lib/taxonomy';
import { plural, timeAgo } from '../lib/format';
import { useAsync, useDebounced, useTitle, PageHead, Loading, ErrorBox, Empty, Byline } from '../components/ui';
import { useRequireAuth } from '../components/providers';

export function CategoryTag({ id }) {
  const c = THREAD_CATEGORIES.find((x) => x.id === id);
  if (!c) return null;
  return <span className={`tag ${c.color}`}>{c.single}</span>;
}

export default function Community() {
  useTitle('Community');
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const dq = useDebounced(q);
  const requireAuth = useRequireAuth();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(() => api.threads.list({ q: dq, category }), [dq, category]);

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };
  const start = () => requireAuth(() => navigate(`/community/new${category ? `?category=${category}` : ''}`));

  return (
    <div className="page">
      <div className="wrap">
        <PageHead title="Community" lead="Exchange experiences, ideas, questions and good practices with youth workers in other countries.">
          <button type="button" className="btn btn-blue" onClick={start}><PenLine aria-hidden="true" />Start a discussion</button>
        </PageHead>
        <div className="layout-side">
          <nav className="side-nav" aria-label="Discussion categories">
            <button type="button" aria-pressed={!category} onClick={() => set('category', '')}>All discussions</button>
            {THREAD_CATEGORIES.map((c) => (
              <button type="button" key={c.id} aria-pressed={category === c.id} onClick={() => set('category', c.id)}>{c.label}</button>
            ))}
          </nav>
          <div>
            <div className="toolbar" role="search">
              <label className="search">
                <span className="visually-hidden">Search discussions</span>
                <Search aria-hidden="true" />
                <input className="input" type="search" placeholder="Search discussions" value={q} onChange={(e) => set('q', e.target.value)} />
              </label>
            </div>
            {loading && !data && <Loading />}
            {error && <ErrorBox error={error} retry={reload} />}
            {data && (data.length ? (
              <div className="rows">
                {data.map((t) => (
                  <article key={t.id} className={`thread-row ${t.pinned ? 'pinned' : ''}`}>
                    <div>
                      <div className="chips">
                        {t.pinned && <span className="tag" style={{ background: 'var(--ink)', color: '#fff', borderColor: 'var(--ink)' }}><Pin size={12} aria-hidden="true" />Pinned</span>}
                        <CategoryTag id={t.category} />
                      </div>
                      <h3><Link to={`/community/${t.id}`}>{t.title}</Link></h3>
                      <p className="excerpt">{t.body}</p>
                      <Byline profile={t.author} />
                    </div>
                    <div className="thread-stats">
                      <span><MessageCircle aria-hidden="true" />{plural(t.reply_count, 'reply', 'replies')}</span>
                      <span><Heart aria-hidden="true" />{t.like_count}</span>
                      <span className="small">{timeAgo(t.last_activity_at || t.created_at)}</span>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <Empty title={q || category ? 'No discussions match' : 'No discussions yet'} action={<button type="button" className="btn btn-blue" onClick={start}>Start a discussion</button>}>
                Ask a question or share something that worked in your youth work.
              </Empty>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
