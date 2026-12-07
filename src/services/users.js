import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, deleteUser } from 'firebase/auth';
import { doc, getDoc, setDoc, runTransaction, updateDoc, serverTimestamp, query, collection, where, orderBy, limit, getDocs, arrayRemove } from 'firebase/firestore';
import { auth, db } from '../firebase';

const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

export async function registerUser({ email, password, username, displayName, language }) {
  if (!USERNAME_RE.test(username)) throw { code: 'username-invalid' };
  if (!displayName.trim()) throw { code: 'name-required' };
  const lower = username.toLowerCase();
  if ((await getDoc(doc(db, 'usernames', lower))).exists()) throw { code: 'username-taken' };

  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const uid = cred.user.uid;
  try {
    // user doc + username registry in ONE transaction => uniqueness is enforced atomically
    await runTransaction(db, async (tx) => {
      const nameRef = doc(db, 'usernames', lower);
      if ((await tx.get(nameRef)).exists()) throw { code: 'username-taken' };
      tx.set(doc(db, 'users', uid), {
        uid, username, usernameLower: lower, displayName: displayName.trim().slice(0, 50), photoURL: null,
        language, online: true, lastSeen: serverTimestamp(), createdAt: serverTimestamp(),
      });
      tx.set(nameRef, { uid });
    });
  } catch (e) {
    await deleteUser(cred.user).catch(() => {});
    throw e;
  }
}
export const loginUser = (email, password) => signInWithEmailAndPassword(auth, email, password);

export async function logoutUser(uid, token) {
  try {
    await updateDoc(doc(db, 'users', uid), { online: false, lastSeen: serverTimestamp() });
    if (token) await updateDoc(doc(db, 'users', uid, 'private', 'fcm'), { tokens: arrayRemove(token) });
  } catch { /* ignore */ }
  await signOut(auth);
}

export async function searchUsers(term, selfUid) {
  const p = term.trim().toLowerCase().replace(/^@/, '');
  if (!p) return [];
  const q = query(collection(db, 'users'), where('usernameLower', '>=', p), where('usernameLower', '<=', p + '\uf8ff'), orderBy('usernameLower'), limit(10));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data()).filter((u) => u.uid !== selfUid);
}
export const updateProfile = (uid, data) => updateDoc(doc(db, 'users', uid), data);
