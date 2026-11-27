import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../lib/api';

const AuthContext = createContext(null);
const ToastContext = createContext(() => {});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let alive = true;
    api.auth.getUser().then((u) => { if (alive) { setUser(u); setReady(true); } }).catch(() => alive && setReady(true));
    const off = api.auth.onChange((u, event) => {
      if (!alive) return;
      setUser(u);
      setReady(true);
      // Email links (confirm sign-up, reset password) come back with ?code=... in the URL.
      const params = new URLSearchParams(window.location.search);
      const recovery = event === 'PASSWORD_RECOVERY' || params.get('recovery') === '1';
      if (u && (params.has('code') || params.has('recovery'))) {
        window.history.replaceState(null, '', window.location.pathname + window.location.hash);
      }
      if (u && recovery) navigate('/account?reset=1');
    });
    return () => { alive = false; off(); };
  }, [navigate]);

  const refresh = useCallback(async () => setUser(await api.auth.getUser()), []);
  const value = useMemo(() => ({
    user, ready, refresh,
    isModerator: ['admin', 'moderator'].includes(user?.profile?.role),
  }), [user, ready, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

// Returns a function that runs `action` if signed in, otherwise sends the visitor to sign in.
export function useRequireAuth() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  return useCallback((action) => {
    if (user) return action?.();
    navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
    return undefined;
  }, [user, navigate, location]);
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const id = useRef(0);
  const push = useCallback((message, type = 'ok') => {
    const t = { id: ++id.current, message, type };
    setToasts((all) => [...all, t]);
    setTimeout(() => setToasts((all) => all.filter((x) => x.id !== t.id)), type === 'error' ? 6000 : 3500);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type === 'error' ? 'error' : ''}`}>
            {t.type === 'error' ? <AlertCircle aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
