export const localeOf = (lng) => ((lng || 'en').startsWith('ar') ? 'ar-DZ' : 'en');
export const toDate = (ts) => (ts && ts.toDate ? ts.toDate() : ts instanceof Date ? ts : null);

export function formatTime(ts, lng) {
  const d = toDate(ts); if (!d) return '';
  const loc = localeOf(lng); const now = new Date();
  if (d.toDateString() === now.toDateString()) return new Intl.DateTimeFormat(loc, { hour: '2-digit', minute: '2-digit' }).format(d);
  const sameYear = d.getFullYear() === now.getFullYear();
  return new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }), hour: '2-digit', minute: '2-digit' }).format(d);
}
export function formatRelative(ts, lng, nowLabel) {
  const d = toDate(ts); if (!d) return '';
  const diff = (d.getTime() - Date.now()) / 1000;
  const abs = Math.abs(diff);
  if (abs < 45) return nowLabel;
  const rtf = new Intl.RelativeTimeFormat(localeOf(lng), { numeric: 'auto' });
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), 'day');
  return new Intl.DateTimeFormat(localeOf(lng), { dateStyle: 'medium' }).format(d);
}
export const formatNumber = (n, lng) => new Intl.NumberFormat(localeOf(lng)).format(n);
export const chatIdOf = (a, b) => [a, b].sort().join('_');
export const isOnline = (u, now = Date.now()) => !!(u && u.online && u.lastSeen && u.lastSeen.toMillis && now - u.lastSeen.toMillis() < 150000);
export function textOnAccent(hex) {
  const n = parseInt(hex.slice(1), 16); const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 160 ? '#111111' : '#ffffff';
}
