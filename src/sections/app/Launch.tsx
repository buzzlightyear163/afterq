import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BRAND } from '../../brand';
import Icon from '../../components/Icon';
import { useWallet } from '../../hooks/useWallet';
import { COINS, Coin, GRAD_SOL, curvePct, fmtAge, fmtC, fmtSol, fmtUsd, grad, mcapOf, quoteBuy, shortA } from '../../data/demo';
import { RM, b58, sleep } from '../../lib/fx';
import { openWallet } from '../../layouts/AppShell';

type Mode = 'open' | 'sealed' | 'pq' | 'ghost';
const MODE_NAMES: Record<Mode, string> = { open: 'Open curve', sealed: 'Sealed auction', pq: 'Post-quantum', ghost: 'Ghost' };
const SOC_X = 'M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.3l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.5l11.2 14.5Z';

function LaunchCard({ c, i, onOpen }: { c: Coin; i: number; onOpen: () => void }) {
  const pct = curvePct(c);
  const pill = c.phase === 'Graduated' ? <span className="lpill ok glow">Graduated</span> : c.phase === 'Graduating' ? <span className="lpill warn glow">Graduating</span> : c.phase === 'Sealed' ? <span className="lpill seal">Sealed</span> : <span className="lpill">Curve</span>;
  return (
    <a className="lcard in" href="#" style={{ '--i': Math.min(i, 12) } as React.CSSProperties} onClick={(e) => { e.preventDefault(); onOpen(); }}>
      <div className="lc-top"><i className="lc-ico" style={{ background: grad(c) }}></i><div className="lc-n"><b>{c.name}</b><small>${c.symbol}</small></div>{pill}</div>
      <dl>
        <div><dt>Mcap</dt><dd>{fmtUsd(mcapOf(c))}</dd></div>
        <div><dt>Reserves</dt><dd>{fmtSol(c.phase === 'Graduated' ? GRAD_SOL : c.raised)} SOL</dd></div>
        <div><dt>Age</dt><dd>{fmtAge(c.ageMin)}</dd></div>
        <div><dt>Holders</dt><dd>{c.holders.toLocaleString('en-US')}</dd></div>
      </dl>
      <div className="lc-curve"><div><span>{c.phase === 'Graduated' ? 'Raydium pool' : 'Curve'}</span><span>{pct.toFixed(pct >= 10 || pct === 0 ? 1 : 2)}%</span></div><span className="lbar"><span style={{ width: Math.max(pct, 0.8) + '%' }}></span></span></div>
      <div className="lc-f">{c.pqSafe ? <span className="lpq">◆ PQ-Safe</span> : <span className="lpq no">not PQ-Safe</span>}<span className="mono">{shortA(c.mint)}</span></div>
    </a>
  );
}

export default function Launch() {
  const nav = useNavigate();
  const { addr } = useWallet();
  const [name, setName] = useState('');
  const [tick, setTick] = useState('');
  const [img, setImg] = useState<string | null>(null);
  const [x, setX] = useState(''); const [ig, setIg] = useState(''); const [web, setWeb] = useState('');
  const [dev, setDev] = useState('');
  const [mode, setMode] = useState<Mode>('open');
  const [pqSealed, setPqSealed] = useState(false);
  const [win, setWin] = useState(150);
  const [metaMode, setMetaMode] = useState(0);
  const [cur, setCur] = useState('lsId');
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState(''); const [f, setF] = useState('all'); const [s, setS] = useState('new');
  const fileRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);

  const sealed = mode === 'sealed' || (mode === 'pq' && pqSealed);
  const meta = mode === 'pq' ? 1 : metaMode;
  const pqOk = meta !== 2;
  const T = tick.trim().toUpperCase();

  // Step rail follows the section in view.
  useEffect(() => {
    const vis = new Map<string, number>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => vis.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
      const best = [...vis.entries()].filter((e) => e[1] > 0).sort((a, b) => b[1] - a[1])[0];
      if (best) setCur(best[0]);
    }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
    ['lsId', 'lsSoc', 'lsMode', 'lsAuth', 'lsGo'].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  useEffect(() => { if (logRef.current) logRef.current.scrollTop = 1e6; }, [log]);

  const done: Record<string, boolean> = { lsId: !!(name.trim() && T), lsSoc: !!(x.trim() || ig.trim() || web.trim()) };
  done.lsMode = done.lsId && !['lsId', 'lsSoc', 'lsMode'].includes(cur);
  done.lsAuth = done.lsMode && cur === 'lsGo';

  const devQ = useMemo(() => { const v = parseFloat(dev); return !sealed && v > 0 ? quoteBuy(0, v) : null; }, [dev, sealed]);
  const devS = sealed ? <>Sealed launches have no dev buy: bid in the window like everyone else, at the same price.</>
    : devQ?.graduates ? <span style={{ color: 'var(--down)' }}>That would buy the whole curve. Try a smaller amount.</span>
    : devQ ? <>≈ <b>{fmtC(devQ.out)} ${T || 'TICKER'}</b> · <b>{((devQ.out / 1e9) * 100).toFixed(2)}%</b> of supply · {fmtSol(parseFloat(dev))} SOL incl. 1% fee · bought before anyone else</>
    : dev.trim() && !(parseFloat(dev) > 0) ? <span style={{ color: 'var(--down)' }}>Enter an amount in SOL, or leave it empty.</span>
    : <>Buy first, inside the launch transaction itself, before anyone else can.</>;

  const secs = Math.round(win * 0.4);
  const tail = ['buy / sell on x·y=k until ' + GRAD_SOL + ' SOL', 'graduate → Raydium CPMM, LP locked'];
  const spec = mode === 'sealed'
    ? { title: 'Sealed batch auction', desc: `For the first ≈ ${secs} s, bid amounts stay hidden. When the window closes, bidders reveal and every revealed bid fills at one price. No sniping, no bundles.`, steps: ['create_launch · sealed window ' + win + ' slots', 'commit_bid · hidden amount, 1 / 5 / 25 SOL escrow', 'reveal → settle at one price', ...tail] }
    : mode === 'pq'
      ? { title: 'Post-quantum launch', desc: "Your PQ vault becomes the coin's metadata authority from slot 0, so every change needs Ed25519 plus a Falcon-512 signature checked on-chain.", steps: ['create_launch · vault is metadata authority', ...(sealed ? ['sealed window · one clearing price'] : []), 'birth inscription · Falcon-signed, anchored to Bitcoin', ...tail] }
      : { title: 'Open curve', desc: `A constant-product bonding curve opens at slot 0. Once it raises ${GRAD_SOL} SOL, liquidity moves to Raydium CPMM and the LP is locked forever.`, steps: ['create_launch · mint revoked, freeze never set', ...tail] };

  const goLabel = !addr ? 'Connect a wallet to launch' : busy ? 'Launching…' : (T ? 'Launch $' + T : 'Launch') + (mode === 'pq' ? ' · post-quantum' : mode === 'sealed' ? ' · sealed' : '');
  const state = !addr ? 'Connect a wallet' : busy ? 'Signing…' : 'Ready';

  const add = (l: string) => setLog((L) => [...L, l]);
  const launch = async () => {
    if (!addr) { openWallet(); return; }
    if (!name.trim() || !T) { add('<span class="d">// add a name and a ticker first</span>'); document.getElementById('lName')?.focus(); return; }
    setBusy(true); setLog([]);
    const sig = () => b58(8) + '…';
    add(`<span class="d">// demo mode: nothing is sent to Solana</span>`);
    await sleep(500); add(`create_launch · $${T} · ${MODE_NAMES[mode]} <span class="up">✓</span> <span class="d">${sig()}</span>`);
    await sleep(600); add(`mint authority revoked · freeze never set <span class="up">✓</span>`);
    if (devQ) { await sleep(500); add(`dev buy · ${fmtC(devQ.out)} $${T} <span class="up">✓</span>`); }
    if (mode === 'pq') { await sleep(700); add(`birth inscription · Falcon-512 signed (666 B) <span class="up">✓</span>`); }
    await sleep(600); add(`birth certificate memo · queued for Bitcoin anchor <span class="up">✓</span>`);
    await sleep(400); add(`<span class="up">$${T} is on the curve.</span> <span class="d">TODO(backend): real transaction</span>`);
    setBusy(false);
  };

  const onFile = (fl: FileList | null) => {
    const file = fl?.[0]; if (!file) return;
    const r = new FileReader(); r.onload = () => setImg(String(r.result)); r.readAsDataURL(file);
  };
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    let L = COINS.filter((c) => {
      if (f === 'open' && c.phase !== 'Open') return false;
      if (f === 'sealed' && c.phase !== 'Sealed') return false;
      if (f === 'grad' && c.phase !== 'Graduated' && c.phase !== 'Graduating') return false;
      if (f === 'pq' && !c.pqSafe) return false;
      return !t || c.name.toLowerCase().includes(t) || c.symbol.toLowerCase().includes(t) || c.mint.toLowerCase().includes(t);
    });
    const by: Record<string, (a: Coin, b: Coin) => number> = { new: (a, b) => a.ageMin - b.ageMin, mc: (a, b) => mcapOf(b) - mcapOf(a), curve: (a, b) => curvePct(b) - curvePct(a), res: (a, b) => b.raised - a.raised };
    L = L.slice().sort(by[s]);
    return L;
  }, [q, f, s]);
  const gradN = COINS.filter((c) => c.phase === 'Graduated').length;
  const raised = COINS.reduce((a, c) => a + (c.phase === 'Graduated' ? GRAD_SOL : c.raised), 0);
  const ticker = (p: string) => COINS.map((c) => (
    <span key={p + c.mint} className="lt-i" onClick={() => nav('/coin/' + c.mint)}><i style={{ background: grad(c) }}></i><b>${c.symbol}</b><span>{fmtUsd(mcapOf(c))}</span><em className={c.phase === 'Graduated' ? 'up' : ''}>{c.phase === 'Graduated' ? 'graduated' : curvePct(c).toFixed(1) + '% curve'}</em></span>
  ));

  return (
    <section className="aview" id="v-launch" ref={root}>
      <div className="lhero" id="lHero">
        <div className="lh-copy">
          <div className="lh-badge"><svg viewBox="0 0 80 28" aria-hidden="true"><defs><pattern id="lhLat" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8 L8 0 M-2 2 L2 -2 M6 10 L10 6" /></pattern></defs><rect className="lh-lat" x="-8" width="96" height="28" fill="url(#lhLat)" /></svg><span>Falcon-512 · vault signs</span></div>
          <h1>Launch a coin</h1>
          <p>Your coin lives on <b>Solana</b>: it trades on the {BRAND.name} curve and then graduates into a Raydium CPMM pool. Put its authorities in a <b>post-quantum vault</b> that needs a Falcon-512 signature on top of Ed25519 and it earns the <b>PQ-Safe</b> badge. Its birth certificate is anchored on <b>Bitcoin</b>, a proof-of-work timestamp that still holds after Q-day, and buyers can come in from <b>Zcash</b> through Ghost entry.</p>
          <div className="lh-cta"><button className="btn btn-primary" onClick={() => { scrollTo('lName'); setTimeout(() => document.getElementById('lName')?.focus({ preventScroll: true }), 450); }}>Create a launch</button><button className="btn btn-ghost" onClick={() => scrollTo('lcSec')}>Browse launches</button><span className="tagpill"><span className="dotlive" style={{ width: 6, height: 6 }}></span>demo</span></div>
        </div>
        <div className="lh-art">
          <svg className="lh-svg" viewBox="0 0 400 204" role="img" aria-label="Bonding curve rising toward the graduation line">
            <defs>
              <linearGradient id="lhFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".16" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
              <linearGradient id="lhStroke" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset=".6" stopColor="#fff" /><stop offset="1" stopColor="#8cc8ff" /></linearGradient>
              <pattern id="lhDots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="#fff" fillOpacity=".09" /></pattern>
            </defs>
            <rect width="400" height="200" fill="url(#lhDots)" />
            <rect className="lh-seal" x="24" y="34" width="62" height="146" rx="6" />
            <text className="lh-t" x="55" y="196" textAnchor="middle">sealed window</text>
            <line className="lh-grad" x1="24" x2="376" y1="34" y2="34" />
            <text className="lh-t" x="376" y="24" textAnchor="end">Graduates · <tspan>{GRAD_SOL} SOL</tspan> → Raydium CPMM</text>
            <path className="lh-area" d="M24 168 C 90 160, 130 116, 188 98 S 300 52, 368 36 L 368 180 L 24 180 Z" />
            <path className="lh-curve" d="M24 168 C 90 160, 130 116, 188 98 S 300 52, 368 36" />
            <circle className="lh-end" cx="368" cy="36" r="4" /><circle className="lh-ring" cx="368" cy="36" r="4" />
            <circle className="lh-dot" r="4.5" />
          </svg>
          <div className="lh-stats"><div><small>Launches</small><b>{COINS.length}</b></div><div><small>Graduated</small><b>{gradN}</b></div><div><small>Raised on curves</small><b>{fmtSol(raised)} SOL</b></div><div><small>PQ-Safe</small><b>{COINS.filter((c) => c.pqSafe).length}</b></div></div>
        </div>
      </div>
      <div className="lticker" id="lTicker"><div className="lt-move" style={{ animationDuration: Math.max(18, COINS.length * 4.5) + 's' }}>{ticker('a')}{ticker('b')}</div></div>

      <div className="lbuild" id="lBuild">
        <aside className="lrail"><div className="lr-in">
          <h3>New launch</h3><p>Five steps, all enforced by the program rather than by us.</p>
          <div className="lsteps">
            {[['lsId', 'Token', 'Name, ticker, image'], ['lsSoc', 'Socials', 'Optional links'], ['lsMode', 'Launch mode', 'How the curve opens'], ['lsAuth', 'Authorities', 'Who controls the coin'], ['lsGo', 'Review & sign', 'One wallet approval']].map(([id, b, sm], i) => {
              const d = done[id] && id !== cur;
              return <button key={id} className={'lst' + (d ? ' done' : '') + (id === cur ? ' cur' : '')} onClick={() => { setCur(id); scrollTo(id); }}><i>{d ? '✓' : i + 1}</i><span><b>{b}</b><small>{sm}</small></span></button>;
            })}
          </div>
        </div></aside>

        <div className="panel lform">
          <section className="lsx" id="lsId"><div className="lsh"><h4>Token</h4><small>SPL · 6 decimals · 1B supply</small></div>
            <div className="lid">
              <label className={'ltile' + (img ? ' has' : '')} id="lDrop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files); }}>
                <input type="file" ref={fileRef} accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => onFile(e.target.files)} />
                <span className="dthumb" style={img ? { backgroundImage: `url(${img})` } : undefined}>{img ? '' : '+'}</span>
                <span className="lt-up"><svg viewBox="0 0 24 24"><path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg><b>{img ? 'Replace image' : 'Drop image'}</b><small>PNG · JPG · WebP · GIF</small></span>
                {img && <button type="button" className="lt-x" title="Remove image" onClick={(e) => { e.preventDefault(); setImg(null); if (fileRef.current) fileRef.current.value = ''; }}>✕</button>}
              </label>
              <div className="lid-f">
                <div className="lrow">
                  <div className="ff ff-name"><label><span>Name</span><span>{new TextEncoder().encode(name).length}/32</span></label><input id="lName" maxLength={32} placeholder={BRAND.demoCoinName} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} /></div>
                  <div className="ff ff-tick"><label><span>Ticker</span><span>{tick.length}/10</span></label><span className="ff-pre">$</span><input className="mono" maxLength={10} placeholder={BRAND.demoCoin} autoComplete="off" value={tick} onChange={(e) => setTick(e.target.value)} /></div>
                </div>
                <div className="lsoc" id="lsSoc">
                  <label className="ff ff-i"><svg viewBox="0 0 24 24"><path fill="currentColor" d={SOC_X} /></svg><input className="mono" maxLength={31} placeholder="@handle" autoComplete="off" value={x} onChange={(e) => setX(e.target.value)} /></label>
                  <label className="ff ff-i"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.7" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.7" /><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" /></svg><input className="mono" maxLength={31} placeholder="@handle" autoComplete="off" value={ig} onChange={(e) => setIg(e.target.value)} /></label>
                  <label className="ff ff-i"><svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z" /></g></svg><input className="mono" maxLength={200} placeholder="website" autoComplete="off" value={web} onChange={(e) => setWeb(e.target.value)} /></label>
                </div>
              </div>
            </div>
            <div className={'ldev' + (sealed ? ' off' : '')}>
              <label className="ff ldev-f"><span className="ldev-l">Dev buy <em>optional</em></span><span className="ldev-r"><input className="mono" inputMode="decimal" placeholder="0" autoComplete="off" disabled={sealed} value={dev} onChange={(e) => setDev(e.target.value)} /><span>SOL</span></span></label>
              <div className="ldev-q">{['0.1', '0.5', '1', ''].map((d) => <button key={d} type="button" className={dev === d ? 'on' : ''} onClick={() => setDev(d)}>{d || 'None'}</button>)}</div>
              <small className="ldev-s">{devS}</small>
            </div>
          </section>

          <section className="lsx" id="lsMode"><div className="lsh"><h4>Launch mode</h4><small>enforced by aq_curve</small></div>
            <div className="modecards mtabs">
              <button className={'mcard' + (mode === 'open' ? ' on' : '')} onClick={() => setMode('open')}><b><svg className="mt-ic" viewBox="0 0 34 34"><path d="M4 28C12 27 16 20 20 14S27 6 30 5" fill="none" stroke="currentColor" strokeWidth="2.4" /></svg>Open curve<i></i></b><span>Constant-product bonding curve from slot 0, graduating into Raydium CPMM with the LP locked forever.</span><em><code>x·y=k</code><code>Raydium CPMM</code><code>LP locked</code></em></button>
              <button className={'mcard' + (mode === 'sealed' ? ' on' : '')} onClick={() => setMode('sealed')}><b>Sealed auction<i></i></b><span>Bids stay hidden until the window closes, then all fill at one price. No sniping, no bundles.</span><em><code>hidden bids</code><code>commit-reveal</code><code>uniform price</code></em></button>
              <button className={'mcard pqm' + (mode === 'pq' ? ' on' : '')} onClick={() => setMode('pq')}><b>Post-quantum<i></i></b><span>Your PQ vault controls the coin from slot 0, and its logo becomes a Falcon-signed, PQ-locked birth inscription.</span><em><code>Falcon-512</code><code>Ed25519 hybrid</code><code>PQ-locked birth</code></em></button>
              <button className="mcard" disabled title="Coming with Ghost entry"><b>Ghost · soon<i></i></b><span>Buyers enter from Zcash's Orchard pool onto fresh Solana addresses. Coming soon.</span><em><code>Orchard</code><code>Halo 2</code><code>unlinkable</code></em></button>
            </div>
            <div className={'mdet m-' + mode + (sealed ? ' m-sealed-on' : '')}>
              <div><h5>{spec.title}</h5><p className="mdesc">{spec.desc}</p>
                <div className="mspec">
                  {mode === 'pq' && (addr ? <p className="mvault g">✓ demo vault {shortA(addr)} · Falcon key ready · active</p> : <p className="mvault w">Connect a wallet to use your PQ vault. <a href="/app/vault" onClick={(e) => { e.preventDefault(); nav('/app/vault'); }}>Open Vault →</a></p>)}
                  <div className="flow">{spec.steps.map((t, i) => <div key={i}><b>{i + 1}</b>{t}</div>)}</div>
                </div>
              </div>
              <div className="mart"><svg viewBox="0 0 200 120" aria-hidden="true"><defs><linearGradient id="mFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".2" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
                <rect className="ma-seal" x="8" y="14" width="44" height="96" rx="5" /><text className="ma-st" x="30" y="117" textAnchor="middle">sealed</text>
                <path className="ma-area" d="M8 104 C60 100 90 74 120 54 S170 22 192 16 L192 110 L8 110Z" fill="url(#mFill)" />
                <path className="ma-line" d="M8 104 C60 100 90 74 120 54 S170 22 192 16" />
                <line className="ma-grad" x1="8" x2="192" y1="16" y2="16" /><text className="ma-gt" x="192" y="10" textAnchor="end"><tspan>{GRAD_SOL} SOL</tspan> → Raydium</text>
                <circle className="ma-dot" r="3.6"><animateMotion dur="5s" repeatCount="indefinite" path="M8 104 C60 100 90 74 120 54 S170 22 192 16" /></circle>
              </svg></div>
            </div>
            {mode === 'pq' && <label className="infal" style={{ marginBottom: 12 }}><input type="checkbox" checked={pqSealed} onChange={(e) => setPqSealed(e.target.checked)} /><span><b>Open with a sealed batch auction</b><small>Combine both: the first window clears at one price, and the coin is PQ-controlled from its first slot.</small></span></label>}
            {sealed && <div className="fld"><label>Sealed window <span>≈ {secs} s, then 60 s to reveal</span></label><div className="slider"><input type="range" min="30" max="1500" step="30" value={win} style={{ '--p': ((win - 30) / 1470) * 100 + '%' } as React.CSSProperties} onChange={(e) => setWin(+e.target.value)} /><output>{win} slots</output></div></div>}
          </section>

          <section className="lsx" id="lsAuth"><div className="lsh"><h4>Authorities</h4><small>enforced on-chain</small></div>
            <div className="authlist">
              <div className="auth"><svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6l-8-3Z" /><path d="m8.5 12 2.4 2.4 4.6-4.8" /></g></svg><span><b>Mint · Freeze · LP</b><small>Revoked at launch · never set · locked at graduation</small></span><span className="tagpill ok"><i className="adot"></i>3 / 3 locked</span></div>
              <div className="auth auth-m"><svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6l-8-3Z" /><path d="m8.5 12 2.4 2.4 4.6-4.8" /></g></svg><span><b>Metadata</b><small>Who can edit name and image</small></span>
                <div className="seg">{['Immutable', 'PQ vault', 'My wallet'].map((t, i) => <button key={t} className={meta === i ? 'on' : ''} disabled={mode === 'pq' && i !== 1} onClick={() => setMetaMode(i)}>{t}</button>)}</div></div>
            </div>
            {meta === 1 && <div className="fld"><label>pq_guard address <span>{addr ? 'active' : 'must be activated'}</span></label><input className="inp mono" readOnly value={addr ? 'PQg' + addr.slice(3, 12) + '… authority PDA' : ''} placeholder="Connect a wallet to derive your vault PDA" /></div>}
            <div className={'pqbadge' + (pqOk ? ' ok' : '')} aria-live="polite"><span className="ic"><Icon id="i-vault" /></span><div><b>PQ-Safe badge</b><small>{pqOk ? (meta === 0 ? 'Earned: no key can ever change this coin.' : 'Earned: metadata changes need Ed25519 + Falcon-512.') : 'Not earned: your Ed25519 wallet could change the metadata. Recorded on-chain as pq_safe = false.'}</small></div><span className="st"></span></div>
          </section>
        </div>

        <div className="stack lside">
          <div className="pv-h"><span>Live preview</span><span>as listed</span></div>
          <div className="lpv">
            <div className="lpv-top"><span className={'lpv-av' + (img ? ' img' : '')} style={img ? { backgroundImage: `url(${img})` } : undefined}>{img ? '' : (T || name || 'N')[0]}</span><div><b>{name.trim() || 'Your coin'}</b><small><span>${T || 'TICKER'}</span> · just now</small></div><span className="lpv-mode">{MODE_NAMES[mode]}</span></div>
            <div className="lpv-kv"><div><small>Mcap</small><span>{fmtUsd((30 / 1.073e9) * 1e9 * 182)}</span></div><div><small>Holders</small><span>0</span></div><div><small>Curve</small><span>0%</span></div></div>
            <div className="lpv-bar"><i></i></div>
            <div className="lpv-b"><span className={'chip-pq' + (pqOk ? ' ok' : '')}>PQ-Safe</span><span>BTC-anchored</span><span>LP locks</span>{(() => { const n = [x, ig, web].filter((v) => v.trim()).length; return n ? <span>{n + (n > 1 ? ' links' : ' link')}</span> : null; })()}</div>
          </div>
          <div className="pv-h"><span>On-chain receipt</span><small>demo config</small></div>
          <div className="lrcpt"><div className="kv" style={{ marginTop: 0 }}>
            <span>Program</span><span>aq_curve · <span className="dim">TODO(backend)</span></span>
            <span>Graduation</span><span>{GRAD_SOL} SOL</span>
            <span>Trading fee</span><span>1%</span>
            <span>Raydium fee tier</span><span>1%</span>
            <span>Launch cost</span><span>~0.02 SOL rent + fees</span>
          </div></div>
          <div className="lchains">
            <div><b><svg><use href="#c-sol" /></svg>Solana</b><small>Curve + Raydium pool</small></div>
            <div><b><svg><use href="#c-btc" /></svg>Bitcoin</b><small>Birth anchored</small></div>
            <div><b><svg><use href="#c-zec" /></svg>Zcash</b><small>Ghost entry</small></div>
          </div>
          <div className="lgo" id="lsGo">
            <div className="pv-h"><span>Launch</span><small>{state}</small></div>
            <button className="btn btn-primary btn-block" style={{ height: 46 }} disabled={busy} onClick={launch}>{goLabel}</button>
            <div className="console" ref={logRef}>{log.length ? <span dangerouslySetInnerHTML={{ __html: log.join('<br>') }} /> : <span className="d ph0">// your launch's transactions show up here, with explorer links</span>}</div>
          </div>
        </div>
      </div>

      <div className="lsec" id="lcSec">
        <div className="lsec-h"><div><h3>Launches</h3><small>{COINS.length} coins · demo data</small></div><button className="btn btn-ghost btn-sm"><svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3" /></svg>Refresh</button></div>
        <div className="lsec-tools">
          <label className="lsearch"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="7" cy="7" r="4.8" /><path d="m10.6 10.6 3.4 3.4" /></svg><input placeholder="Search name, ticker or mint" autoComplete="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <div className="lchips">{[['all', 'All'], ['open', 'Curve'], ['sealed', 'Sealed'], ['grad', 'Graduated'], ['pq', 'PQ-Safe']].map(([k, t]) => <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{t}</button>)}</div>
          <div className="lchips"><span>Sort</span>{[['new', 'Newest'], ['mc', 'Mcap'], ['curve', 'Curve'], ['res', 'Reserves']].map(([k, t]) => <button key={k} className={s === k ? 'on' : ''} onClick={() => setS(k)}>{t}</button>)}</div>
        </div>
        <div className="lgrid">
          {list.length ? list.map((c, i) => <LaunchCard key={c.mint} c={c} i={i} onOpen={() => nav('/coin/' + c.mint)} />)
            : <div className="eempty"><EmptyArt /><b>No launches match</b><p>Try another name or ticker, or clear the filters.</p><div className="eempty-c"><button className="btn btn-ghost btn-sm" onClick={() => { setQ(''); setF('all'); }}>Clear filters</button></div></div>}
        </div>
      </div>
    </section>
  );
}

export function EmptyArt({ sm = false }: { sm?: boolean }) {
  return (
    <svg className={'eart' + (sm ? ' sm' : '')} viewBox="0 0 200 110" aria-hidden="true"><rect className="ea-t ea1" x="110" y="8" width="17" height="17" rx="5" /><circle className="ea-t ea2" cx="90" cy="22" r="5" /><rect className="ea-t ea3" x="72" y="40" width="17" height="17" rx="5" /><path className="ea-l" d="M34 98 C 64 94, 76 78, 100 74 S 148 68, 168 62" /><circle className="ea-d" r="2.6" /></svg>
  );
}
