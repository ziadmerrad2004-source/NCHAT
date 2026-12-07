import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useTheme, ACCENTS } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { updateProfile } from '../services/users';
import { errorKey } from '../utils/errors';
import LanguageSwitcher from './LanguageSwitcher';
import Avatar from './Avatar';
import { BackIcon } from './Icons';

export default function Settings({ notif, onBack, onLogout }) {
  const { t } = useTranslation(); const { uid, profile } = useAuth(); const toast = useToast();
  const { theme, setTheme, accent, setAccent } = useTheme();
  const [name, setName] = useState(profile.displayName);
  const save = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast(t('errors.name-required'), { kind: 'error' });
    try { await updateProfile(uid, { displayName: name.trim().slice(0, 50) }); toast(t('common.saved')); } catch (x) { toast(errorKey(x, t), { kind: 'error' }); }
  };
  const enable = async () => { try { (await notif.enable()) || toast(t('notifications.failed'), { kind: 'error' }); } catch { toast(t('notifications.failed'), { kind: 'error' }); } };
  return (
    <section className="settings">
      <header className="chat-head"><button className="icon-btn only-mobile" onClick={onBack} aria-label={t('common.back')}><BackIcon /></button><b>{t('settings.title')}</b></header>
      <div className="settings-body">
        <div className="card">
          <h3>{t('settings.profile')}</h3>
          <div className="profile-row"><Avatar user={profile} size={56} /><div><b dir="auto">{profile.displayName}</b><div className="muted" dir="ltr">@{profile.username}</div></div></div>
          <form onSubmit={save} className="inline"><label>{t('auth.displayName')}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} dir="auto" /></label><button className="primary">{t('common.save')}</button></form>
        </div>
        <div className="card"><h3>{t('settings.language')}</h3><LanguageSwitcher /></div>
        <div className="card">
          <h3>{t('settings.appearance')}</h3>
          <div className="row"><span>{t('settings.theme')}</span>
            <div className="seg">{['light', 'dark'].map((v) => <button key={v} className={theme === v ? 'active' : ''} onClick={() => setTheme(v)}>{t(`settings.${v}`)}</button>)}</div></div>
          <div className="row"><span>{t('settings.accent')}</span>
            <div className="swatches">
              {ACCENTS.map((c) => <button key={c} className={`swatch ${accent === c ? 'active' : ''}`} style={{ background: c }} onClick={() => setAccent(c)} aria-label={c} />)}
              <label className="swatch custom" title={t('settings.customAccent')}><input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} aria-label={t('settings.customAccent')} /></label>
            </div></div>
        </div>
        <div className="card">
          <h3>{t('notifications.title')}</h3>
          {notif.perm === 'granted' && notif.token ? <p className="muted">{t('notifications.enabled')}</p>
            : notif.perm === 'denied' ? <p className="error">{t('notifications.blocked')}</p>
            : notif.perm === 'unsupported' ? <p className="muted">{t('notifications.unsupported')}</p>
            : <><p className="muted">{t('notifications.enableDesc')}</p><button className="primary" onClick={enable}>{t('notifications.enable')}</button></>}
        </div>
        <button className="danger" onClick={onLogout}>{t('auth.logout')}</button>
      </div>
    </section>
  );
}
