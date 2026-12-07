import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { markNotificationRead } from '../services/chats';
import { formatRelative, formatNumber } from '../utils/format';
import { BellIcon } from './Icons';

export default function NotificationsMenu({ uid, notif, onOpenChat }) {
  const { t, i18n } = useTranslation(); const [open, setOpen] = useState(false);
  const markAll = () => notif.items.filter((i) => !i.read).forEach((i) => markNotificationRead(uid, i.id).catch(() => {}));
  return (
    <div className="menu-wrap">
      <button className="icon-btn" onClick={() => setOpen(!open)} aria-label={t('notifications.title')} aria-expanded={open}>
        <BellIcon />{notif.unread > 0 && <span className="badge tiny">{formatNumber(notif.unread, i18n.language)}</span>}
      </button>
      {open && (
        <div className="menu">
          <div className="menu-head"><b>{t('notifications.title')}</b>{notif.unread > 0 && <button className="link" onClick={markAll}>{t('notifications.markAll')}</button>}</div>
          {notif.items.length === 0 && <div className="muted pad">{t('notifications.none')}</div>}
          {notif.items.map((n) => (
            <button key={n.id} className={`menu-item ${n.read ? '' : 'unread'}`} onClick={() => { setOpen(false); markNotificationRead(uid, n.id).catch(() => {}); onOpenChat(n.senderId); }}>
              <b dir="auto">{t('notifications.newFrom', { name: n.senderName })}</b>
              <span className="preview" dir="auto">{n.text}</span>
              <time>{formatRelative(n.createdAt, i18n.language, t('time.now'))}</time>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
