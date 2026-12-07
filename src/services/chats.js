import { doc, collection, writeBatch, serverTimestamp, increment, updateDoc, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { chatIdOf } from '../utils/format';

export async function sendMessage(me, other, rawText) {
  const text = rawText.trim();
  if (!text || text.length > 2000) return;
  const id = crypto.randomUUID(); // client-generated id: a retried write can never create a duplicate
  const chatId = chatIdOf(me, other);
  const batch = writeBatch(db);
  batch.set(doc(db, 'chats', chatId, 'messages', id), {
    senderId: me, recipientId: other, text, createdAt: serverTimestamp(), status: 'sent',
  });
  batch.set(doc(db, 'chats', chatId), {
    participants: [me, other].sort(),
    updatedAt: serverTimestamp(),
    lastMessage: { text: text.slice(0, 120), senderId: me, createdAt: serverTimestamp() },
    unread: { [me]: 0, [other]: increment(1) },
  }, { merge: true });
  await batch.commit();
}

// Recipient opened the conversation: read receipts + reset own counter
export async function markRead(chatId, me, messageIds) {
  const batch = writeBatch(db);
  messageIds.slice(0, 400).forEach((id) => batch.update(doc(db, 'chats', chatId, 'messages', id), { status: 'read' }));
  batch.update(doc(db, 'chats', chatId), { [`unread.${me}`]: 0 });
  await batch.commit();
}
export async function markDelivered(docs) {
  const batch = writeBatch(db);
  docs.slice(0, 400).forEach((d) => batch.update(d.ref, { status: 'delivered' }));
  await batch.commit();
}
export async function markChatNotificationsRead(me, chatId) {
  const snap = await getDocs(query(collection(db, 'users', me, 'notifications'), where('chatId', '==', chatId), where('read', '==', false)));
  if (snap.empty) return;
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.update(d.ref, { read: true }));
  await batch.commit();
}
export const markNotificationRead = (me, id) => updateDoc(doc(db, 'users', me, 'notifications', id), { read: true });
