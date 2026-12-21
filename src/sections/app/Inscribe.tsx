import { useMemo, useRef, useState } from 'react';
import { BRAND } from '../../brand';
import { useWallet } from '../../hooks/useWallet';
import { openWallet } from '../../layouts/AppShell';
import { b58, sleep } from '../../lib/fx';
import { COINS, shortA } from '../../data/demo';

type Ins = { n: number; home: string; owner: string; pq: boolean; birth?: string; sale?: number; size: string; art: string; text?: string; mine?: boolean };
/** Generated, original tile art (no external images). */
const art = (h1: string, h2: string, k: number) => {
  const shapes = [
    `<circle cx="64" cy="64" r="34" fill="none" stroke="${h1}" stroke-width="7"/>`,
    `<rect x="30" y="30" width="68" height="68" rx="14" fill="none" stroke="${h1}" stroke-width="7"/><rect x="52" y="52" width="24" height="24" rx="5" fill="${h1}"/>`,
    `<path d="M24 92 C 48 88, 56 60, 72 52 S 96 36, 104 30" fill="none" stroke="${h1}" stroke-width="6" stroke-linecap="round"/><circle cx="104" cy="30" r="7" fill="${h1}"/>`,
    `<g fill="${h1}"><rect x="28" y="28" width="20" height="20" rx="4"/><rect x="54" y="28" width="20" height="20" rx="4" opacity=".4"/><rect x="80" y="28" width="20" height="20" rx="4"/><rect x="28" y="54" width="20" height="20" rx="4"/><rect x="80" y="54" width="20" height="20" rx="4" opacity=".4"/><rect x="28" y="80" width="20" height="20" rx="4"/><rect x="54" y="80" width="20" height="20" rx="4"/><rect x="80" y="80" width="20" height="20" rx="4"/></g>`,
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><radialGradient id="g" cx=".3" cy=".25" r="1"><stop offset="0" stop-color="${h2}"/><stop offset="1" stop-color="#0b0b0d"/></radialGradient></defs><rect width="128" height="128" fill="url(#g)"/>${shapes[k % 4]}</svg>`;
  return 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")';
};
const SEED: Ins[] = [
  { n: 6, home: b58(44), owner: b58(44), pq: false, birth: COINS[7].symbol, size: '1.0 KB', art: art('#a5f3fc', '#155e75', 0) },
  { n: 5, home: b58(44), owner: b58(44), pq: true, birth: COINS[5].symbol, size: '2.4 KB', art: art('#8ec5ff', '#1e4f8a', 1) },
  { n: 4, home: b58(44), owner: b58(44), pq: false, sale: 0.25, size: '5.4 KB', art: art('#ffb3b3', '#8f2d3b', 2) },
  { n: 3, home: b58(44), owner: b58(44), pq: true, size: '3.1 KB', art: art('#c7c7ff', '#3b3b8f', 3) },
  { n: 2, home: b58(44), owner: b58(44), pq: false, birth: COINS[1].symbol, size: '5.4 KB', art: art('#9be7c4', '#1f6b49', 0) },
  { n: 1, home: b58(44), owner: b58(44), pq: true, birth: COINS[0].symbol, size: '2.0 KB', art: art('#ffffff', '#55555c', 3) },
];

/** Inscriptions, demo: gallery and inscribe flow run locally. TODO(backend): memo writes + index replay. */
export default function Inscribe() {
  const { addr } = useWallet();
  const [tab, setTab] = useState<'image' | 'text'>('image');
  const [items, setItems] = useState<Ins[]>(SEED);
  const [prev, setPrev] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [falcon, setFalcon] = useState(true);
  const [fil, setFil] = useState('all');
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [anchored, setAnchored] = useState(0);
  const file = useRef<HTMLInputElement>(null);

  const onFile = (fl: FileList | null) => { const f = fl?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setPrev(String(r.result)); r.readAsDataURL(f); };
  const bytes = tab === 'text' ? new TextEncoder().encode(text).length : prev ? Math.min(9000, Math.round(prev.length * 0.75 * 0.2)) : 0;
  const memos = Math.max(1, Math.ceil((bytes * 4) / 3 / 680));
  const go = async () => {
    if (!addr) { openWallet(); return; }
    if (tab === 'image' ? !prev : !text.trim()) { setLog(['// add an image or some text first']); return; }
    setBusy(true); setLog([]);
    const L = (s: string) => setLog((x) => [...x, s]);
    const n = items[0].n + 1;
    L(`// demo mode: nothing is written to Solana`);
    for (let i = 0; i < memos; i++) { await sleep(260); L(`aq1:img:${i}:${memos} · chunk ${i + 1}/${memos} ✓`); }
    await sleep(400); L(`aq1:ins genesis · sha256 recorded ✓`);
    if (falcon) { await sleep(500); L(`aq1:insf · Falcon-512 co-signature (666 B) ✓`); }
    await sleep(300); L(`#${n} inscribed · ${falcon ? 'PQ-locked' : 'Ed25519 only'}`);
    setItems((I) => [{ n, home: b58(44), owner: addr, pq: falcon, size: (bytes / 1000).toFixed(1) + ' KB', art: tab === 'image' && prev ? `url("${prev}")` : '', text: tab === 'text' ? text : undefined, mine: true }, ...I]);
    setPrev(null); setText(''); setBusy(false);
  };
  const shown = useMemo(() => items.filter((x) => fil === 'all' || (fil === 'pq' && x.pq) || (fil === 'birth' && x.birth) || (fil === 'sale' && x.sale) || (fil === 'mine' && x.mine)), [items, fil]);
  const total = items.length;

  return (
    <section className="aview" id="v-inscribe">
      <div className="vh"><div><h1>Inscriptions <span>numbered, permanent, quantum-signed.</span></h1><p>Put an image or a text on Solana itself, in order, with a number nobody can change. Co-sign it with your PQ vault's Falcon-512 key and its provenance, plus every transfer after it, keeps holding after Q-day, when plain Ed25519 signatures can be forged. The order is anchored on Bitcoin.</p></div></div>
      <div className="instats"><div><small>Inscriptions</small><b>{total}</b></div><div><small>For sale · floor</small><b>{items.filter((x) => x.sale).length ? '0.25 SOL' : '0'}</b></div><div><small>Bitcoin-anchored</small><b>{anchored}</b></div><div><small>Latest</small><b>#{items[0].n}</b></div></div>
      <div className="incard anc"><div className="anc-l"><svg className="ancoin"><use href="#c-btc" /></svg><div><b>{anchored ? `#1–#${anchored} anchored to Bitcoin` : 'Not anchored to Bitcoin yet'}</b><small>{anchored ? 'The order up to here is committed to proof-of-work (demo).' : `${total} inscriptions are ordered on Solana only. Anchoring commits their order to Bitcoin's proof-of-work, which still holds after Q-day.`}</small></div></div><div className="anc-r"><button className="btn btn-primary btn-sm" onClick={() => setAnchored(items[0].n)} disabled={anchored === items[0].n}>Anchor #1–#{items[0].n}</button></div></div>
      <div className="ingrid">
        <div className="incard incomp">
          <div className="intabs"><button className={tab === 'image' ? 'on' : ''} onClick={() => setTab('image')}>Image</button><button className={tab === 'text' ? 'on' : ''} onClick={() => setTab('text')}>Text</button></div>
          {tab === 'image' ? <label className="indrop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files); }}><input type="file" ref={file} accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => onFile(e.target.files)} />
            <span className={'inprev' + (prev ? ' has' : '')} style={prev ? { backgroundImage: `url(${prev})` } : undefined}><svg><use href="#i-plus" /></svg></span>
            <span className="indt"><b>{prev ? 'Image ready' : 'Drop images'}</b><small>PNG, JPG, WebP or GIF. Each is resized to 256 px, then stored on Solana in small pieces.</small></span></label>
            : <textarea className="inp intext" placeholder="Write something worth keeping forever. Up to 2,000 bytes." value={text} onChange={(e) => setText(e.target.value.slice(0, 2000))} />}
          <div className="incolrow"><label>Collection</label><select className="inp"><option value="">No collection</option></select></div>
          <div className="inopt"><label className={'infal' + (addr ? '' : ' off')}><input type="checkbox" disabled={!addr} checked={!!addr && falcon} onChange={(e) => setFalcon(e.target.checked)} /><span><b>Co-sign with Falcon-512 (PQ-lock)</b><small>{addr ? 'Your demo vault signs the genesis, so only it can move this piece later.' : 'Connect a wallet to inscribe.'}</small></span></label></div>
          <div className="incost">{bytes ? `${bytes.toLocaleString('en-US')} B · ${memos} memo tx${memos > 1 ? 's' : ''} + genesis${falcon ? ' + Falcon' : ''} · ≈ ${(0.000005 * (memos + 2)).toFixed(6)} SOL` : ''}</div>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={busy} onClick={go}>{!addr ? 'Connect a wallet' : busy ? 'Inscribing…' : 'Inscribe'}</button>
          <div className="inlog">{log.map((l, i) => <div key={i}>{l}</div>)}</div>
        </div>
        <div className="incard inhow">
          <h4>How an inscription works</h4>
          <ol>
            <li><b>Content</b> is cut into memo transactions signed by a fresh key, and that key's address becomes the inscription's permanent home.</li>
            <li><b>Genesis</b>: one transaction from your wallet records the content's SHA-256, type and size on the {BRAND.name} index. Its place on-chain (slot, then index in the block) fixes the number. Every coin launched with a logo gets one automatically.</li>
            <li><b>Falcon-512</b> (optional): your vault's post-quantum key signs <code>"AFTERQ/INSCRIBE/v1/" ‖ home ‖ sha256 ‖ creator</code>. A Falcon-signed inscription is <i>PQ-locked</i>: it only changes hands with a Falcon signature from the owner's vault as well.</li>
            <li><b>Bitcoin</b>: anyone can anchor the list so far. Its SHA-256 goes to OpenTimestamps calendars that commit it into a Bitcoin block; the finished proof is then stored on Solana and checked here against the block header.</li>
            <li><b>Verified here</b>: every tile rebuilds its content from the chain, hashes it again, replays every transfer and re-checks Falcon in your browser. A hash that doesn't match is shown as <i>cursed</i>.</li>
          </ol>
        </div>
      </div>
      <div className="inbar"><div className="inseg">{[['all', 'All'], ['pq', 'PQ-locked'], ['birth', 'Coin births'], ['sale', 'For sale'], ['mine', 'Owned by me']].map(([k, t]) => <button key={k} className={fil === k ? 'on' : ''} onClick={() => setFil(k)}>{t}</button>)}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><select className="inp insel"><option value="">All collections</option></select><span className="dxmuted">{shown.length} shown</span></div></div>
      <div className="ingal">{shown.map((x) => (
        <button key={x.home} className="intile">
          <span className="innum">#{x.n}</span>
          {x.text ? <div className="inart txt">{x.text}</div> : <div className="inart" style={{ backgroundImage: x.art }}></div>}
          <div className="inmeta"><div className="r"><b title="owner">{x.mine ? 'you' : shortA(x.owner)}</b>{x.pq ? <span className="inbadge pq"><svg><use href="#i-shield" /></svg>PQ-locked</span> : <span className="inbadge">Ed25519 only</span>}</div>
            <div className="r">{x.birth ? <span className="inchip">Coin birth · ${x.birth}</span> : x.sale ? <span className="inchip">{x.sale} SOL</span> : <span className="inchip">{x.text ? 'Text' : 'Image'}</span>}<span>{x.size}</span></div></div>
        </button>
      ))}</div>
    </section>
  );
}
