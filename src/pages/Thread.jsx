import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Send } from 'lucide-react';
import { api } from '../lib/api';
import { plural } from '../lib/format';
import { useAsync, useTitle, Crumb, Loading, ErrorBox, Empty, Byline, UserText } from '../components/ui';
import { DeleteButton, ReportButton } from '../components/ContentActions';
import { useAuth, useRequireAuth, useToast } from '../components/providers';
import { CategoryTag } from './Community';
import { ShareButton } from './ResourceDetail';

export default function Thread() {
  const { id } = useParams();
  const { user } = useAuth();
  const requireAuth = useRequireAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { data: t, loading, error, reload, setData } = useAsync(() => api.threads.get(id), [id]);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  useTitle(t?.title || 'Discussion');

  const like = () => requireAuth(async () => {
    const was = t.liked;
    setData((d) => ({ ...d, liked: !was, like_count: d.like_count + (was ? -1 : 1) }));
    try { await api.threads.toggleLike(t.id, was); } catch (err) { toast(err.message, 'error'); reload(); }
  });

  const send = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setBusy(true);
    try {
      const r = await api.threads.reply(t.id, reply.trim());
      setData((d) => ({ ...d, replies: [...d.replies, r] }));
      setReply('');
      toast('Reply posted');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="wrap" style={{ maxWidth: 880 }}>
        <Crumb to="/community">All discussions</Crumb>
        {loading && <Loading rows={3} />}
        {error && <ErrorBox error={error} retry={reload} />}
        {!loading && !error && !t && <Empty title="This discussion is not available" action={<Link to="/community" className="btn">Back to the community</Link>}>It may have been removed.</Empty>}
        {t && (
          <>
            <article className="post op">
              <div className="chips" style={{ marginBottom: '.75rem' }}><CategoryTag id={t.category} /></div>
              <h1>{t.title}</h1>
              <div style={{ margin: '0 0 1.25rem' }}><Byline profile={t.author} date={t.created_at} /></div>
              <UserText text={t.body} />
              <div className="post-foot">
                <button type="button" className="vote-btn" aria-pressed={Boolean(t.liked)} onClick={like} aria-label={`${t.liked ? 'Unlike' : 'Like'} this discussion. ${plural(t.like_count, 'like')}`}>
                  <Heart aria-hidden="true" />{t.like_count}
                </button>
                <ShareButton title={t.title} />
                <ReportButton type="thread" id={t.id} />
                <DeleteButton authorId={t.author_id} label="Delete discussion" confirmText="Delete this discussion and all its replies? This cannot be undone."
                  onDelete={async () => { await api.threads.remove(t.id); toast('Discussion deleted'); navigate('/community'); }} />
              </div>
            </article>

            <h2 style={{ fontSize: 'var(--step-1)', margin: '2.5rem 0 1rem' }}>{plural(t.replies.length, 'reply', 'replies')}</h2>
            {t.replies.map((r) => (
              <article className="post" key={r.id} id={`reply-${r.id}`}>
                <div className="post-head"><Byline profile={r.author} date={r.created_at} /></div>
                <UserText text={r.body} />
                <div className="post-foot">
                  <ReportButton type="reply" id={r.id} />
                  <DeleteButton authorId={r.author_id} onDelete={async () => {
                    await api.threads.removeReply(r.id);
                    setData((d) => ({ ...d, replies: d.replies.filter((x) => x.id !== r.id) }));
                    toast('Reply deleted');
                  }} />
                </div>
              </article>
            ))}

            <div className="post" style={{ marginTop: '1.5rem' }}>
              {user ? (
                <form onSubmit={send} className="form-grid">
                  <label className="field">
                    <span>Your reply</span>
                    <textarea className="textarea" maxLength={5000} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Share your experience, an idea or a link" />
                  </label>
                  <div className="btn-row">
                    <button className="btn btn-blue" disabled={busy || !reply.trim()}><Send aria-hidden="true" />{busy ? 'Posting…' : 'Post reply'}</button>
                    <span className="small muted">Be kind and specific. No personal data of young people.</span>
                  </div>
                </form>
              ) : (
                <p style={{ margin: 0 }}><button type="button" className="btn btn-blue" onClick={() => requireAuth()}>Sign in to reply</button> <span className="muted small">Membership is free.</span></p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
