import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '../../hooks/useWallet';
import { openWallet } from '../../layouts/AppShell';
import { b58, hex, sleep } from '../../lib/fx';
import { shortA } from '../../data/demo';
import { EmptyArt } from './Launch';

const STEPS: [string, string, string][] = [
  ['Create a Falcon-512 key', 'Generated and kept in this browser', 'local'],
  ['Create the vault account', 'A program-owned account on Solana', '1 tx'],
  ['Upload the public key', '897 bytes, written on-chain', '2 tx'],
  ['Prove you hold it', 'A Falcon signature checked on-chain', '1 tx'],
];
const C = 144.5;
const KEY = 'afterq.vault';

/** PQ vault, demo mode: the setup flow, deposits and withdrawals are simulated. TODO(backend): pq_guard program. */
export default function Vault() {
  const nav = useNavigate();
  const { addr } = useWallet();
  const [step, setStep] = useState(0); // 0..4 (4 = done)
  const [running, setRunning] = useState(false);
  const [fp, setFp] = useState<string[] | null>(null);
  const [bal, setBal] = useState(0);
  const [dir, setDir] = useState<'dep' | 'wd'>('dep');
  const [amt, setAmt] = useState('0.1');
  const [pqOnly, setPqOnly] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [lastSig, setLastSig] = useState('none yet');
  const [log, setLog] = useState<string[]>([]);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.addr === addr) { setStep(4); setFp(s.fp); setBal(s.bal || 0); } else { setStep(0); setFp(null); setBal(0); } } catch { /* ignore */ }
  }, [addr]);
  useEffect(() => { if (step === 4 && addr) try { localStorage.setItem(KEY, JSON.stringify({ addr, fp, bal })); } catch { /* ignore */ } }, [step, addr, fp, bal]);
  useEffect(() => { if (logRef.current) logRef.current.scrollTop = 1e6; }, [log]);

  const add = (l: string) => setLog((L) => [...L, l]);
  const setup = async () => {
    if (!addr) { openWallet(); return; }
    setRunning(true);
    for (let i = step; i < 4; i++) {
      setStep(i); await sleep(i === 0 ? 900 : 1100);
      if (i === 0) setFp(Array.from({ length: 12 }, () => '#' + hex(6)));
      add(`${STEPS[i][0].toLowerCase()} <span class="up">✓</span> <span class="d">${i ? b58(8) + '… · demo' : 'local'}</span>`);
    }
    setStep(4); setRunning(false);
  };
  const move = async () => {
    const n = parseFloat(amt); if (!(n > 0)) return;
    if (dir === 'wd' && n > bal) { add('<span class="down">Not enough SOL in the vault.</span>'); return; }
    add(`${dir === 'dep' ? 'deposit' : 'withdraw'} ${n} SOL · ${dir === 'wd' ? (pqOnly ? 'Falcon-512 only' : 'Ed25519 + Falcon-512') : 'Ed25519'} …`);
    await sleep(800);
    if (dir === 'wd') { setNonce((x) => x + 1); setLastSig('falcon:' + hex(24) + '… (666 B)'); }
    setBal((b) => +(dir === 'dep' ? b + n : b - n).toFixed(4));
    add(`<span class="up">✓</span> ${dir === 'dep' ? 'deposited' : 'withdrew'} ${n} SOL <span class="d">${b58(8)}… · demo</span>`);
  };

  const ready = step === 4;
  const stat = !addr ? 'Not set up' : ready ? (pqOnly ? 'PQ-only' : 'Active') : 'Not set up';
  return (
    <section className="aview" id="v-vault">
      <div className={'banner' + (pqOnly ? ' show' : '')} id="pqOnly"><svg width="18" height="18"><use href="#i-alert" /></svg><span><b>PQ-only mode is on.</b> Withdrawals now need a Falcon-512 signature; Ed25519 on its own is rejected.</span></div>
      <div className="va-top">
        <div className={'va-card' + (ready ? ' on' : '')}>
          <div className="va-lat"></div>
          <div className="va-row"><div className="va-brand"><span><svg><use href="#i-vault" /></svg></span><div>PQ vault<small>pq_guard · demo</small></div></div><span className={'va-st' + (ready ? (pqOnly ? ' pq' : ' on') : '')}><i></i><span>{stat}</span></span></div>
          <div className="va-bal"><small>Vault balance</small><b>{ready ? bal.toFixed(2) + ' SOL' : '—'}</b></div>
          <div className="va-row va-bot"><div><small className="va-l">Signing rule · <span className={ready ? 'up' : ''}>{ready ? (pqOnly ? 'Falcon-512 only' : 'Ed25519 + Falcon-512') : 'Not set up'}</span></small><div className="va-locks"><span className="va-lk"><i></i>Ed25519</span><span className="va-plus">+</span><span className="va-lk pq"><i></i>Falcon-512</span></div></div><div className="va-addr">{ready && addr ? 'PQg' + addr.slice(3, 8) + '…' + addr.slice(-4) : 'demo'}</div></div>
        </div>
        <div className="panel va-side">
          <div className="va-prog"><div className="va-ring"><svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="23" /><circle className="va-arc" cx="27" cy="27" r="23" style={{ strokeDashoffset: C - (C * step) / 4, stroke: ready ? 'var(--up)' : '#fff' }} /></svg><b>{step}/4</b></div><div><h4>{ready ? 'Vault is active' : 'Set up your vault'}</h4><p>{ready ? 'Ed25519 and Falcon-512 both guard every withdrawal.' : 'About a minute. Four wallet approvals.'}</p></div></div>
          {!ready ? (
            <div>
              <div className="vx-list">{STEPS.map(([b, s, c], i) => <div key={i} className={'vx-row' + (i < step ? ' ok' : i === step ? (running ? ' cur run' : ' cur') : '')}><i>{i < step ? '✓' : i + 1}</i><div><b>{b}</b><small>{s}</small></div><span className="vx-chip">{c}</span></div>)}</div>
              <div className="vbtns"><button className="btn btn-primary" disabled={running} onClick={setup}>{!addr ? 'Connect a wallet' : running ? 'Setting up…' : step ? 'Continue setup' : 'Set up vault'}</button></div>
            </div>
          ) : (
            <div>
              <div className="seg vx-seg"><button className={dir === 'dep' ? 'on' : ''} onClick={() => setDir('dep')}>Deposit</button><button className={dir === 'wd' ? 'on' : ''} onClick={() => setDir('wd')}>Withdraw</button></div>
              <div className="vx-amt"><div className="vx-al"><span>Amount</span><span>{dir === 'wd' ? 'available ' + bal.toFixed(2) + ' SOL' : ''}</span></div><div className="vx-in"><input value={amt} inputMode="decimal" autoComplete="off" onChange={(e) => setAmt(e.target.value)} /><span>SOL</span></div></div>
              <div className="vx-list">
                <div className="vx-row"><i>1</i><div><b>Signed with</b><small>Who has to approve this move</small></div><span className="vx-chip">{dir === 'dep' ? 'Ed25519 (your wallet)' : pqOnly ? 'Falcon-512 only' : 'Ed25519 + Falcon-512'}</span></div>
                <div className="vx-row"><i>2</i><div><b>Compute</b><small>Solana compute units used</small></div><span className="vx-chip">{dir === 'dep' ? '~10k CU' : '~650k CU'}</span></div>
                <div className="vx-row"><i>3</i><div><b>Moved by</b><small>The program that moves the SOL</small></div><span className="vx-chip">{dir === 'dep' ? 'System program → vault' : 'pq_guard → wallet'}</span></div>
                <div className="vx-row vx-sig"><i>4</i><div><b>Falcon-512 signature</b><small>{lastSig}</small></div><span className="vx-chip pq">666 B</span></div>
                <div className="vx-row"><i>5</i><div><b>PQ-only mode</b><small>{pqOnly ? 'On: Ed25519 alone can no longer move funds.' : 'Off: withdrawals need Ed25519 and Falcon-512 together.'}</small></div><button className="vx-chip vx-btn" onClick={() => setPqOnly(!pqOnly)}>{pqOnly ? 'Turn off' : 'Turn on'}</button></div>
              </div>
              <div className="vbtns vx-btns"><button className="btn btn-primary" onClick={move}>{dir === 'dep' ? 'Deposit' : 'Withdraw'}</button><button className="btn btn-ghost" onClick={() => nav('/app/launch')}>Metadata authority →</button></div>
            </div>
          )}
        </div>
      </div>
      <div className="va-keys">
        <div className="panel va-k">
          <div className="va-kt"><span className="va-ic"><svg><use href="#i-wallet" /></svg></span><div><b>Ed25519</b><small>your Solana wallet</small></div><span className="tagpill">Classical</span></div>
          <div className="va-kv"><span>Key</span><span>{addr ? shortA(addr) : 'Connect a wallet'}</span><span>Breaks at Q-day</span><span>yes</span></div>
        </div>
        <div className="panel va-k">
          <div className="va-kt"><span className="va-ic pq"><svg><use href="#i-key" /></svg></span><div><b>Falcon-512</b><small>lives only in this browser</small></div><span className={'tagpill' + (fp ? ' ok' : '')}>{fp ? 'Ready' : 'Missing'}</span></div>
          <div className="va-fp">{Array.from({ length: 12 }, (_, i) => <i key={i} style={fp ? { background: fp[i] } : undefined}></i>)}</div>
          <div className="va-kv"><span>Key</span><span>{fp ? '897 B public key · fp ' + fp[0].slice(1, 5) + fp[1].slice(1, 5) : 'Not created · lives only in this browser'}</span></div>
          <div className="vbtns va-kb">{fp && <button className="btn btn-ghost btn-sm">Back up key</button>}<button className="btn btn-ghost btn-sm">Restore a key</button></div>
        </div>
        <div className="panel va-k">
          <div className="ph"><h4>Activity</h4><small><span>{nonce}</span> Falcon-signed</small></div>
          <div className="console" ref={logRef}>{log.length ? <span dangerouslySetInnerHTML={{ __html: log.join('<br>') }} /> : <span className="d">// vault transactions show up here</span>}</div>
        </div>
      </div>
      <div className="panel va-side vx-scanp" style={{ marginTop: 16 }}>
        <div className="va-prog"><div className="va-ring"><svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="23" /><circle className="va-arc" cx="27" cy="27" r="23" style={addr ? { strokeDashoffset: C * (ready ? 0.25 : 0.75), stroke: ready ? 'var(--up)' : '#f5b453' } : undefined} /></svg><b>{addr ? (ready ? '3/4' : '1/4') : '—'}</b></div><div><h4>Exposure scan</h4><p>Every Solana address is its own public key. This is what a quantum computer could reach.</p></div></div>
        <div className="vx-list vx-scan">
          {!addr ? <div className="eempty"><EmptyArt /><b>Connect a wallet to scan it</b><p>The scan shows which of your keys a quantum computer could reach, and what the PQ vault protects.</p></div> : <>
            <div className="vx-row bad"><i>!</i><div><b>Wallet {shortA(addr)}</b><small>The address is the raw Ed25519 public key, already on-chain</small></div><span className="vx-chip bad">exposed</span></div>
            <div className={'vx-row ' + (ready ? 'good' : 'bad')}><i>{ready ? '✓' : '!'}</i><div><b>SOL you hold</b><small>{ready ? 'Funds in the vault need Falcon-512 too' : 'Everything sits behind Ed25519 alone'}</small></div><span className={'vx-chip ' + (ready ? 'ok' : 'bad')}>{ready ? 'vaulted' : 'exposed'}</span></div>
            <div className="vx-row good"><i>✓</i><div><b>Coins you launched</b><small>Mint and freeze revoked at launch: no key left to steal</small></div><span className="vx-chip ok">safe</span></div>
            <div className={'vx-row ' + (ready ? 'good' : '')}><i>{ready ? '✓' : '·'}</i><div><b>Migration registry</b><small>{ready ? 'Falcon key hash ready to commit before Q-day' : 'Set up the vault to commit a PQ key'}</small></div><span className={'vx-chip' + (ready ? ' pq' : '')}>{ready ? 'ready' : 'pending'}</span></div>
          </>}
        </div>
      </div>
    </section>
  );
}
