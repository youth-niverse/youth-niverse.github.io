import { Link, useSearchParams } from 'react-router-dom';
import { Search, Upload, Download, ExternalLink, Globe2 } from 'lucide-react';
import { api } from '../lib/api';
import { RESOURCE_KINDS, labelOf, languageName, sortedLanguages } from '../lib/taxonomy';
import { fileSize, plural } from '../lib/format';
import { useAsync, useDebounced, useTitle, PageHead, Loading, ErrorBox, Empty, FileTile, Byline } from '../components/ui';
import { useRequireAuth } from '../components/providers';
import { useNavigate } from 'react-router-dom';

export function DownloadButton({ resource, className = 'btn btn-small' }) {
  if (!resource.url) return null;
  const count = () => api.resources.countDownload(resource.id).catch(() => {});
  if (!resource.isFile) {
    return (
      <a className={className} href={resource.url} target="_blank" rel="noopener noreferrer nofollow" onClick={count}>
        <ExternalLink aria-hidden="true" />Open link
      </a>
    );
  }
  return (
    <a className={className} href={resource.downloadUrl || resource.url} download={resource.file_name || true}
      target="_blank" rel="noopener noreferrer" onClick={count}>
      <Download aria-hidden="true" />Download
    </a>
  );
}

export default function Resources() {
  useTitle('Educational resources');
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const kind = params.get('kind') || '';
  const language = params.get('lang') || '';
  const topic = params.get('topic') || '';
  const sort = params.get('sort') || 'new';
  const dq = useDebounced(q);
  const requireAuth = useRequireAuth();
  const navigate = useNavigate();

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const { data, loading, error, reload } = useAsync(
    () => api.resources.list({ q: dq, kind, language, topic, sort, limit: 200 }),
    [dq, kind, language, topic, sort],
  );
  const topics = useAsync(() => api.resources.topics(), []);
  const filtered = Boolean(q || kind || language || topic);

  return (
    <div className="page">
      <div className="wrap">
        <PageHead title="Educational resources" lead="Toolkits, workshop plans, worksheets and templates shared by youth workers. Free to download and adapt.">
          <button type="button" className="btn btn-blue" onClick={() => requireAuth(() => navigate('/resources/new'))}>
            <Upload aria-hidden="true" />Share a resource
          </button>
        </PageHead>

        <div className="toolbar" role="search">
          <label className="search">
            <span className="visually-hidden">Search resources</span>
            <Search aria-hidden="true" />
            <input className="input" type="search" placeholder="Search by title or description" value={q} onChange={(e) => set('q', e.target.value)} />
          </label>
          <label>
            <span className="visually-hidden">Type</span>
            <select className="select" value={kind} onChange={(e) => set('kind', e.target.value)}>
              <option value="">All types</option>
              {RESOURCE_KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
            </select>
          </label>
          <label>
            <span className="visually-hidden">Language</span>
            <select className="select" value={language} onChange={(e) => set('lang', e.target.value)}>
              <option value="">All languages</option>
              {sortedLanguages().map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </label>
          <div className="segmented" role="group" aria-label="Sort">
            <button type="button" aria-pressed={sort === 'new'} onClick={() => set('sort', '')}>Newest</button>
            <button type="button" aria-pressed={sort === 'popular'} onClick={() => set('sort', 'popular')}>Most downloaded</button>
          </div>
        </div>

        {topics.data?.length > 0 && (
          <div className="chips" style={{ marginBottom: '1.5rem' }} role="group" aria-label="Filter by topic">
            {topics.data.map((t) => (
              <button key={t} type="button" className="chip-btn" aria-pressed={topic === t} onClick={() => set('topic', topic === t ? '' : t)}>{t}</button>
            ))}
          </div>
        )}

        {loading && !data && <Loading />}
        {error && <ErrorBox error={error} retry={reload} />}
        {data && (
          <>
            <p className="result-count" aria-live="polite">{plural(data.length, 'resource')}{filtered ? ' match your filters' : ''}</p>
            {data.length === 0 ? (
              <Empty
                title={filtered ? 'No resources match these filters' : 'No resources yet'}
                action={filtered
                  ? <button type="button" className="btn btn-ghost" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
                  : <Link to="/resources/new" className="btn btn-blue">Share the first resource</Link>}
              >
                {filtered ? 'Try another word or remove a filter.' : 'Upload a workshop plan, a worksheet or a toolkit you made.'}
              </Empty>
            ) : (
              <div className="rows">
                {data.map((r) => (
                  <article className="row-card" key={r.id}>
                    <FileTile resource={r} />
                    <div>
                      <h3><Link to={`/resources/${r.id}`}>{r.title}</Link></h3>
                      <p className="desc">{r.description}</p>
                      <div className="meta">
                        <span>{labelOf(RESOURCE_KINDS, r.kind)}</span>
                        <span><Globe2 aria-hidden="true" />{languageName(r.language)}</span>
                        {r.file_size ? <span>{fileSize(r.file_size)}</span> : null}
                        <span><Download aria-hidden="true" />{plural(r.downloads, 'download')}</span>
                        <Byline profile={r.author} />
                      </div>
                    </div>
                    <div className="row-actions"><DownloadButton resource={r} /></div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
