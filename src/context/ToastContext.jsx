import { createContext, useContext, useState, useCallback } from 'react';
const Ctx = createContext(null);
export const useToast = () => useContext(Ctx);
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((text, opts = {}) => {
    const id = crypto.randomUUID();
    setItems((x) => [...x.slice(-3), { id, text, onClick: opts.onClick, kind: opts.kind || 'info' }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), opts.duration || 4500);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((i) => (
          <button key={i.id} className={`toast ${i.kind}`} dir="auto" onClick={() => { i.onClick && i.onClick(); setItems((x) => x.filter((y) => y.id !== i.id)); }}>{i.text}</button>
        ))}
      </div>
    </Ctx.Provider>
  );
}
