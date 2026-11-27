import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { fullDate } from '../lib/format';
import { useAsync, useTitle, PageHead, Loading, ErrorBox, Empty } from '../components/ui';
import { useAuth, useToast } from '../components/providers';

const LINKS = { resource: (id) => `/resources/${id}`, tool: (id) => `/tools/${id}`, thread: (id) => `/community/${id}`, photo: () => '/gallery', reply: () => '/community' };

export default function Moderation() {
  useTitle('Moderation');
  const { user, ready, isModerator } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(() => (isModerator ? api.reports.list() : []), [isModerator]);

  if (!ready) return null;
  if (!user || !isModerator) {
    return (
      <div className="page"><div className="wrap" style={{ maxWidth: 720 }}>
        <Empty title="Moderators only">This page is for the platform's moderators. Members can report content with the Report button on any post.</Empty>
      </div></div>
    );
  }

  const resolve = async (id) => {
    try {
      await api.reports.resolve(id);
      setData((rows) => rows.map((r) => (r.id === id ? { ...r, status: 'resolved' } : r)));
      toast('Marked as resolved');
    } catch (err) { toast(err.message, 'error'); }
  };
  const open = (data || []).filter((r) => r.status === 'open');
  const closed = (data || []).filter((r) => r.status !== 'open');

  return (
    <div className="page">
      <div className="wrap" style={{ maxWidth: 980 }}>
        <PageHead title="Moderation" lead="Reports from members. Open the content, delete it there if it breaks the community rules, then mark the report as resolved." />
        {loading && <Loading rows={2} />}
        {error && <ErrorBox error={error} retry={reload} />}
        {data && (open.length ? (
          <div className="rows">
            {open.map((r) => (
              <article key={r.id} className="post">
                <div className="post-head">
                  <span className="tag peach">{r.target_type}</span>
                  <span className="small muted">Reported by {r.reporter?.display_name || 'a member'}, {fullDate(r.created_at)}</span>
                </div>
                <p style={{ margin: 0 }}>{r.reason}</p>
                <div className="post-foot">
                  <Link className="btn btn-ghost btn-small" to={LINKS[r.target_type]?.(r.target_id) || '/'}>Open content</Link>
                  <button type="button" className="btn btn-small" onClick={() => resolve(r.id)}>Mark resolved</button>
                </div>
              </article>
            ))}
          </div>
        ) : <Empty title="No open reports">All clear.</Empty>)}
        {closed.length > 0 && <p className="small muted" style={{ marginTop: '1.5rem' }}>{closed.length} resolved report(s) are kept for the record.</p>}
      </div>
    </div>
  );
}
