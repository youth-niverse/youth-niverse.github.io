import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, FolderOpen, BookOpen, Sparkles, MessagesSquare, Images, Info, LogIn, Shield, Handshake, ExternalLink } from 'lucide-react';
import { EuFunding } from './Project';
import { Brand, Avatar } from './ui';
import { useAuth } from './providers';
import { api } from '../lib/api';
import { config } from '../lib/config';

export const NAV = [
  { to: '/resources', label: 'Resources', icon: FolderOpen },
  { to: '/guide', label: 'Guide', icon: BookOpen },
  { to: '/tools', label: 'AI tools', icon: Sparkles },
  { to: '/community', label: 'Community', icon: MessagesSquare },
  { to: '/gallery', label: 'Gallery', icon: Images },
  { to: '/project', label: 'Project', icon: Handshake },
  { to: '/about', label: 'About', icon: Info },
];

function DemoBanner() {
  if (api.mode !== 'demo') return null;
  const reset = () => {
    if (window.confirm('Delete everything you added in this browser and restore the starter content?')) {
      api.resetDemo();
      window.location.reload();
    }
  };
  return (
    <div className="demo-banner">
      <div className="wrap">
        <span><strong>Preview mode:</strong> what you add is saved only in this browser until the shared database is connected.</span>
        <button type="button" onClick={reset}>Reset preview data</button>
      </div>
    </div>
  );
}

function Header() {
  const { user, isModerator } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Brand />
        <nav className="main-nav" aria-label="Main">
          {NAV.map((n) => <NavLink key={n.to} to={n.to}>{n.label}</NavLink>)}
        </nav>
        <div className="header-actions">
          {user ? (
            <Link to="/account" className="account-chip" aria-label="Your account">
              <Avatar profile={user.profile} />
              <span>{user.profile?.display_name?.split(' ')[0] || 'Account'}</span>
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-quiet">Sign in</Link>
              <Link to="/join" className="btn btn-blue btn-join">Join</Link>
            </>
          )}
          <button type="button" className="icon-btn menu-toggle" aria-expanded={open} aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" className="mobile-nav" aria-label="Main">
          <div className="wrap">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to}><Icon aria-hidden="true" />{label}</NavLink>
            ))}
            {isModerator && <NavLink to="/moderation"><Shield aria-hidden="true" />Moderation</NavLink>}
            {!user && (
              <div className="mobile-account">
                <Link to="/login" className="btn btn-ghost"><LogIn aria-hidden="true" />Sign in</Link>
                <Link to="/join" className="btn btn-blue">Join for free</Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const { isModerator } = useAuth();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand />
            <p>{config.tagline}. Made by youth workers from different countries, built with the help of AI, open for everyone who works with young people.</p>
          </div>
          <div>
            <h2>Explore</h2>
            <ul>
              {NAV.slice(0, 5).map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
            </ul>
          </div>
          <div>
            <h2>Take part</h2>
            <ul>
              <li><Link to="/resources/new">Share a resource</Link></li>
              <li><Link to="/tools/new">Add an AI tool</Link></li>
              <li><Link to="/community/new">Start a discussion</Link></li>
              <li><Link to="/gallery?upload=1">Add photos</Link></li>
            </ul>
          </div>
          <div>
            <h2>The platform</h2>
            <ul>
              <li><Link to="/project">The project and partners</Link></li>
              <li><Link to="/about">About the platform</Link></li>
              <li><Link to="/about#built-with-ai">How we built it with AI</Link></li>
              <li><Link to="/about#community-rules">Community rules</Link></li>
              {isModerator && <li><Link to="/moderation">Moderation</Link></li>}
              {config.contactEmail && <li><a href={`mailto:${config.contactEmail}`}>Contact</a></li>}
            </ul>
          </div>
        </div>
        <EuFunding />
        <div className="footer-bottom">
          <span>Content shared by members is licensed by its authors. Starter materials: CC BY-SA 4.0.</span>
          <span className="footer-credit">
            <span>{config.siteName}, {new Date().getFullYear()}</span>
            {config.credit && (
              <a href={config.credit.url} target="_blank" rel="noopener noreferrer">
                Website by <strong>{config.credit.name}</strong>
                <span className="credit-pill">{config.credit.label || 'Profile'}<ExternalLink aria-hidden="true" /></span>
              </a>
            )}
          </span>
        </div>
      </div>
    </footer>
  );
}

export default function Layout() {
  const location = useLocation();
  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
  }, [location.pathname]);
  return (
    <>
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <DemoBanner />
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
