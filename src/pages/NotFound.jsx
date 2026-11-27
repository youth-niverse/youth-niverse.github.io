import { Link } from 'react-router-dom';
import { useTitle } from '../components/ui';

export default function NotFound() {
  useTitle('Page not found');
  return (
    <div className="page">
      <div className="wrap" style={{ maxWidth: 640, textAlign: 'center' }}>
        <div className="note" style={{ '--c': 'var(--pink)', '--r': '-3deg', maxWidth: 260, margin: '0 auto 2rem', animation: 'none' }}>
          <span className="note-title">This sticky note fell off the wall.</span>
        </div>
        <h1>Page not found</h1>
        <p className="muted">The link may be old, or the content was removed.</p>
        <Link to="/" className="btn btn-blue">Go to the homepage</Link>
      </div>
    </div>
  );
}
