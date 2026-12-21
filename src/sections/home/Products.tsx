import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND } from '../../brand';
import Icon from '../../components/Icon';
import Ladder from '../../components/Ladder';
import { useReveal } from '../../hooks/useReveal';
import { b58, candles, decode, genCandles, hex, sleep, stepCandles } from '../../lib/fx';
import { SAMPLES, runDecode, toHex } from '../../lib/memo';

/** Mouse-follow spotlight on cards (.pcard::before reads --mx/--my). */
function spot(e: React.MouseEvent<HTMLElement>) {
  const c = e.currentTarget, r = c.getBoundingClientRect();
  c.style.setProperty('--mx', e.clientX - r.left + 'px');
  c.style.setProperty('--my', e.clientY - r.top + 'px');
}

/** Async demo loop that stops when the component unmounts. */
function useLoop(fn: (alive: () => boolean) => Promise<void>) {
  useEffect(() => {
    let on = true;
    fn(() => on);
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

function Card({ to, title, icon, text, children, className = '' }: { to: string; title: string; icon: string; text: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <Link className={'pcard rv ' + className} to={to} onMouseMove={spot}>
      <div className="pc-head"><div className="pc-title"><h3>{title}</h3><Icon id={icon} /></div><p>{text}</p></div>
      <div className="pc-demo"><div className="dz">{children}</div></div>
      <svg className="arrow"><use href="#i-arrow" /></svg>
    </Link>
  );
}

const BIDDERS = ['9mTr…Lx4b', 'Fr9a…2LmN', 'Dq4z…vH8s', 'Bn1c…Qe7t', 'Hk2p…8sWq'];

function LaunchDemo() {
  const bids = useRef<HTMLDivElement>(null), bar = useRef<HTMLElement>(null), pctEl = useRef<HTMLSpanElement>(null), round = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let pct = 62.4, cd = 3;
    const fill = () => { if (bids.current) bids.current.innerHTML = BIDDERS.map((n) => `<div class="bidrow"><span>0x${hex(18)}</span><span>${n}</span></div>`).join(''); };
    fill();
    const t0 = setTimeout(() => { if (bar.current) bar.current.style.width = pct + '%'; }, 300);
    const ts: number[] = [];
    const t1 = setInterval(() => {
      cd--;
      if (cd <= 0) {
        bids.current?.querySelectorAll<HTMLElement>('.bidrow').forEach((r, i) => ts.push(window.setTimeout(() => { r.classList.add('open'); decode(r.firstElementChild as HTMLElement, `${(Math.random() * 4 + 0.2).toFixed(2)} SOL @ 0.0000412`, 500); }, i * 160)));
        pct = Math.min(99, pct + Math.random() * 3);
        if (bar.current) bar.current.style.width = pct + '%';
        if (pctEl.current) pctEl.current.textContent = pct.toFixed(1) + '% → CPMM';
        cd = 7; ts.push(window.setTimeout(fill, 4200));
      }
      if (round.current) round.current.textContent = cd > 4 ? 'revealed · 1 price' : `closes in ${cd}s`;
    }, 1000);
    return () => { clearTimeout(t0); clearInterval(t1); ts.forEach(clearTimeout); };
  }, []);
  return (
    <div className="dpanel">
      <div className="dhead"><b>${BRAND.demoCoin}</b><span ref={pctEl}>62.4% → CPMM</span></div>
      <div className="prog"><i ref={bar}></i></div>
      <div className="dhead" style={{ margin: '12px 0 4px' }}><span>Sealed window · hidden bids</span><span ref={round}>closes in 3s</span></div>
      <div ref={bids}></div>
    </div>
  );
}

function TradeDemo() {
  const c = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const d = genCandles(34, 0.00003, 0.06);
    const draw = () => candles(c.current, d);
    draw();
    const t = setInterval(() => { stepCandles(d, 0.06); draw(); }, 1300);
    addEventListener('resize', draw);
    return () => { clearInterval(t); removeEventListener('resize', draw); };
  }, []);
  return (
    <div className="dpanel" style={{ padding: '14px 14px 0' }}>
      <div className="dhead"><b>{BRAND.demoCoin} / SOL</b><span className="up">+18.4%</span></div>
      <canvas className="fill" ref={c} style={{ height: 150 }}></canvas>
    </div>
  );
}

function VaultDemo() {
  const s1 = useRef<HTMLDivElement>(null), s2 = useRef<HTMLDivElement>(null), s3 = useRef<HTMLDivElement>(null);
  useLoop(async (alive) => {
    const s = [s1.current!, s2.current!, s3.current!];
    const set = (e: HTMLElement, t: string, ok = false) => { (e.lastElementChild as HTMLElement).textContent = t; e.classList.toggle('ok', ok); };
    while (alive()) {
      set(s[0], 'waiting'); set(s[1], 'waiting'); set(s[2], 'pending');
      await sleep(1400); set(s[0], '✓ signed', true);
      await sleep(1100); set(s[1], 'passkey…'); await sleep(900); set(s[1], '✓ 666 B', true);
      await sleep(900); set(s[2], '✓ executed', true);
      await sleep(2600);
    }
  });
  return (
    <div className="vault-phone"><div className="phone-in">
      <div className="island"></div>
      <div className="ph-label">Approve transfer</div>
      <div className="ph-bal" style={{ fontSize: 22 }}>250.00<small> SOL</small></div>
      <div className="sigline" ref={s1}><span>Ed25519 · wallet</span><span>waiting</span></div>
      <div className="sigline" ref={s2}><span>Falcon-512 · passkey</span><span>waiting</span></div>
      <div className="sigline" ref={s3}><span>Vault program</span><span>pending</span></div>
    </div></div>
  );
}

function GhostDemo() {
  const memo = useRef<HTMLDivElement>(null), flow = useRef<HTMLDivElement>(null);
  useLoop(async (alive) => {
    const rows = [...(flow.current?.children || [])] as HTMLElement[], m = memo.current!;
    while (alive()) {
      rows.forEach((r) => r.classList.remove('on', 'done')); m.textContent = 'enc ' + hex(60);
      await sleep(900); rows[0].classList.add('on'); await sleep(1200); rows[0].classList.replace('on', 'done');
      rows[1].classList.add('on'); await sleep(1300); rows[1].classList.replace('on', 'done');
      decode(m, 'to: ' + b58(44) + '\namount: 12.50 ZEC → 12.49 zSOL-equiv', 800);
      rows[2].classList.add('on'); await sleep(1100); rows[2].classList.replace('on', 'done');
      await sleep(2600);
    }
  });
  return (
    <div className="dpanel">
      <div className="hexline" ref={memo}>memo · 512 B encrypted</div>
      <div className="flow" ref={flow}>
        <div className="flowrow"><i>1</i><span>Orchard note to bridge</span><small>zcash</small></div>
        <div className="flowrow"><i>2</i><span>Inclusion proof checked</span><small>sp1</small></div>
        <div className="flowrow"><i>3</i><span>Credited to a fresh address</span><small>solana</small></div>
      </div>
    </div>
  );
}

const CHAT: [string, string, string][] = [
  ['Fr9a…2LmN', '#9be7c4', 'window cleared at a single price, zero snipers'],
  ['Dq4z…vH8s', '#f5c97a', '~4 SOL left until it graduates to CPMM'],
  ['9mTr…Lx4b', '#c7c7ff', 'checked the memo, fee NFT sits in the PQ vault'],
  ['Bn1c…Qe7t', '#ffb3b3', 'gm, arrived via Ghost entry, wallet has no history'],
];
function ChatDemo() {
  const box = useRef<HTMLDivElement>(null);
  useLoop(async (alive) => {
    const b = box.current!; let i = 0; b.innerHTML = '';
    while (alive()) {
      const [w, c, t] = CHAT[i % CHAT.length]; i++;
      const d = document.createElement('div'); d.className = 'msg';
      d.innerHTML = `<i class="av" style="background:linear-gradient(135deg,${c},#333)"></i><div class="bub"><b>${w}<small>slot ${(312448900 + i * 7).toLocaleString('en-US')}</small></b><span></span></div>`;
      b.appendChild(d); requestAnimationFrame(() => d.classList.add('in'));
      decode(d.querySelector('.bub span'), t, 600);
      if (b.children.length > 4) b.firstElementChild?.remove();
      await sleep(2200);
    }
  });
  return <div className="dpanel" ref={box}></div>;
}

function AnchorDemo() {
  const tree = useRef<HTMLDivElement>(null), confs = useRef<HTMLDivElement>(null), txt = useRef<HTMLSpanElement>(null);
  useLoop(async (alive) => {
    const T = tree.current!, C = [...confs.current!.children], X = txt.current!;
    while (alive()) {
      const L = [[hex(6)], [hex(6), hex(6)], [hex(4), hex(4), hex(4), hex(4)]];
      T.innerHTML = L.map((l) => `<div class="lv">${l.map((n) => `<span class="nd">${n}</span>`).join('')}</div>`).join('');
      C.forEach((c) => c.classList.remove('on')); X.textContent = '0 / 6 Bitcoin confirmations';
      const nds = [...T.querySelectorAll('.nd')];
      await sleep(700);
      for (const n of [nds[4], nds[2], nds[0]]) { n.classList.add('hit'); await sleep(450); }
      for (let k = 0; k < 6; k++) { await sleep(520); C[k].classList.add('on'); X.textContent = `${k + 1} / 6 Bitcoin confirmations`; }
      X.textContent = '✓ Bitcoin-final'; await sleep(2400);
    }
  });
  return (
    <div className="dpanel">
      <div className="tree" ref={tree}></div>
      <div className="confs" ref={confs}><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div className="dhead" style={{ margin: '10px 0 0', justifyContent: 'center', gap: 8 }}><span ref={txt}>0 / 6 Bitcoin confirmations</span></div>
    </div>
  );
}

/** Generic coin avatar (gradient disc + letter) used instead of real coin logos. */
const av = (a: string, b: string): React.CSSProperties => ({ background: `radial-gradient(circle at 32% 28%, ${a}, ${b})`, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.12)' });

function Decoder() {
  const ta = useRef<HTMLTextAreaElement>(null), out = useRef<HTMLPreElement>(null), st = useRef<HTMLSpanElement>(null);
  const run = () => ta.current && out.current && st.current && runDecode(ta.current.value, out.current, st.current);
  const load = (k: string) => { if (ta.current) ta.current.value = toHex(SAMPLES[k]); run(); };
  useEffect(() => { if (ta.current) ta.current.value = toHex(SAMPLES.birth); }, []);
  return (
    <div className="pcard wide rv" id="decoder" onMouseMove={spot} data-run-decoder="1" ref={(el) => { if (el) (el as HTMLElement & { __run?: () => void }).__run = run; }}>
      <div className="pc-head"><div className="pc-title"><h3>Decoder</h3><Icon id="i-code" /></div>
        <p>Each launch, graduation and key commitment writes its terms into a memo. Paste one here to read it.</p>
        <div style={{ marginTop: 22 }}><Link to="/app/decode" className="btn btn-ghost btn-sm">Open in app <Icon id="i-right" /></Link></div></div>
      <svg className="wide-ico"><use href="#i-code" /></svg>
      <div className="pc-demo"><div className="dz">
        <div className="decwrap">
          <div className="decbox">
            <div className="decacts">
              <button className="btn btn-primary btn-xs" onClick={run}>Decode</button>
              <button className="btn btn-ghost btn-xs" onClick={() => load('birth')}>Birth cert</button>
              <button className="btn btn-ghost btn-xs" onClick={() => load('pq')}>PQ commit</button>
              <button className="btn btn-ghost btn-xs" onClick={() => load('grad')}>Graduation</button>
            </div>
            <textarea ref={ta} spellCheck={false}></textarea>
          </div>
          <div className="decbox"><div className="dhead"><span>Output</span><span ref={st}>idle</span></div><pre ref={out}></pre></div>
        </div>
      </div></div>
    </div>
  );
}

export default function Products() {
  const root = useRef<HTMLElement>(null);
  const nav = useNavigate();
  const [qdIn, setQdIn] = useState(false);
  useReveal(root, (el) => {
    if (el.id === 'qday') setQdIn(true);
    if (el.id === 'decoder') setTimeout(() => (el as HTMLElement & { __run?: () => void }).__run?.(), 400);
  });
  return (
    <section className="products" id="products" ref={root}>
      <div className="pgrid">
        <Card to="/app/launch" title="Launch" icon="i-launch" text="Start on an open curve, a sealed batch auction, or a post-quantum launch your Falcon-512 vault controls from slot 0. Every coin graduates into a Raydium CPMM pool."><LaunchDemo /></Card>
        <Card to="/app/trade" title="Trade" icon="i-trade" text={`Trade every ${BRAND.name} coin on its curve inside the app, with charts and a trade feed pulled straight from the chain.`}><TradeDemo /></Card>
        <Card to="/app/vault" title="Vault" icon="i-vault" text="A smart vault that only moves funds with both an Ed25519 and a Falcon-512 signature. The Falcon key sits behind your passkey."><VaultDemo /></Card>
        <Card to="/app/shield" title="Ghost" icon="i-shield" text="Show up with a clean slate. Funds arrive on a fresh address that no chain can link back to you."><GhostDemo /></Card>
        <Card to="/app/chat" title="Chat" icon="i-chat" text={<>Each coin has its own on-chain board built from memos. DMs are sealed with X-Wing (ML-KEM-768 + X25519), and <code>ins#12</code> embeds an inscription card in any post.</>}><ChatDemo /></Card>
        <Card to="/app/anchor" title="Anchor" icon="i-anchor" text="Stamp any file on Solana in seconds, then let the receipt settle into Bitcoin finality."><AnchorDemo /></Card>
        <Card to="/app/inscribe" title="Inscriptions" icon="i-ins" text="Numbered images and text kept on Solana, co-signed with Falcon-512 and ordered on Bitcoin. Group them into sets and trade them; PQ-locked pieces only move with the owner's vault.">
          <div className="dins">
            <div className="dit"><span>#1</span><i className="h1"></i><b className="pq">PQ-locked</b></div>
            <div className="dit"><span>#2</span><i className="h2"></i><b className="sale">0.25 SOL</b></div>
            <div className="dit"><span>#3</span><i className="h3"></i><b className="btc">₿ anchored</b></div>
            <div className="dit"><span>#4</span><i className="h4"></i><b className="pq">Coin birth</b></div>
          </div>
        </Card>
        <Card to="/app/portfolio" title="Portfolio" icon="i-wallet" className="span2" text="Every coin, sealed bid, inscription and vault balance you own, read directly from the chain. Anything you can claim is a single click.">
          <div className="dpanel dpf">
            <div className="dhead"><b>Holdings</b><span className="up">$1,284</span></div>
            <div className="pfr"><i style={av('#e9e9ee', '#45454c')}></i><span>${BRAND.demoCoin}<small>Open · on curve</small></span><em>412.8M</em></div>
            <div className="pfr"><i style={av('#9be7c4', '#1f6b49')}></i><span>$QBIT<small>Graduated · Raydium pool</small></span><em className="cl">Claim</em></div>
            <div className="pfr"><i style={av('#f5c97a', '#8a4f14')}></i><span>$NTT<small>Sealed bid · filled · pay out</small></span><em className="cl">Claim</em></div>
            <div className="pfr x2"><i style={av('#c7c7ff', '#3b3b8f')}></i><span>$WOTS<small>Inscription #42 · PQ-locked</small></span><em>owned</em></div>
            <div className="pfr x2"><i style={av('#14f195', '#4b1ea0')}></i><span>SOL<small>PQ vault · Ed25519 + Falcon-512</small></span><em>12.40 SOL</em></div>
            <div className="pff x2"><span>2 claimable</span><b>Claim all</b></div>
          </div>
        </Card>

        <div className="pcard wide rv" id="qday" onMouseMove={spot} onClick={() => nav('/app/qday')} style={{ cursor: 'pointer' }} role="link">
          <div className="pc-head"><div className="pc-title"><h3>Q-Day Monitor</h3><Icon id="i-q" /></div>
            <p>Live bounties on elliptic-curve puzzles no one knows the answer to. If a rung beyond the classical frontier falls, every vault flips to post-quantum-only signing.</p></div>
          <svg className="wide-ico"><use href="#i-q" /></svg>
          <div className="pc-demo"><div className="dz"><Ladder play={qdIn} /></div></div>
          <svg className="arrow"><use href="#i-arrow" /></svg>
        </div>

        <Decoder />
      </div>
    </section>
  );
}
