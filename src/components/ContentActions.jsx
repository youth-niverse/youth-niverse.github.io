import { useState } from 'react';
import { Flag, Trash2 } from 'lucide-react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { Dialog } from './ui';
import { useAuth, useRequireAuth, useToast } from './providers';
import { api } from '../lib/api';

export function ReportButton({ type, id }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const requireAuth = useRequireAuth();
  const toast = useToast();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.reports.create({ target_type: type, target_id: id, reason: reason.trim() });
      toast('Report sent to the moderators. Thank you.');
      setOpen(false);
      setReason('');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className="btn btn-quiet btn-small" onClick={() => requireAuth(() => setOpen(true))}>
        <Flag aria-hidden="true" />Report
      </button>
      {open && (
        <Dialog title="Report this content" onClose={() => setOpen(false)} labelledBy={`report-${id}`}>
          <form onSubmit={submit} className="form-grid">
            <p className="muted small" style={{ margin: 0 }}>Moderators will review it. Tell them what is wrong, for example spam, false information, personal data or disrespectful language.</p>
            <label className="field">
              <span>Reason</span>
              <textarea className="textarea" required minLength={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} style={{ minHeight: 100 }} />
            </label>
            <div className="btn-row">
              <button className="btn" disabled={busy || reason.trim().length < 3}>{busy ? 'Sending…' : 'Send report'}</button>
              <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}

// Delete button shown to the author and to moderators.
export function DeleteButton({ authorId, label = 'Delete', confirmText, onDelete }) {
  const { user, isModerator } = useAuth();
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  if (!user || (!isModerator && user.id !== authorId)) return null;
  const run = async () => {
    if (!window.confirm(confirmText || 'Delete this permanently? This cannot be undone.')) return;
    setBusy(true);
    try {
      await onDelete();
    } catch (err) {
      toast(err.message, 'error');
      setBusy(false);
    }
  };
  return (
    <button type="button" className="btn btn-danger btn-small" onClick={run} disabled={busy}>
      <Trash2 aria-hidden="true" />{busy ? 'Deleting…' : label}
    </button>
  );
}

marked.setOptions({ gfm: true, breaks: false });

// For the guide's own (trusted) Markdown content. Still sanitised as a safety net.
export function Markdown({ source }) {
  const html = DOMPurify.sanitize(marked.parse(source || ''));
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}
