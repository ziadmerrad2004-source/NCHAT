import { useEffect, useRef, useState, useCallback } from 'react';
import { collection, query, orderBy, limit, onSnapshot, doc, setDoc, arrayUnion } from 'firebase/firestore';
import { getToken, deleteToken } from 'firebase/messaging';
import { db, firebaseConfig, getMessagingIfSupported } from '../firebase';

export function useNotifications(uid, { activeChatId, onToast }) {
  const [items, setItems] = useState([]);
  const [token, setToken] = useState(null);
  const [perm, setPerm] = useState(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);
  const activeRef = useRef(activeChatId); activeRef.current = activeChatId;
  const toastRef = useRef(onToast); toastRef.current = onToast;

  useEffect(() => {
    if (!uid) return;
    let first = true;
    const q = query(collection(db, 'users', uid, 'notifications'), orderBy('createdAt', 'desc'), limit(30));
    return onSnapshot(q, (s) => {
      setItems(s.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) })));
      if (!first) s.docChanges().forEach((c) => {
        const n = c.doc.data();
        if (c.type === 'added' && !c.doc.metadata.hasPendingWrites && n.chatId !== activeRef.current && !n.read) toastRef.current(n);
      });
      first = false;
    }, () => {});
  }, [uid]);

  const register = useCallback(async () => {
    const messaging = await getMessagingIfSupported();
    if (!messaging || !('serviceWorker' in navigator)) { setPerm('unsupported'); return false; }
    const qs = new URLSearchParams({ apiKey: firebaseConfig.apiKey, authDomain: firebaseConfig.authDomain, projectId: firebaseConfig.projectId, messagingSenderId: firebaseConfig.messagingSenderId, appId: firebaseConfig.appId });
    const reg = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${qs}`);
    const t = await getToken(messaging, { vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY, serviceWorkerRegistration: reg });
    if (!t) return false;
    await setDoc(doc(db, 'users', uid, 'private', 'fcm'), { tokens: arrayUnion(t) }, { merge: true });
    setToken(t); return true;
  }, [uid]);

  // already granted earlier -> silently refresh the token
  useEffect(() => { if (uid && perm === 'granted') register().catch(() => {}); }, [uid, perm, register]);

  // Permission is requested only from an explicit user click
  const enable = useCallback(async () => {
    if (typeof Notification === 'undefined') { setPerm('unsupported'); return false; }
    const p = await Notification.requestPermission(); setPerm(p);
    if (p !== 'granted') return false;
    return register();
  }, [register]);

  return { items, unread: items.filter((i) => !i.read).length, perm, token, enable };
}
export async function dropToken() { const m = await getMessagingIfSupported(); if (m) await deleteToken(m).catch(() => {}); }
