import { useTranslation } from 'react-i18next';
import { useUserDoc, useNow } from '../hooks/useUserDoc';
import { formatTime, formatNumber, isOnline } from '../utils/format';
import Avatar from './Avatar';

export default function ChatItem({ chat, uid, active, onOpen }) {
  const { t, i18n } = useTranslation();
  const other = chat.participants.find((p) => p !== uid);
  const peer = useUserDoc(other); const now = useNow();
  const unread = (chat.unread && chat.unread[uid]) || 0;
  const lm = chat.lastMessage;
  return (
    <button className={`chat-item ${active ? 'active' : ''}`} onClick={() => onOpen(other)}>
      <Avatar user={peer || { uid: other }} online={isOnline(peer, now)} />
      <span className="ci-body">
        <span className="ci-row"><b dir="auto">{peer ? peer.displayName : '…'}</b><time>{lm && formatTime(lm.createdAt, i18n.language)}</time></span>
        <span className="ci-row">
          <span className="preview" dir="auto">{lm && (lm.senderId === uid ? `${t('chats.you')}: ` : '')}{lm && lm.text}</span>
          {unread > 0 && <span className="badge" aria-label={t('chats.unreadCount', { count: unread })}>{formatNumber(unread, i18n.language)}</span>}
        </span>
      </span>
    </button>
  );
}
