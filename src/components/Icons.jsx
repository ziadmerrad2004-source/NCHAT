const P = ({ children, flip, ...r }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={flip ? 'flip' : ''} aria-hidden="true" {...r}>{children}</svg>
);
export const SendIcon = () => <P flip><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4 20-7Z" /></P>;
export const BackIcon = () => <P flip><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></P>;
export const BellIcon = () => <P><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></P>;
export const GearIcon = () => <P><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></P>;
export const SearchIcon = () => <P><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></P>;
export const ClockIcon = () => <P width="14" height="14"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></P>;
export const CheckIcon = () => <P width="14" height="14"><path d="M20 6 9 17l-5-5" /></P>;
export const CheckCheckIcon = () => <P width="16" height="14" viewBox="0 0 28 24"><path d="M23 6 12 17l-5-5" /><path d="m27 6-11 11" transform="translate(-4 0)" /></P>;
