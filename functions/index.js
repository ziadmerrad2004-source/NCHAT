const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const admin = require('firebase-admin');
admin.initializeApp();
const db = admin.firestore();

const TITLES = {
  ar: (name) => `رسالة جديدة من ${name}`,
  en: (name) => `New message from ${name}`,
};

// Fires once per message: in-app notification (idempotent doc id) + FCM push in the RECIPIENT's language.
exports.onMessageCreated = onDocumentCreated('chats/{chatId}/messages/{messageId}', async (event) => {
  const snap = event.data;
  if (!snap) return;
  const { chatId, messageId } = event.params;
  const msg = snap.data();
  const { senderId, recipientId, text } = msg;
  if (!senderId || !recipientId || senderId === recipientId) return; // never notify about own messages

  const [senderSnap, recipientSnap, tokensSnap] = await Promise.all([
    db.doc(`users/${senderId}`).get(),
    db.doc(`users/${recipientId}`).get(),
    db.doc(`users/${recipientId}/private/fcm`).get(),
  ]);
  if (!recipientSnap.exists) return;

  const senderName = senderSnap.exists ? senderSnap.data().displayName : '…';
  const lang = recipientSnap.data().language === 'ar' ? 'ar' : 'en';
  const title = TITLES[lang](senderName);
  const body = String(text).slice(0, 140);

  // doc id = messageId -> retries can never create a duplicate notification
  try {
    await db.doc(`users/${recipientId}/notifications/${messageId}`).create({
      chatId, senderId, senderName, text: body, read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  } catch (e) {
    if (e.code === 6) return; // already processed (retry) -> do not push twice
    throw e;
  }

  const tokens = (tokensSnap.exists && tokensSnap.data().tokens) || [];
  if (!tokens.length) return;

  // data-only message: the service worker builds the notification (one per chat via tag)
  const res = await admin.messaging().sendEachForMulticast({
    tokens,
    data: { title, body, chatId, tag: chatId },
    webpush: { headers: { Urgency: 'high' } },
  });

  const dead = [];
  res.responses.forEach((r, i) => {
    const c = r.error && r.error.code;
    if (!r.success && (c === 'messaging/registration-token-not-registered' || c === 'messaging/invalid-registration-token')) dead.push(tokens[i]);
  });
  if (dead.length) await db.doc(`users/${recipientId}/private/fcm`).update({ tokens: admin.firestore.FieldValue.arrayRemove(...dead) });
});
