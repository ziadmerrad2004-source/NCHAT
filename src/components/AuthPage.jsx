import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { registerUser, loginUser } from '../services/users';
import { errorKey } from '../utils/errors';
import LanguageSwitcher from './LanguageSwitcher';

export default function AuthPage() {
  const { t, i18n } = useTranslation();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ email: '', password: '', username: '', displayName: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      if (mode === 'login') await loginUser(f.email.trim(), f.password);
      else await registerUser({ ...f, email: f.email.trim(), language: i18n.resolvedLanguage });
    } catch (x) { setErr(errorKey(x, t)); } finally { setBusy(false); }
  };
  return (
    <main className="auth">
      <div className="auth-card">
        <div className="auth-top"><LanguageSwitcher /></div>
        <h1>{t('app.name')}</h1>
        <p className="muted">{t('auth.welcome')}</p>
        <form onSubmit={submit}>
          {mode === 'register' && (<>
            <label>{t('auth.displayName')}<input value={f.displayName} onChange={on('displayName')} maxLength={50} required autoComplete="name" dir="auto" /></label>
            <label>{t('auth.username')}<input value={f.username} onChange={on('username')} maxLength={20} required autoComplete="username" dir="ltr" pattern="[a-zA-Z0-9_]{3,20}" /><small className="muted">{t('auth.usernameHint')}</small></label>
          </>)}
          <label>{t('auth.email')}<input type="email" value={f.email} onChange={on('email')} required autoComplete="email" dir="ltr" /></label>
          <label>{t('auth.password')}<input type="password" value={f.password} onChange={on('password')} required minLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} dir="ltr" /></label>
          {err && <div className="error" role="alert">{err}</div>}
          <button className="primary" disabled={busy}>{busy ? t('common.loading') : t(mode === 'login' ? 'auth.login' : 'auth.register')}</button>
        </form>
        <p className="muted switch">
          {t(mode === 'login' ? 'auth.noAccount' : 'auth.haveAccount')}{' '}
          <button className="link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr(''); }}>{t(mode === 'login' ? 'auth.register' : 'auth.login')}</button>
        </p>
      </div>
    </main>
  );
}
