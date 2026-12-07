/* Firebase config is passed via query string by the app when registering this worker. */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

const p = new URL(self.location.href).searchParams;
firebase.initializeApp({
  apiKey: p.get('apiKey'), authDomain: p.get('authDomain'), projectId: p.get('projectId'),
  messagingSenderId: p.get('messagingSenderId'), appId: p.get('appId'),
});
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const d = payload.data || {};
  self.registration.showNotification(d.title || 'Chat', {
    body: d.body, tag: d.tag || d.chatId, renotify: true, data: { chatId: d.chatId },
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const chatId = event.notification.data && event.notification.data.chatId;
  const url = '/?chat=' + encodeURIComponent(chatId || '');
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) {
      if ('focus' in c) { c.postMessage({ type: 'OPEN_CHAT', chatId }); return c.focus(); }
    }
    return clients.openWindow(url);
  }));
});
