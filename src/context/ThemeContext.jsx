import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { updateProfile } from '../services/users';
import { textOnAccent } from '../utils/format';

const Ctx = createContext(null);
export const useTheme = () => useContext(Ctx);
export const ACCENTS = ['#4f7cff', '#7c5cff', '#e0457b', '#f08a24', '#1fa971', '#14a3c7'];

export function ThemeProvider({ children }) {
  const { uid, profile } = useAuth();
  const [theme, setThemeState] = useState(localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const [accent, setAccentState] = useState(localStorage.getItem('accent') || ACCENTS[0]);

  useEffect(() => {
    const r = document.documentElement;
    r.dataset.theme = theme;
    r.style.setProperty('--accent', accent);
    r.style.setProperty('--on-accent', textOnAccent(accent));
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#0f1115' : '#ffffff');
  }, [theme, accent]);

  // adopt saved preferences once per login (cross-device)
  const [adopted, setAdopted] = useState(null);
  useEffect(() => {
    if (!uid || !profile || adopted === uid) return;
    setAdopted(uid);
    if (profile.theme) { setThemeState(profile.theme); localStorage.setItem('theme', profile.theme); }
    if (profile.accent) { setAccentState(profile.accent); localStorage.setItem('accent', profile.accent); }
  }, [uid, profile, adopted]);

  const setTheme = useCallback((v) => { setThemeState(v); localStorage.setItem('theme', v); uid && updateProfile(uid, { theme: v }).catch(() => {}); }, [uid]);
  const setAccent = useCallback((v) => { setAccentState(v); localStorage.setItem('accent', v); uid && updateProfile(uid, { accent: v }).catch(() => {}); }, [uid]);
  return <Ctx.Provider value={{ theme, accent, setTheme, setAccent }}>{children}</Ctx.Provider>;
}
