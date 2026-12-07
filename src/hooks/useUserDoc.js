import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
export function useUserDoc(uid) {
  const [u, setU] = useState(null);
  useEffect(() => { if (!uid) return; return onSnapshot(doc(db, 'users', uid), (s) => setU(s.exists() ? s.data() : null)); }, [uid]);
  return uid ? u : null;
}
export function useNow(ms = 30000) {
  const [n, setN] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setN(Date.now()), ms); return () => clearInterval(i); }, [ms]);
  return n;
}
