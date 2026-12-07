# Real-time Chat (React + Vite + Firebase)

Text-only 1:1 messaging. Auth, Firestore listeners, FCM push, AR/EN (RTL/LTR), dark/light + accent.

## 1. Firebase console (what YOU must configure)
1. Open the existing project **n-chat-d9b97** → **Build > Authentication > Sign-in method** → enable **Email/Password**.
2. **Build > Firestore Database** → create (production mode).
3. **Project settings > General > Your apps** → add a Web app → copy config into `.env` (see `.env.example`).
4. **Project settings > Cloud Messaging > Web Push certificates** → *Generate key pair* → put it in `VITE_FIREBASE_VAPID_KEY`.
5. Upgrade to the **Blaze plan** (required by Cloud Functions; push + in-app notifications are created by the function).
   Without it everything works except notifications.

## 2. Local run
```bash
cp .env.example .env   # fill the values
npm install
npm run dev
```

## 3. Deploy
```bash
npm i -g firebase-tools && firebase login
firebase use n-chat-d9b97
(cd functions && npm install)
npm run build
firebase deploy --only firestore,functions,hosting
```
Firestore indexes are in `firestore.indexes.json` (deployed with the command above; wait until they are "Enabled").

## 4. Push to GitHub
```bash
git add . && git commit -m "Add real-time chat" && git push
```
Never commit `.env` or any service-account JSON (already in `.gitignore`).

## Data model
- `users/{uid}`: username, usernameLower, displayName, language, theme, accent, online, lastSeen
- `users/{uid}/private/fcm`: `{tokens[]}` (owner only)
- `users/{uid}/notifications/{messageId}`: created by Cloud Function only
- `usernames/{lowercase}`: `{uid}` → case-insensitive uniqueness, enforced in a transaction + rules
- `chats/{uidA_uidB}` (sorted): participants, lastMessage, unread{uid:n}, updatedAt
- `chats/{id}/messages/{clientUUID}`: senderId, recipientId, text, createdAt, status (sent→delivered→read)

## Verification checklist (do this on your Firebase project)
Two browsers/accounts: register both → message each way → check ticks, unread badge, push with tab in background, notification click opens the chat, AR/EN switch + RTL, mixed Arabic/English messages, rules in the Rules Playground.
