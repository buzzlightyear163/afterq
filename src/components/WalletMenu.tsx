import { useEffect, useRef } from 'react';
import { WALLETS, useWallet } from '../hooks/useWallet';

export default function WalletMenu({ anchor, onClose }: { anchor: DOMRect; onClose: () => void }) {
  const { addr, kind, connect, disconnect } = useWallet();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const off = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); };
    setTimeout(() => document.addEventListener('click', off));
    return () => document.removeEventListener('click', off);
  }, [onClose]);
  const style = { top: anchor.bottom + 8, right: Math.max(12, innerWidth - anchor.right) };
  const pick = async (id: string) => { onClose(); try { await connect(id); } catch (e) { alert((e as Error).message || 'Wallet refused the connection.'); } };
  return (
    <div className="wmenu" ref={ref} style={style}>
      {addr ? (
        <>
          <div className="wm-h"><b>{kind === 'demo' ? 'Demo wallet' : WALLETS.find((w) => w.id === kind)?.name || 'Browser wallet'}</b><small className="mono">{addr}</small></div>
          <button onClick={() => { navigator.clipboard?.writeText(addr); onClose(); }}>Copy address</button>
          <a href={'https://explorer.solana.com/address/' + addr} target="_blank" rel="noopener">View on explorer ↗</a>
          <button onClick={() => { disconnect(); onClose(); }}>Disconnect</button>
          {kind === 'demo' && <p>The demo wallet only exists in this browser. Trades, launches and vault actions are simulated.</p>}
        </>
      ) : (
        <>
          <div className="wm-h"><b>Connect a wallet</b><small>Solana · demo mode</small></div>
          {WALLETS.map((w) => {
            const on = !!w.get();
            return on
              ? <button key={w.id} className="wm-w" onClick={() => pick(w.id)}><i>{w.name[0]}</i><span>{w.name}</span><em className="on">Detected</em></button>
              : <a key={w.id} className="wm-w" href={w.url} target="_blank" rel="noopener"><i>{w.name[0]}</i><span>{w.name}</span><em>Install ↗</em></a>;
          })}
          <button onClick={() => pick('demo')}>Use a demo wallet</button>
          <p>The demo wallet makes a throwaway address in this browser so you can try every flow.</p>
        </>
      )}
    </div>
  );
}
