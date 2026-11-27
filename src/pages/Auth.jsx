import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { config } from '../lib/config';
import { sortedCountries } from '../lib/taxonomy';
import { useTitle } from '../components/ui';
import { useAuth, useToast } from '../components/providers';

function safeNext(next) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
}

function Aside() {
  return (
    <div className="auth-aside">
      <div className="note" style={{ '--c': 'var(--sun)', '--r': '-2deg' }}>
        <span className="note-kind">Why join</span>
        <span className="note-title">Upload your materials, add AI tools, vote, and talk with youth workers in other countries.</span>
      </div>
      <div className="note" style={{ '--c': 'var(--mint)', '--r': '1.5deg', marginLeft: '3rem' }}>
        <span className="note-kind">Free</span>
        <span className="note-title">No fees, no ads. Reading and downloading never needs an account.</span>
      </div>
    </div>
  );
}

export function SignInPrompt({ what }) {
  return (
    <div className="page">
      <div className="wrap" style={{ maxWidth: 640 }}>
        <div className="empty">
          <h3>Sign in to {what}</h3>
          <p>Membership is free for everyone who works with young people.</p>
          <div className="btn-row" style={{ justifyContent: 'center' }}>
            <Link className="btn btn-blue" to={`/login?next=${encodeURIComponent(window.location.hash.slice(1) || '/')}`}>Sign in</Link>
            <Link className="btn btn-ghost" to={`/join?next=${encodeURIComponent(window.location.hash.slice(1) || '/')}`}>Create an account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Login() {
  useTitle('Sign in');
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const { user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (user) navigate(next, { replace: true }); }, [user, next, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.auth.signIn({ email: email.trim(), password });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="wrap auth-shell">
      <div className="auth-card">
        <h1 style={{ fontSize: 'var(--step-3)' }}>Welcome back</h1>
        <form onSubmit={submit} className="form-grid" style={{ marginTop: '1.5rem' }}>
          <label className="field"><span>Email</span><input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label className="field"><span>Password</span><input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-blue" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <p className="small" style={{ margin: 0 }}><Link to="/forgot">Forgot your password?</Link></p>
          <p className="small muted" style={{ margin: 0 }}>New here? <Link to={`/join?next=${encodeURIComponent(next)}`}>Create a free account</Link></p>
        </form>
      </div>
      <Aside />
    </div>
  );
}

export function Join() {
  useTitle('Join');
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ display_name: '', email: '', password: '', country: '', organisation: '' });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => { if (user && !sent) navigate(next, { replace: true }); }, [user, next, navigate, sent]);
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) { setError('Use a password with at least 8 characters.'); return; }
    setBusy(true);
    try {
      const res = await api.auth.signUp({ ...form, email: form.email.trim(), display_name: form.display_name.trim(), organisation: form.organisation.trim() });
      if (res.needsConfirmation) setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="wrap auth-shell">
        <div className="auth-card">
          <h1 style={{ fontSize: 'var(--step-3)' }}>Check your email</h1>
          <p>We sent a confirmation link to <strong>{form.email}</strong>. Open it to activate your account, then sign in.</p>
          <p className="small muted">No email after a few minutes? Check your spam folder.</p>
          <Link to="/login" className="btn">Go to sign in</Link>
        </div>
        <Aside />
      </div>
    );
  }

  return (
    <div className="wrap auth-shell">
      <div className="auth-card">
        <h1 style={{ fontSize: 'var(--step-3)' }}>Join {config.siteName}</h1>
        <p className="muted">Free for youth workers, trainers, volunteers and anyone working with young people.</p>
        <form onSubmit={submit} className="form-grid" style={{ marginTop: '1rem' }}>
          <label className="field"><span>Your name <span className="hint">Shown publicly next to what you share</span></span><input className="input" required maxLength={60} autoComplete="name" value={form.display_name} onChange={update('display_name')} /></label>
          <div className="form-grid two">
            <label className="field">
              <span>Country</span>
              <select className="select" required value={form.country} onChange={update('country')}>
                <option value="">Choose…</option>
                {sortedCountries().map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
            </label>
            <label className="field"><span>Organisation <span className="hint">Optional</span></span><input className="input" maxLength={120} autoComplete="organization" value={form.organisation} onChange={update('organisation')} /></label>
          </div>
          <label className="field"><span>Email <span className="hint">Never shown publicly</span></span><input className="input" type="email" required autoComplete="email" value={form.email} onChange={update('email')} /></label>
          <label className="field"><span>Password <span className="hint">At least 8 characters</span></span><input className="input" type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={update('password')} /></label>
          <label className="check">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>I will follow the <Link to="/about#community-rules" target="_blank">community rules</Link> and understand that what I post is public.</span>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-blue" disabled={busy || !agree}>{busy ? 'Creating account…' : 'Create account'}</button>
          <p className="small muted" style={{ margin: 0 }}>Already a member? <Link to={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link></p>
        </form>
      </div>
      <Aside />
    </div>
  );
}

export function Forgot() {
  useTitle('Reset password');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.auth.resetPassword(email.trim());
      setDone(true);
      toast('Reset link sent');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="wrap auth-shell">
      <div className="auth-card">
        <h1 style={{ fontSize: 'var(--step-3)' }}>Reset your password</h1>
        {done ? (
          <p>If an account exists for <strong>{email}</strong>, you will receive an email with a link to choose a new password.</p>
        ) : (
          <form onSubmit={submit} className="form-grid" style={{ marginTop: '1rem' }}>
            <label className="field"><span>Email</span><input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="btn btn-blue" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
          </form>
        )}
        <p className="small" style={{ marginTop: '1rem' }}><Link to="/login">Back to sign in</Link></p>
      </div>
      <Aside />
    </div>
  );
}
