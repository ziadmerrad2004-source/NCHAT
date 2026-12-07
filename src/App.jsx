import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { useChats } from './hooks/useChats';
import { useDelivery } from './hooks/useDelivery';
import { useNotifications, dropToken } from './hooks/useNotifications';
import { logoutUser } from './services/users';
import { chatIdOf } from './utils/format';
import { errorKey } from './utils/errors';
import AuthPage from './components/AuthPage';
import ChatItem from './components/ChatItem';
import ChatWindow from './components/ChatWindow';
import UserSearch from './components/UserSearch';
import NotificationsMenu from './components/NotificationsMenu';
import Settings from './components/Settings';
import Avatar from './components/Avatar';
import { GearIcon } from './components/Icons';

const peerFromChatId = (chatId, uid) => (chatId || '').split('_').find((p) => p && p !== uid) || null;

function Shell() {
  const { t } = useTranslation(); const { uid, profile } = useAuth(); const toast = useToast();
  const [peerId, setPeerId] = useState(null); const [view, setView] = useState('chat');
  const { chats, loading, error } = useChats(uid);
  useDelivery(uid);

  const open = useCallback((id) => { setPeerId(id); setView('chat'); }, []);
  const activeChatId = peerId && view === 'chat' ? chatIdOf(uid, peerId) : null;

  const notif = useNotifications(uid, {
    activeChatId,
    onToast: (n) => toast(`${t('notifications.newFrom', { name: n.senderName })}: ${n.text}`, { onClick: () => open(n.senderId) }),
  });

  // deep link from a push notification (?chat=<chatId>) or from the service worker while the app is open
  useEffect(() => {
    const id = new URLSearchParams(location.search).get('chat');
    if (id) { const p = peerFromChatId(id, uid); if (p) open(p); history.replaceState(null, '', location.pathname); }
    const onMsg = (e) => { if (e.data && e.data.type === 'OPEN_CHAT') { const p = peerFromChatId(e.data.chatId, uid); if (p) open(p); } };
    navigator.serviceWorker && navigator.serviceWorker.addEventListener('message', onMsg);
    return () => navigator.serviceWorker && navigator.serviceWorker.removeEventListener('message', onMsg);
  }, [uid, open]);

  const logout = async () => { await logoutUser(uid, notif.token); await dropToken(); };
  const showMain = view === 'settings' || peerId;

  return (
    <div className={`app ${showMain ? 'has-main' : ''}`}>
      <aside className="sidebar">
        <header className="side-head">
          <Avatar user={profile} size={38} />
          <b className="grow" dir="auto">{profile.displayName}</b>
          <NotificationsMenu uid={uid} notif={notif} onOpenChat={open} />
          <button className="icon-btn" onClick={() => setView('settings')} aria-label={t('settings.title')}><GearIcon /></button>
        </header>
        {notif.perm === 'default' && (
          <div className="banner"><span>{t('notifications.enableDesc')}</span><button className="link" onClick={() => notif.enable().catch(() => toast(t('notifications.failed'), { kind: 'error' }))}>{t('notifications.enable')}</button></div>
        )}
        <UserSearch onPick={open} />
        <div className="chat-list">
          {loading && <div className="muted pad">{t('common.loading')}</div>}
          {error && <div className="error pad">{errorKey(error, t)}</div>}
          {!loading && !error && chats.length === 0 && <div className="muted pad center">{t('chats.noChats')}</div>}
          {chats.map((c) => <ChatItem key={c.id} chat={c} uid={uid} active={activeChatId === c.id} onOpen={open} />)}
        </div>
      </aside>
      <main className="main">
        {view === 'settings' ? <Settings notif={notif} onBack={() => setView('chat')} onLogout={logout} />
          : peerId ? <ChatWindow key={peerId} peerId={peerId} onBack={() => setPeerId(null)} />
          : <div className="placeholder"><h2>{t('chats.select')}</h2><p className="muted">{t('chats.selectHint')}</p></div>}
      </main>
    </div>
  );
}

function Gate() {
  const { t } = useTranslation(); const { user, profile } = useAuth();
  if (user === undefined || (user && !profile)) return <div className="splash">{t('common.loading')}</div>;
  if (!user) return <AuthPage />;
  return <Shell />;
}
export default function App() {
  return <AuthProvider><ThemeProvider><ToastProvider><Gate /></ToastProvider></ThemeProvider></AuthProvider>;
}
