import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/users';
export default function LanguageSwitcher() {
  const { i18n } = useTranslation(); const { uid } = useAuth();
  const cur = i18n.resolvedLanguage;
  const set = (l) => { i18n.changeLanguage(l); uid && updateProfile(uid, { language: l }).catch(() => {}); };
  return (
    <div className="seg" role="group" aria-label="Language">
      <button type="button" className={cur === 'ar' ? 'active' : ''} onClick={() => set('ar')}>العربية</button>
      <button type="button" className={cur === 'en' ? 'active' : ''} onClick={() => set('en')}>English</button>
    </div>
  );
}
