import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { b58 } from '../lib/fx';

/**
 * Wallet state. Real browser wallets (Phantom, Solflare, Backpack) are used for connect/address only;
 * every transaction in this build is a local demo. TODO(backend): sign + send real transactions.
 */
type Provider = { connect: () => Promise<{ publicKey: { toString(): string } }>; disconnect?: () => Promise<void>; publicKey?: { toString(): string } };
type W = { id: string; name: string; url: string; get: () => Provider | undefined };
const win = () => window as unknown as Record<string, any>;
export const WALLETS: W[] = [
  { id: 'phantom', name: 'Phantom', url: 'https://phantom.com', get: () => win().phantom?.solana },
  { id: 'solflare', name: 'Solflare', url: 'https://solflare.com', get: () => win().solflare },
  { id: 'backpack', name: 'Backpack', url: 'https://backpack.app', get: () => win().backpack },
];

type Ctx = { addr: string | null; kind: string | null; connect: (id: string) => Promise<void>; disconnect: () => void };
const WalletCtx = createContext<Ctx>({ addr: null, kind: null, connect: async () => {}, disconnect: () => {} });
const KEY = 'afterq.wallet';

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [addr, setAddr] = useState<string | null>(null);
  const [kind, setKind] = useState<string | null>(null);
  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s?.kind === 'demo') { setAddr(s.addr); setKind('demo'); } } catch { /* ignore */ }
  }, []);
  const connect = useCallback(async (id: string) => {
    if (id === 'demo') {
      const a = b58(44); setAddr(a); setKind('demo');
      try { localStorage.setItem(KEY, JSON.stringify({ kind: 'demo', addr: a })); } catch { /* ignore */ }
      return;
    }
    const w = WALLETS.find((x) => x.id === id)?.get();
    if (!w) return;
    const r = await w.connect();
    setAddr((r?.publicKey || w.publicKey)?.toString() || null); setKind(id);
  }, []);
  const disconnect = useCallback(() => {
    if (kind && kind !== 'demo') WALLETS.find((x) => x.id === kind)?.get()?.disconnect?.().catch(() => {});
    setAddr(null); setKind(null);
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  }, [kind]);
  return <WalletCtx.Provider value={{ addr, kind, connect, disconnect }}>{children}</WalletCtx.Provider>;
}
export const useWallet = () => useContext(WalletCtx);
