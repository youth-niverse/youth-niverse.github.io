import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UploadCloud, FileCheck2, Link2 } from 'lucide-react';
import { api } from '../lib/api';
import { RESOURCE_KINDS, TOPIC_SUGGESTIONS, sortedLanguages, mimeFor, UPLOAD_TYPES, MAX_RESOURCE_BYTES } from '../lib/taxonomy';
import { fileSize, parseTags, safeHttpsUrl } from '../lib/format';
import { useTitle, Crumb } from '../components/ui';
import { useAuth, useToast } from '../components/providers';
import { SignInPrompt } from './Auth';

export default function ResourceNew() {
  useTitle('Share a resource');
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const fileInput = useRef(null);
  const [mode, setMode] = useState('file');
  const [file, setFile] = useState(null);
  const [over, setOver] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', kind: 'activity', language: 'en', topics: '', external_url: '' });
  const [rights, setRights] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!ready) return null;
  if (!user) return <SignInPrompt what="share a resource" />;

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const pick = (f) => {
    setError('');
    if (!f) return;
    const type = mimeFor(f);
    if (!type) { setError(`This file type is not supported. Use one of: ${Object.keys(UPLOAD_TYPES).join(', ')}.`); return; }
    if (f.size > MAX_RESOURCE_BYTES) { setError(`This file is ${fileSize(f.size)}. The limit is ${fileSize(MAX_RESOURCE_BYTES)}. Share large videos as a link instead.`); return; }
    const typed = f.type === type ? f : new File([f], f.name, { type });
    setFile(typed);
    if (!form.title) setForm((x) => ({ ...x, title: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 160) }));
  };

  const addTopic = (t) => {
    const current = parseTags(form.topics);
    if (!current.includes(t)) setForm((f) => ({ ...f, topics: [...current, t].join(', ') }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'file' && !file) { setError('Choose a file to upload, or switch to sharing a link.'); return; }
    const link = mode === 'link' ? safeHttpsUrl(form.external_url.trim()) : null;
    if (mode === 'link' && !link) { setError('Enter a full link that starts with https://'); return; }
    setBusy(true);
    try {
      const created = await api.resources.create({
        title: form.title.trim(), description: form.description.trim(), kind: form.kind, language: form.language,
        topics: parseTags(form.topics), external_url: link, file: mode === 'file' ? file : null,
      });
      toast('Resource published');
      navigate(`/resources/${created.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="wrap" style={{ maxWidth: 760 }}>
        <Crumb to="/resources">All resources</Crumb>
        <h1>Share a resource</h1>
        <p className="muted" style={{ fontSize: 'var(--step-1)' }}>Upload something you made or link to something useful. It will be public and free to download.</p>

        <form onSubmit={submit} className="form-grid" style={{ marginTop: '2rem' }} noValidate>
          <div className="segmented" role="group" aria-label="What are you sharing?" style={{ justifySelf: 'start' }}>
            <button type="button" aria-pressed={mode === 'file'} onClick={() => setMode('file')}>Upload a file</button>
            <button type="button" aria-pressed={mode === 'link'} onClick={() => setMode('link')}>Share a link</button>
          </div>

          {mode === 'file' ? (
            <div
              className={`dropzone ${over ? 'over' : ''}`}
              role="button" tabIndex={0}
              onClick={() => fileInput.current?.click()}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), fileInput.current?.click())}
              onDragOver={(e) => { e.preventDefault(); setOver(true); }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files?.[0]); }}
            >
              {file ? <FileCheck2 size={32} aria-hidden="true" /> : <UploadCloud size={32} aria-hidden="true" />}
              {file ? (
                <p style={{ margin: 0 }}><strong>{file.name}</strong> ({fileSize(file.size)})<br /><span className="small muted">Click to choose another file</span></p>
              ) : (
                <p style={{ margin: 0 }}><strong>Drop a file here or click to choose</strong><br /><span className="small muted">PDF, Word, PowerPoint, Excel, OpenDocument, images, audio, video or ZIP. Up to {fileSize(MAX_RESOURCE_BYTES)}.</span></p>
              )}
              <input ref={fileInput} type="file" hidden accept={Object.keys(UPLOAD_TYPES).map((x) => `.${x}`).join(',')} onChange={(e) => pick(e.target.files?.[0])} />
            </div>
          ) : (
            <label className="field">
              <span>Link <span className="hint">(for example a video, a website or a shared folder)</span></span>
              <div style={{ position: 'relative' }}>
                <input className="input" type="url" inputMode="url" placeholder="https://" value={form.external_url} onChange={update('external_url')} style={{ paddingLeft: '2.4rem' }} />
                <Link2 aria-hidden="true" style={{ position: 'absolute', left: '.8rem', top: '50%', transform: 'translateY(-50%)', width: 18, color: 'var(--ink-3)' }} />
              </div>
            </label>
          )}

          <label className="field">
            <span>Title</span>
            <input className="input" required minLength={3} maxLength={160} value={form.title} onChange={update('title')} />
          </label>
          <label className="field">
            <span>Description <span className="hint">What is it, who is it for, how did you use it?</span></span>
            <textarea className="textarea" maxLength={4000} value={form.description} onChange={update('description')} />
          </label>
          <div className="form-grid two">
            <label className="field">
              <span>Type</span>
              <select className="select" value={form.kind} onChange={update('kind')}>
                {RESOURCE_KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Language</span>
              <select className="select" value={form.language} onChange={update('language')}>
                {sortedLanguages().map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
              </select>
            </label>
          </div>
          <div className="field">
            <label className="field">
              <span>Topics <span className="hint">Separate with commas, up to 8</span></span>
              <input className="input" value={form.topics} onChange={update('topics')} placeholder="Media literacy, Inclusion" />
            </label>
            <div className="chips" aria-label="Suggested topics">
              {TOPIC_SUGGESTIONS.map((t) => <button type="button" key={t} className="chip-btn" onClick={() => addTopic(t)}>+ {t}</button>)}
            </div>
          </div>
          <label className="check">
            <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} />
            <span>I made this or have the right to share it, and it contains no personal data of participants (names, photos, contact details) without their consent.</span>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="btn-row">
            <button className="btn btn-blue" disabled={busy || !rights || form.title.trim().length < 3}>
              {busy ? (mode === 'file' ? 'Uploading…' : 'Publishing…') : 'Publish resource'}
            </button>
            <Link to="/resources" className="btn btn-ghost">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
