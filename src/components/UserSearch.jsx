import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { searchUsers } from '../services/users';
import { errorKey } from '../utils/errors';
import Avatar from './Avatar';
import { SearchIcon } from './Icons';

export default function UserSearch({ onPick }) {
  const { t } = useTranslation(); const { uid } = useAuth();
  const [q, setQ] = useState(''); const [res, setRes] = useState(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!q.trim()) { setRes(null); setErr(''); return; }
    setBusy(true);
    const h = setTimeout(async () => {
      try { setRes(await searchUsers(q, uid)); setErr(''); } catch (e) { setErr(errorKey(e, t)); } finally { setBusy(false); }
    }, 300);
    return () => clearTimeout(h);
  }, [q, uid, t]);
  return (
    <div className="search">
      <label className="search-box"><SearchIcon /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('chats.search')} dir="auto" aria-label={t('chats.search')} /></label>
      {q.trim() && (
        <div className="search-results">
          {err && <div className="error">{err}</div>}
          {busy && !res && <div className="muted pad">{t('common.loading')}</div>}
          {res && res.length === 0 && !busy && <div className="muted pad">{t('chats.noResults')}</div>}
          {res && res.map((u) => (
            <button key={u.uid} className="chat-item" onClick={() => { onPick(u.uid); setQ(''); }}>
              <Avatar user={u} /><span className="ci-body"><b dir="auto">{u.displayName}</b><span className="muted" dir="ltr">@{u.username}</span></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
