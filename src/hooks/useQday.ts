import { useEffect, useState } from 'react';
import { QD, qdLoad, qdSubscribe } from '../lib/qday';

/** Live Q-Day ladder state (shared across home, app and docs). */
export function useQday() {
  const [, set] = useState(0);
  useEffect(() => {
    const un = qdSubscribe(() => set((n) => n + 1));
    qdLoad();
    const t = setInterval(() => qdLoad(true), 300000);
    return () => { un(); clearInterval(t); };
  }, []);
  return QD;
}
