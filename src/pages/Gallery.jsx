import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ImagePlus, ChevronLeft, ChevronRight, X, UploadCloud } from 'lucide-react';
import { api } from '../lib/api';
import { compressImage, fullDate, plural } from '../lib/format';
import { MAX_PHOTO_BYTES } from '../lib/taxonomy';
import { useAsync, useTitle, PageHead, Loading, ErrorBox, Empty, Dialog, AuthorName } from '../components/ui';
import { DeleteButton, ReportButton } from '../components/ContentActions';
import { useAuth, useRequireAuth, useToast } from '../components/providers';

function Lightbox({ photos, index, onClose, onIndex, onDeleted }) {
  const p = photos[index];
  const prev = useCallback(() => onIndex((index - 1 + photos.length) % photos.length), [index, photos.length, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % photos.length), [index, photos.length, onIndex]);
  const closeRef = useRef(null);
  useEffect(() => {
    const prevFocus = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prevFocus?.focus?.(); };
  }, [onClose, prev, next]);
  if (!p) return null;
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={p.caption || 'Photo'}>
      <div className="lightbox-top">
        <span className="small">{index + 1} / {photos.length}{p.album ? `, ${p.album}` : ''}</span>
        <div className="btn-row">
          <DeleteButton authorId={p.author_id} onDelete={async () => { await api.photos.remove(p); onDeleted(p.id); }} />
          <button ref={closeRef} type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X /></button>
        </div>
      </div>
      <div className="lightbox-stage">
        {photos.length > 1 && <button type="button" className="icon-btn nav-prev" onClick={prev} aria-label="Previous photo"><ChevronLeft /></button>}
        <img src={p.url} alt={p.caption || `Photo from ${p.album}`} />
        {photos.length > 1 && <button type="button" className="icon-btn nav-next" onClick={next} aria-label="Next photo"><ChevronRight /></button>}
      </div>
      <div className="lightbox-cap">
        {p.caption && <p style={{ margin: '0 0 .25rem', color: '#fff' }}>{p.caption}</p>}
        <span className="small">Added by <AuthorName profile={p.author} />, {fullDate(p.created_at)}</span>
      </div>
    </div>
  );
}

function UploadDialog({ albums, onClose, onUploaded }) {
  const [files, setFiles] = useState([]);
  const [album, setAlbum] = useState(albums[0] || '');
  const [caption, setCaption] = useState('');
  const [consent, setConsent] = useState(false);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const input = useRef(null);
  const toast = useToast();

  const choose = (list) => {
    setError('');
    const picked = [...(list || [])].filter((f) => /^image\/(jpeg|png|webp|gif)$/.test(f.type));
    if (list?.length && !picked.length) setError('Choose JPG, PNG, WebP or GIF images. iPhone HEIC photos: export them as JPG first.');
    setFiles(picked.slice(0, 20));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const done = [];
    try {
      for (let i = 0; i < files.length; i++) {
        setProgress(`Uploading ${i + 1} of ${files.length}…`);
        const { blob, width, height } = await compressImage(files[i]);
        if (blob.size > MAX_PHOTO_BYTES) throw new Error(`${files[i].name} is larger than 10 MB even after resizing.`);
        done.push(await api.photos.upload({ blob, album: album.trim(), caption: caption.trim(), width, height, name: files[i].name }));
      }
      toast(`${plural(done.length, 'photo')} added`);
      onUploaded(done);
    } catch (err) {
      if (done.length) onUploaded(done, true);
      setError(err.message);
      setProgress(null);
    }
  };

  return (
    <Dialog title="Add photos" onClose={onClose} labelledBy="upload-title">
      <form onSubmit={submit} className="form-grid">
        <div className="dropzone" role="button" tabIndex={0} onClick={() => input.current?.click()}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), input.current?.click())}
          onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); choose(e.dataTransfer.files); }}>
          <UploadCloud size={30} aria-hidden="true" />
          <p style={{ margin: 0 }}><strong>{files.length ? plural(files.length, 'photo') + ' selected' : 'Choose photos'}</strong><br /><span className="small muted">Up to 20 at once. Large photos are resized automatically.</span></p>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={(e) => choose(e.target.files)} />
        </div>
        <label className="field">
          <span>Album <span className="hint">For example the activity, place and year</span></span>
          <input className="input" required maxLength={80} list="album-list" value={album} onChange={(e) => setAlbum(e.target.value)} placeholder="Youth exchange, Skopje 2026" />
          <datalist id="album-list">{albums.map((a) => <option key={a} value={a} />)}</datalist>
        </label>
        <label className="field">
          <span>Caption <span className="hint">Optional, used for all selected photos</span></span>
          <input className="input" maxLength={300} value={caption} onChange={(e) => setCaption(e.target.value)} />
        </label>
        <label className="check">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>Everyone who can be recognised in these photos agreed to have them published (for minors: their parent or guardian).</span>
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="btn-row">
          <button className="btn btn-blue" disabled={!files.length || !album.trim() || !consent || Boolean(progress)}>{progress || 'Upload photos'}</button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}

export default function Gallery() {
  useTitle('Gallery');
  const [params, setParams] = useSearchParams();
  const album = params.get('album') || '';
  const { user } = useAuth();
  const requireAuth = useRequireAuth();
  const { data, loading, error, reload, setData } = useAsync(() => api.photos.list(), []);
  const [open, setOpen] = useState(null);
  const uploading = params.get('upload') === '1' && Boolean(user);

  useEffect(() => {
    if (params.get('upload') === '1' && !user) requireAuth();
  }, [params, user, requireAuth]);

  const albums = [...new Set((data || []).map((p) => p.album))];
  const shown = (data || []).filter((p) => !album || p.album === album);
  const setParam = (k, v) => {
    const n = new URLSearchParams(params);
    if (v) n.set(k, v); else n.delete(k);
    setParams(n, { replace: true });
  };

  return (
    <div className="page">
      <div className="wrap">
        <PageHead title="Gallery" lead="Photos and memories from the mobility and project activities. Add yours from new exchanges and trainings.">
          <button type="button" className="btn btn-blue" onClick={() => requireAuth(() => setParam('upload', '1'))}><ImagePlus aria-hidden="true" />Add photos</button>
        </PageHead>
        {albums.length > 1 && (
          <div className="albums" role="group" aria-label="Albums">
            <button type="button" className="chip-btn" aria-pressed={!album} onClick={() => setParam('album', '')}>All photos</button>
            {albums.map((a) => <button type="button" key={a} className="chip-btn" aria-pressed={album === a} onClick={() => setParam('album', a)}>{a}</button>)}
          </div>
        )}
        {loading && !data && <Loading rows={2} />}
        {error && <ErrorBox error={error} retry={reload} />}
        {data && (shown.length ? (
          <div className="masonry">
            {shown.map((p, i) => (
              <figure key={p.id}>
                <button type="button" onClick={() => setOpen(i)} aria-label={`Open photo${p.caption ? `: ${p.caption}` : ''}`}>
                  <img src={p.url} alt={p.caption || `Photo from ${p.album}`} loading="lazy" width={p.width || undefined} height={p.height || undefined} />
                </button>
                {(p.caption || p.album) && (
                  <figcaption>
                    {p.caption && <strong>{p.caption}</strong>}
                    {p.album}
                  </figcaption>
                )}
                <div className="no-print" style={{ padding: '0 .5rem .5rem' }}><ReportButton type="photo" id={p.id} /></div>
              </figure>
            ))}
          </div>
        ) : (
          <Empty title="No photos yet" action={<button type="button" className="btn btn-blue" onClick={() => requireAuth(() => setParam('upload', '1'))}>Add the first photos</button>}>
            Share moments from your exchanges, trainings and project activities.
          </Empty>
        ))}
      </div>
      {open !== null && shown[open] && (
        <Lightbox photos={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)}
          onDeleted={(id) => { setData((all) => all.filter((x) => x.id !== id)); setOpen(null); }} />
      )}
      {uploading && (
        <UploadDialog albums={albums} onClose={() => setParam('upload', '')}
          onUploaded={(added, partial) => {
            setData((all) => [...added, ...(all || [])]);
            if (!partial) setParam('upload', '');
          }} />
      )}
    </div>
  );
}
