import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { THREAD_CATEGORIES } from '../lib/taxonomy';
import { useTitle, Crumb } from '../components/ui';
import { useAuth, useToast } from '../components/providers';
import { SignInPrompt } from './Auth';

const PROMPTS = {
  question: 'What do you want to know? Add some context: your group, your country, what you tried.',
  'good-practice': 'What did you do, with whom, which tools, what worked, and what would you change?',
  idea: 'Describe your idea and who it would help.',
  opportunity: 'What is it, where and when, who can apply, the deadline and a link.',
  introduction: 'Who are you, where do you work, and what would you like to learn or share?',
};

export default function ThreadNew() {
  useTitle('Start a discussion');
  const { user, ready } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const initialCat = THREAD_CATEGORIES.some((c) => c.id === params.get('category')) ? params.get('category') : 'question';
  const [form, setForm] = useState({ title: params.get('title')?.slice(0, 160) || '', body: '', category: initialCat });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!ready) return null;
  if (!user) return <SignInPrompt what="start a discussion" />;

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const t = await api.threads.create({ title: form.title.trim(), body: form.body.trim(), category: form.category });
      toast('Discussion published');
      navigate(`/community/${t.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="wrap" style={{ maxWidth: 760 }}>
        <Crumb to="/community">All discussions</Crumb>
        <h1>Start a discussion</h1>
        <form onSubmit={submit} className="form-grid" style={{ marginTop: '1.5rem' }}>
          <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend>Category</legend>
            <div className="chips" style={{ marginTop: '.4rem' }}>
              {THREAD_CATEGORIES.map((c) => (
                <button type="button" key={c.id} className="chip-btn" aria-pressed={form.category === c.id} onClick={() => setForm((f) => ({ ...f, category: c.id }))}>{c.single}</button>
              ))}
            </div>
          </fieldset>
          <label className="field">
            <span>Title</span>
            <input className="input" required minLength={3} maxLength={160} value={form.title} onChange={update('title')} />
          </label>
          <label className="field">
            <span>Message <span className="hint">{PROMPTS[form.category]}</span></span>
            <textarea className="textarea" required maxLength={10000} value={form.body} onChange={update('body')} style={{ minHeight: 220 }} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="btn-row">
            <button className="btn btn-blue" disabled={busy || form.title.trim().length < 3 || !form.body.trim()}>{busy ? 'Publishing…' : 'Publish discussion'}</button>
            <Link className="btn btn-ghost" to="/community">Cancel</Link>
          </div>
          <p className="small muted" style={{ margin: 0 }}>Everything you post is public. Follow the <Link to="/about#community-rules">community rules</Link>.</p>
        </form>
      </div>
    </div>
  );
}
