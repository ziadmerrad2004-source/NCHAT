const hue = (s = '') => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
export default function Avatar({ user, size = 44, online }) {
  const name = (user && (user.displayName || user.username)) || '?';
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.42, background: `hsl(${hue(user && user.uid)} 55% 45%)` }}>
      {[...name][0].toUpperCase()}
      {online !== undefined && <i className={`dot ${online ? 'on' : ''}`} />}
    </span>
  );
}
