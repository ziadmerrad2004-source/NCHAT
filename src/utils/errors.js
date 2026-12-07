// Maps any Firebase/app error to a translation key under "errors.*" (never shows raw Firebase strings).
export function errorKey(err, t) {
  const code = (err && (err.code || err.message)) || '';
  const k = String(code);
  const candidates = [k, k.replace('firestore/', '')];
  for (const c of candidates) if (c && t(`errors.${c}`, { defaultValue: '' })) return t(`errors.${c}`);
  return t('errors.generic');
}
