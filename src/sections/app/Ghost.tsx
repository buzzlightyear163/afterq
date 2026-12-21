import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BRAND } from '../../brand';
import { b58 } from '../../lib/fx';
import { shortA } from '../../data/demo';

const KEY = 'afterq.ghost';
/** Ghost entry, demo: a fresh address is generated in the browser; arrival is simulated. TODO(backend): real keypair + Zcash bridge. */
export default function Ghost() {
  const nav = useNavigate();
  const [addr, setAddr] = useState('');
  const [copied, setCopied] = useState(false);
  const [stage, setStage] = useState(1);
  const [bal, setBal] = useState(0);
  useEffect(() => {
    let a = ''; try { a = localStorage.getItem(KEY) || ''; } catch { /* ignore */ }
    if (!a) { a = b58(44); try { localStorage.setItem(KEY, a); } catch { /* ignore */ } }
    setAddr(a);
  }, []);
  const fresh = () => { const a = b58(44); setAddr(a); setStage(1); setBal(0); try { localStorage.setItem(KEY, a); } catch { /* ignore */ } };
  const save = () => {
    const blob = new Blob([JSON.stringify({ address: addr, note: 'Demo Ghost wallet from ' + BRAND.name + '. Not a real key.' }, null, 2)], { type: 'application/json' });
    const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = 'ghost-' + addr.slice(0, 6) + '.json'; a.click(); URL.revokeObjectURL(u);
  };
  const simulate = () => { setStage(2); setTimeout(() => { setBal(12.49); setStage(3); }, 2200); };
  const steps: [string, string][] = [
    ['Fresh address', shortA(addr || '…') + ' · no history'],
    ['Shielded ZEC → SOL', 'from your Zcash wallet'],
    ['SOL arrives', stage >= 3 ? bal + ' SOL · from a shielded pool' : 'watching…'],
    ['Launch or trade', 'use it on ' + BRAND.name],
  ];
  return (
    <section className="aview" id="v-shield">
      <div className="vh"><div><h1>Ghost <span>arrive with no past.</span></h1><p>Get a fresh Solana wallet with zero history, fund it from shielded Zcash, and launch or trade with it on {BRAND.name}. Nothing on Solana points back to who you were.</p><p className="ghnote"><b>How it works.</b> You swap shielded ZEC to SOL from your own Zcash wallet, straight to this address. {BRAND.name} never touches your funds. The wallet's key only lives in this tab, so save it.</p></div></div>
      <div className="g2">
        <div className="panel">
          <div className="fld"><label>Your fresh Solana address <span>key made in this browser</span></label><div style={{ display: 'flex', gap: 8 }}><input className="inp mono" readOnly value={addr} /><button className="btn btn-ghost" onClick={() => { navigator.clipboard?.writeText(addr); setCopied(true); setTimeout(() => setCopied(false), 1400); }}>{copied ? 'Copied' : 'Copy'}</button></div></div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '-4px 0 16px' }}><button className="btn btn-ghost btn-sm" onClick={fresh}>New address</button><button className="btn btn-ghost btn-sm" onClick={save}>Save key</button><button className="btn btn-ghost btn-sm" onClick={simulate}>Simulate arrival</button></div>
          <div className="fld"><label>Balance <span>demo · watching</span></label><div className="ghbal mono">{bal} SOL</div></div>
          <ol className="ghsteps"><li>Copy the address above.</li><li>In your <b>Zcash wallet</b>, swap to <b>SOL</b> and paste the address as the recipient.</li><li>Swap from your <b>shielded</b> ZEC. It usually lands within a few minutes.</li></ol>
          <button className="btn btn-primary btn-block" style={{ height: 44 }} onClick={() => nav('/app/trade')}>Use this wallet on {BRAND.name}</button>
        </div>
        <div className="panel">
          <div className="ph"><h4>Arrival</h4><small>{stage >= 3 ? 'Arrived' : 'Waiting for SOL'}</small></div>
          <div className="tl">{steps.map(([b, s], i) => <div key={i} className={'tstep ' + (i < stage ? 'done' : i === stage ? 'act' : '')}><i><svg><use href="#i-check" /></svg></i><div><b>{b}</b><small>{s}</small></div><em>{i < stage ? '✓' : ''}</em></div>)}</div>
        </div>
      </div>
    </section>
  );
}
