import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useUserDoc, useNow } from '../hooks/useUserDoc';
import { sendMessage, markRead, markChatNotificationsRead } from '../services/chats';
import { chatIdOf, formatTime, formatRelative, isOnline } from '../utils/format';
import { errorKey } from '../utils/errors';
import Avatar from './Avatar';
import { BackIcon, SendIcon, ClockIcon, CheckIcon, CheckCheckIcon } from './Icons';

const PAGE = 30;

function Status({ m, t }) {
  const s = m.pending ? 'sending' : m.status;
  const Icon = s === 'sending' ? ClockIcon : s === 'sent' ? CheckIcon : CheckCheckIcon;
  return <span className={`ticks ${s}`} title={t(`chats.status.${s}`)} aria-label={t(`chats.status.${s}`)}><Icon /></span>;
}

export default function ChatWindow({ peerId, onBack }) {
  const { t, i18n } = useTranslation(); const { uid } = useAuth(); const toast = useToast();
  const chatId = chatIdOf(uid, peerId);
  const peer = useUserDoc(peerId); const now = useNow();
  const [count, setCount] = useState(PAGE);
  const [msgs, setMsgs] = useState([]); const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [retry, setRetry] = useState(0);
  const [text, setText] = useState(''); const [visible, setVisible] = useState(document.visibilityState === 'visible');
  const listRef = useRef(null); const stick = useRef(true);

  useEffect(() => { setCount(PAGE); setMsgs([]); setLoading(true); stick.current = true; }, [chatId]);

  useEffect(() => {
    const q = query(collection(db, 'chats', chatId, 'messages'), orderBy('createdAt', 'desc'), limit(count));
    return onSnapshot(q, { includeMetadataChanges: true }, (s) => {
      setMsgs(s.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }), pending: d.metadata.hasPendingWrites })).reverse());
      setMore(s.docs.length >= count); setLoading(false); setError('');
    }, (e) => { setLoading(false); setError(errorKey(e, t)); });
  }, [chatId, count, retry, t]);

  useEffect(() => { const f = () => setVisible(document.visibilityState === 'visible'); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);

  // Opening the conversation => read receipts + reset unread counter + clear its notifications
  useEffect(() => {
    if (!visible) return;
    const unread = msgs.filter((m) => m.recipientId === uid && m.status !== 'read' && !m.pending);
    if (unread.length) markRead(chatId, uid, unread.map((m) => m.id)).catch(() => {});
  }, [msgs, visible, chatId, uid]);
  useEffect(() => { if (visible) markChatNotificationsRead(uid, chatId).catch(() => {}); }, [chatId, uid, visible, msgs.length]);

  useLayoutEffect(() => { const el = listRef.current; if (el && stick.current) el.scrollTop = el.scrollHeight; }, [msgs]);
  const onScroll = (e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80; };

  const submit = (e) => {
    e.preventDefault();
    const v = text.trim(); if (!v) return;
    setText(''); stick.current = true;
    sendMessage(uid, peerId, v).catch((x) => toast(errorKey(x, t), { kind: 'error' }));
  };
  const onKey = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e); };

  const online = isOnline(peer, now);
  return (
    <section className="chat">
      <header className="chat-head">
        <button className="icon-btn only-mobile" onClick={onBack} aria-label={t('common.back')}><BackIcon /></button>
        <Avatar user={peer || { uid: peerId }} online={online} />
        <div className="ch-info">
          <b dir="auto">{peer ? peer.displayName : '…'}</b>
          <span className="muted small">{online ? t('chats.online') : peer && peer.lastSeen ? t('chats.lastSeen', { time: formatRelative(peer.lastSeen, i18n.language, t('time.now')) }) : t('chats.offline')}</span>
        </div>
      </header>
      <div className="msgs" ref={listRef} onScroll={onScroll}>
        {more && <button className="link center" onClick={() => { stick.current = false; setCount(count + PAGE); }}>{t('chats.loadOlder')}</button>}
        {loading && <div className="muted center pad">{t('common.loading')}</div>}
        {error && <div className="error center">{error} <button className="link" onClick={() => { setError(''); setLoading(true); setRetry((n) => n + 1); }}>{t('common.retry')}</button></div>}
        {!loading && !error && msgs.length === 0 && <div className="muted center pad">{t('chats.empty')}</div>}
        {msgs.map((m) => {
          const mine = m.senderId === uid;
          return (
            <div key={m.id} className={`bubble ${mine ? 'mine' : 'theirs'}`}>
              <p dir="auto">{m.text}</p>
              <span className="meta"><time>{formatTime(m.createdAt, i18n.language)}</time>{mine && <Status m={m} t={t} />}</span>
            </div>
          );
        })}
      </div>
      <form className="composer" onSubmit={submit}>
        <textarea dir="auto" rows={1} value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} onKeyDown={onKey} placeholder={t('chats.typeMessage')} aria-label={t('chats.typeMessage')} />
        <button className="send" disabled={!text.trim()} aria-label={t('chats.send')}><SendIcon /></button>
      </form>
    </section>
  );
}
