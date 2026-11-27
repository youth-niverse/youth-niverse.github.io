import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { TOOL_CATEGORIES, PRICING } from '../lib/taxonomy';
import { parseTags, safeHttpsUrl } from '../lib/format';
import { useAsync, useTitle, Crumb } from '../components/ui';
import { useAuth, useToast } from '../components/providers';
import { SignInPrompt } from './Auth';

export default function ToolNew() {
  useTitle('Add an AI tool');
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const existing = useAsync(() => api.tools.list(), []);
  const [form, setForm] = useState({ name: '', url: '', summary: '', use_cases: '', category: 'assistants', pricing: 'freemium', tags: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!ready) return null;
  if (!user) return <SignInPrompt what="add an AI tool" />;

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const duplicate = form.name.trim().length > 1 && existing.data?.find((t) => t.name.toLowerCase() === form.name.trim().toLowerCase());

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const url = safeHttpsUrl(form.url.trim());
    if (!url) { setError('Enter the tool\'s website as a full link starting with https://'); return; }
    if (form.summary.trim().length < 10) { setError('Write a short description of what the tool does (at least 10 characters).'); return; }
    setBusy(true);
    try {
      const tool = await api.tools.create({
        name: form.name.trim(), url, summary: form.summary.trim(), use_cases: form.use_cases.trim(),
        category: form.category, pricing: form.pricing, tags: parseTags(form.tags),
      });
      toast('Tool added');
      navigate(`/tools/${tool.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="wrap" style={{ maxWidth: 760 }}>
        <Crumb to="/tools">All AI tools</Crumb>
        <h1>Add an AI tool</h1>
        <p className="muted" style={{ fontSize: 'var(--step-1)' }}>Share a tool you have used in youth work. Practical tips are what make this list useful.</p>
        <form onSubmit={submit} className="form-grid" style={{ marginTop: '2rem' }}>
          <div className="form-grid two">
            <label className="field">
              <span>Tool name</span>
              <input className="input" required maxLength={80} value={form.name} onChange={update('name')} />
            </label>
            <label className="field">
              <span>Website</span>
              <input className="input" required type="url" inputMode="url" placeholder="https://" value={form.url} onChange={update('url')} />
            </label>
          </div>
          {duplicate && <p className="form-note small" style={{ margin: 0 }}>{duplicate.name} is already listed. <Link to={`/tools/${duplicate.id}`}>Recommend it there</Link> instead of adding it again.</p>}
          <label className="field">
            <span>What does it do? <span className="hint">One or two sentences, max 300 characters</span></span>
            <textarea className="textarea" required maxLength={300} value={form.summary} onChange={update('summary')} style={{ minHeight: 90 }} />
          </label>
          <label className="field">
            <span>How do you use it in youth work? <span className="hint">One idea per line. Include what to watch out for.</span></span>
            <textarea className="textarea" maxLength={2000} value={form.use_cases} onChange={update('use_cases')} />
          </label>
          <div className="form-grid two">
            <label className="field">
              <span>Category</span>
              <select className="select" value={form.category} onChange={update('category')}>
                {TOOL_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Price</span>
              <select className="select" value={form.pricing} onChange={update('pricing')}>
                {PRICING.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </label>
          </div>
          <label className="field">
            <span>Tags <span className="hint">Separate with commas</span></span>
            <input className="input" value={form.tags} onChange={update('tags')} placeholder="translation, mobile" />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="btn-row">
            <button className="btn btn-blue" disabled={busy || !form.name.trim() || Boolean(duplicate)}>{busy ? 'Adding…' : 'Add tool'}</button>
            <Link className="btn btn-ghost" to="/tools">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
