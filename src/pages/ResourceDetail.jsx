import { useNavigate, useParams, Link } from 'react-router-dom';
import { Share2 } from 'lucide-react';
import { api } from '../lib/api';
import { RESOURCE_KINDS, labelOf, languageName } from '../lib/taxonomy';
import { fileSize, fullDate, plural } from '../lib/format';
import { useAsync, useTitle, Crumb, Loading, ErrorBox, Empty, UserText, Byline, FileTile } from '../components/ui';
import { DeleteButton, ReportButton } from '../components/ContentActions';
import { useToast } from '../components/providers';
import { DownloadButton } from './Resources';

export function ShareButton({ title }) {
  const toast = useToast();
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); toast('Link copied'); }
    } catch { /* closed share sheet */ }
  };
  return <button type="button" className="btn btn-ghost btn-small" onClick={share}><Share2 aria-hidden="true" />Share</button>;
}

export default function ResourceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: r, loading, error, reload } = useAsync(() => api.resources.get(id), [id]);
  useTitle(r?.title || 'Resource');

  return (
    <div className="page">
      <div className="wrap">
        <Crumb to="/resources">All resources</Crumb>
        {loading && <Loading rows={2} />}
        {error && <ErrorBox error={error} retry={reload} />}
        {!loading && !error && !r && (
          <Empty title="This resource is not available" action={<Link className="btn" to="/resources">Back to resources</Link>}>
            It may have been removed by its author or a moderator.
          </Empty>
        )}
        {r && (
          <div className="detail">
            <article className="detail-main">
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                <FileTile resource={r} />
                <span className="tag">{labelOf(RESOURCE_KINDS, r.kind)}</span>
              </div>
              <h1>{r.title}</h1>
              <div style={{ margin: '1rem 0 1.5rem' }}><Byline profile={r.author} date={r.created_at} prefix="Shared by" /></div>
              {r.description ? <UserText text={r.description} /> : <p className="muted">No description.</p>}
              {r.topics?.length > 0 && (
                <div className="chips" style={{ marginTop: '1.5rem' }}>
                  {r.topics.map((t) => <Link key={t} to={`/resources?topic=${encodeURIComponent(t)}`} className="tag">{t}</Link>)}
                </div>
              )}
              <div className="btn-row" style={{ marginTop: '2rem' }}>
                <ShareButton title={r.title} />
                <ReportButton type="resource" id={r.id} />
                <DeleteButton authorId={r.author_id} onDelete={async () => {
                  await api.resources.remove(r);
                  toast('Resource deleted');
                  navigate('/resources');
                }} />
              </div>
            </article>
            <aside className="detail-aside" aria-label="Download">
              <DownloadButton resource={r} className="btn btn-blue" />
              <dl>
                <dt>Type</dt><dd>{labelOf(RESOURCE_KINDS, r.kind)}</dd>
                <dt>Language</dt><dd>{languageName(r.language)}</dd>
                {r.file_name && <><dt>File</dt><dd style={{ overflowWrap: 'anywhere' }}>{r.file_name}</dd></>}
                {r.file_size ? <><dt>Size</dt><dd>{fileSize(r.file_size)}</dd></> : null}
                <dt>Downloads</dt><dd>{plural(r.downloads, 'time', 'times')}</dd>
                <dt>Added</dt><dd>{fullDate(r.created_at)}</dd>
              </dl>
              <p className="small muted" style={{ margin: 0 }}>Using this in your work? Tell the author how it went in the <Link to="/community">community</Link>.</p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
