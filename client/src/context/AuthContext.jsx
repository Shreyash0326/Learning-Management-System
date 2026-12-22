import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, setAccessToken } from '../api/client.js';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    api.post('/auth/refresh').then(session => { setAccessToken(session.accessToken); setUser(session.user); }).catch(() => {}).finally(() => setReady(true));
  }, []);
  async function login(email, password) { const session = await api.post('/auth/login', { email, password }); setAccessToken(session.accessToken); setUser(session.user); }
  async function signup(name, email, password) { const session = await api.post('/auth/signup', { name, email, password }); setAccessToken(session.accessToken); setUser(session.user); }
  async function logout() { try { await api.post('/auth/logout'); } finally { setAccessToken(null); setUser(null); } }
  const value = useMemo(() => ({ user, ready, login, signup, logout }), [user, ready]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
