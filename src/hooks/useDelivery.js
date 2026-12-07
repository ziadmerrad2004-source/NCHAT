import { useEffect } from 'react';
import { collectionGroup, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { markDelivered } from '../services/chats';
// Any message addressed to me that is still "sent" becomes "delivered" as soon as my client receives it.
export function useDelivery(uid) {
  useEffect(() => {
    if (!uid) return;
    const q = query(collectionGroup(db, 'messages'), where('recipientId', '==', uid), where('status', '==', 'sent'));
    return onSnapshot(q, (s) => {
      const fresh = s.docs.filter((d) => !d.metadata.hasPendingWrites);
      if (fresh.length) markDelivered(fresh).catch(() => {});
    }, () => {});
  }, [uid]);
}
