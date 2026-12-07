import { useEffect, useState } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
export function useChats(uid) {
  const [state, setState] = useState({ chats: [], loading: true, error: null });
  useEffect(() => {
    if (!uid) return;
    const q = query(collection(db, 'chats'), where('participants', 'array-contains', uid), orderBy('updatedAt', 'desc'), limit(50));
    return onSnapshot(q, { includeMetadataChanges: false },
      (s) => setState({ chats: s.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) })), loading: false, error: null }),
      (error) => setState((x) => ({ ...x, loading: false, error })));
  }, [uid]);
  return state;
}
