import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogOut, Shield } from 'lucide-react';
import { api } from '../lib/api';
import { sortedCountries } from '../lib/taxonomy';
import { useAsync, useTitle, Avatar } from '../components/ui';
import { useAuth, useToast } from '../components/providers';
import { SignInPrompt } from './Auth';
import { Contributions } from './Person';

export default function Account() {
  useTitle('Your account');
  const { user, ready, refresh, isModerator } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const contrib = useAsync(() => (user ? api.profiles.contributions(user.id) : null), [user?.id]);

  useEffect(() => {
    if (user?.profile) {
      const p = user.profile;
      setForm({ display_name: p.display_name || '', country: p.country || '', organisation: p.organisation || '', bio: p.bio || '' });
    }
  }, [user]);

  if (!ready) return null;
  if (!user) return <SignInPrompt what="see your account" />;
  const resetMode = params.get('reset') === '1';
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.profiles.update({ ...form, display_name: form.display_name.trim() });
      await refresh();
      toast('Profile saved');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (password.length < 8) { toast('Use at least 8 characters.', 'error'); return; }
    try {
      await api.auth.updatePassword(password);
      setPassword('');
      toast('Password changed');
      if (resetMode) navigate('/account', { replace: true });
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const signOut = async () => {
    await api.auth.signOut();
    toast('Signed out');
    navigate('/');
  };

  return (
    <div className="page">
      <div className="wrap" style={{ maxWidth: 980 }}>
        <header className="page-head">
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Avatar profile={user.profile} size="lg" />
            <div>
              <h1 style={{ margin: 0 }}>{user.profile?.display_name}</h1>
              <p className="small" style={{ fontSize: 'var(--step--1)' }}>{user.email}{isModerator ? ', moderator' : ''}</p>
            </div>
          </div>
          <div className="btn-row">
            <Link className="btn btn-ghost" to={`/people/${user.id}`}>View public profile</Link>
            {isModerator && <Link className="btn btn-ghost" to="/moderation"><Shield aria-hidden="true" />Moderation</Link>}
            <button type="button" className="btn btn-quiet" onClick={signOut}><LogOut aria-hidden="true" />Sign out</button>
          </div>
        </header>

        {resetMode && (
          <form onSubmit={changePassword} className="panel form-grid" style={{ marginBottom: '1.5rem', borderColor: 'var(--blue)' }}>
            <h2 style={{ margin: 0 }}>Choose a new password</h2>
            <label className="field"><span>New password</span><input className="input" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <button className="btn btn-blue" style={{ justifySelf: 'start' }}>Save new password</button>
          </form>
        )}

        <div className="two-col" style={{ gap: '1.5rem' }}>
          {form && (
            <form onSubmit={save} className="panel form-grid">
              <h2 style={{ margin: 0 }}>Public profile</h2>
              <label className="field"><span>Name</span><input className="input" required maxLength={60} value={form.display_name} onChange={update('display_name')} /></label>
              <label className="field">
                <span>Country</span>
                <select className="select" value={form.country} onChange={update('country')}>
                  <option value="">Not shown</option>
                  {sortedCountries().map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
              </label>
              <label className="field"><span>Organisation</span><input className="input" maxLength={120} value={form.organisation} onChange={update('organisation')} /></label>
              <label className="field"><span>About you <span className="hint">What you do, what you can help with</span></span><textarea className="textarea" maxLength={500} value={form.bio} onChange={update('bio')} style={{ minHeight: 100 }} /></label>
              <button className="btn" disabled={busy} style={{ justifySelf: 'start' }}>{busy ? 'Saving…' : 'Save profile'}</button>
            </form>
          )}
          <div className="form-grid" style={{ alignContent: 'start' }}>
            <div className="panel">
              <h2>Your contributions</h2>
              {contrib.data ? <Contributions data={contrib.data} own /> : <p className="muted">Loading…</p>}
            </div>
            {!resetMode && (
              <form onSubmit={changePassword} className="panel form-grid">
                <h2 style={{ margin: 0 }}>Change password</h2>
                <label className="field"><span>New password</span><input className="input" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
                <button className="btn btn-ghost" disabled={password.length < 8} style={{ justifySelf: 'start' }}>Change password</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
