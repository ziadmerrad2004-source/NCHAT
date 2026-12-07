import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import i18n from '../i18n';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined);   // undefined = still resolving the persisted session
  const [profile, setProfile] = useState(null);

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); if (!u) setProfile(null); }), []);

  useEffect(() => {
    if (!user) return;
    let first = true;
    return onSnapshot(doc(db, 'users', user.uid), (s) => {
      if (!s.exists()) return;
      const p = s.data(); setProfile(p);
      if (first) { first = false; if (p.language && p.language !== i18n.resolvedLanguage) i18n.changeLanguage(p.language); } // sync language across devices
    });
  }, [user]);

  // Presence: heartbeat + visibility + pagehide
  useEffect(() => {
    if (!user) return;
    const ref = doc(db, 'users', user.uid);
    const set = (online) => updateDoc(ref, { online, lastSeen: serverTimestamp() }).catch(() => {});
    set(true);
    const beat = setInterval(() => document.visibilityState === 'visible' && set(true), 60000);
    const vis = () => set(document.visibilityState === 'visible');
    const off = () => set(false);
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('pagehide', off);
    return () => { clearInterval(beat); document.removeEventListener('visibilitychange', vis); window.removeEventListener('pagehide', off); };
  }, [user]);

  return <Ctx.Provider value={{ user, uid: user && user.uid, profile }}>{children}</Ctx.Provider>;
}
