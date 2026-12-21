/* Docs figure engines. Each one starts when its figure scrolls into view and returns a stop function. */
import { BRAND } from '../../brand';
import { RM, b58, decode, hex, short, sizeCanvas, sleep } from '../../lib/fx';
import { QD, qdFront } from '../../lib/qday';

type Stop = () => void;
type Fig = (el: HTMLElement, doc: HTMLElement) => Stop;
const $ = <T extends Element = HTMLElement>(r: ParentNode, s: string) => r.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(r: ParentNode, s: string) => [...r.querySelectorAll(s)] as T[];

/** Run an async loop until stopped. */
function loop(fn: (alive: () => boolean) => Promise<void>): Stop {
  let on = true;
  fn(() => on);
  return () => { on = false; };
}

const setRange = (inp: HTMLInputElement, out: HTMLElement, fmt: (v: string) => string) => {
  const p = ((+inp.value - +inp.min) / (+inp.max - +inp.min)) * 100;
  inp.style.setProperty('--p', p + '%');
  out.textContent = fmt(inp.value);
};

export const FIG: Record<string, Fig> = {
  arch: (_el, doc) => {
    const mk = (g: Element, x0: number, col: string) => {
      let h = ''; for (let i = 0; i < 6; i++) h += '<rect x="' + (x0 + i * 48) + '" y="350" width="40" height="16" rx="4" fill="' + col + '" opacity=".15"/>';
      g.innerHTML = h;
    };
    mk($(doc, '#zcBlocks'), 42, '#f4b728'); mk($(doc, '#btcBlocks'), 422, '#f7931a');
    let zi = 0, bi = 0;
    const a = setInterval(() => { $$(doc, '#zcBlocks rect').forEach((x, i) => x.setAttribute('opacity', i === zi ? '.9' : i < zi ? '.45' : '.15')); zi = (zi + 1) % 7; }, 700);
    const b = setInterval(() => { $$(doc, '#btcBlocks rect').forEach((x, i) => x.setAttribute('opacity', i === bi ? '.9' : i < bi ? '.45' : '.15')); bi = (bi + 1) % 7; }, 1400);
    return () => { clearInterval(a); clearInterval(b); };
  },

  calc: (_el, doc) => {
    const r = $<HTMLInputElement>(doc, '#cRaised'), b = $<HTMLInputElement>(doc, '#cBuy');
    const x0 = 30, y0 = 1.073e9, feeBps = 100;
    const draw = () => {
      setRange(r, $(doc, '#cRaisedO'), (v) => v + ' SOL'); setRange(b, $(doc, '#cBuyO'), (v) => (+v).toFixed(1) + ' SOL');
      const raised = +r.value, buy = +b.value;
      const xs = x0 + raised, ys = (x0 * y0) / xs, fee = (buy * feeBps) / 10000, net = buy - fee;
      const xe = xs + net, ye = (x0 * y0) / xe, out = ys - ye;
      const p0 = xs / ys, p1 = xe / ye, avg = net / out;
      $(doc, '#cOut').textContent = Math.round(out).toLocaleString('en-US');
      $(doc, '#cAvg').textContent = avg.toExponential(3);
      $(doc, '#cAfter').textContent = p1.toExponential(3);
      $(doc, '#cImpact').textContent = '+' + ((p1 / p0 - 1) * 100).toFixed(2) + '%';
      $(doc, '#cFee').textContent = fee.toFixed(3) + ' SOL';
      const s = sizeCanvas($<HTMLCanvasElement>(doc, '#cCanvas')); if (!s) return;
      const { x, w, h } = s;
      const MAX = 120, price = (q: number) => { const X = x0 + q; return (X * X) / (x0 * y0); }, pM = price(MAX), pad = 8;
      const px = (q: number) => pad + (q / MAX) * (w - pad * 2), py = (p: number) => h - pad - (p / pM) * (h - pad * 2);
      x.strokeStyle = 'rgba(255,255,255,.04)'; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(0, (h * i) / 4); x.lineTo(w, (h * i) / 4); x.stroke(); }
      x.beginPath(); for (let q = 0; q <= MAX; q++) q ? x.lineTo(px(q), py(price(q))) : x.moveTo(px(q), py(price(q)));
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.5; x.stroke();
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(63,214,139,.35)'); g.addColorStop(1, 'rgba(63,214,139,.02)');
      x.beginPath(); x.moveTo(px(raised), h - pad); for (let q = raised; q <= raised + net; q += 0.1) x.lineTo(px(q), py(price(q))); x.lineTo(px(raised + net), h - pad); x.fillStyle = g; x.fill();
      ([[raised, '#fff'], [raised + net, '#3fd68b']] as [number, string][]).forEach(([q, col]) => { x.fillStyle = col; x.beginPath(); x.arc(px(q), py(price(q)), 4, 0, 7); x.fill(); });
      x.font = '10.5px JetBrains Mono'; x.fillStyle = 'rgba(255,255,255,.4)'; x.fillText('SOL raised →', w - 92, h - 14);
    };
    r.oninput = draw; b.oninput = draw; draw(); addEventListener('resize', draw);
    return () => { r.oninput = null; b.oninput = null; removeEventListener('resize', draw); };
  },

  sealed: (_el, doc) => loop(async (alive) => {
    const chips = $(doc, '#sChips'), bars = $(doc, '#sBars'), lbl = $(doc, '#sRound'), clr = $(doc, '#sClear');
    while (alive()) {
      chips.innerHTML = ''; bars.innerHTML = ''; clr.textContent = 'waiting';
      const bids = Array.from({ length: 7 }, () => +(Math.random() * 3.5 + 0.4).toFixed(2)), skip = 4; // one bidder never reveals
      for (let i = 0; i < bids.length; i++) {
        const d = document.createElement('div'); d.className = 'chipbid'; d.innerHTML = '<span>0x' + hex(16) + '</span><span>' + short(b58(44)) + '</span>';
        chips.appendChild(d); lbl.textContent = 'window open · ' + (bids.length - i) + 's'; await sleep(650);
      }
      lbl.textContent = 'window closed · revealing';
      [...chips.children].forEach((d, i) => { if (i !== skip) setTimeout(() => { d.classList.add('open'); decode(d.firstElementChild as HTMLElement, bids[i].toFixed(2) + ' SOL', 450); }, i * 110); });
      await sleep(1300);
      if (!alive()) return;
      (chips.children[skip].firstElementChild as HTMLElement).textContent = 'not revealed · 99% back';
      const shown = bids.filter((_, i) => i !== skip), mx = Math.max(...shown);
      clr.textContent = 'total ' + shown.reduce((a, c) => a + c, 0).toFixed(2) + ' SOL';
      shown.forEach((v) => { const i = document.createElement('i'); bars.appendChild(i); requestAnimationFrame(() => { i.style.height = (v / mx) * 92 + '%'; }); });
      await sleep(1500);
      clr.textContent = shown.length + ' filled · same price'; await sleep(3800);
    }
  }),

  race: (_el, doc) => loop(async (alive) => {
    const A = $$(doc, '#raceA .rstep'), B = $$(doc, '#raceB .rstep');
    while (alive()) {
      [...A, ...B].forEach((s) => (s.className = 'rstep'));
      for (let i = 0; i < 4; i++) { await sleep(900); A[i].classList.add(i === 3 ? 'bad' : 'on'); B[i].classList.add(i === 3 ? 'good' : 'on'); }
      await sleep(3000);
    }
  }),

  txbar: (_el, doc) => {
    const spans = $$(doc, '#txbar span'); let used = 0;
    const ts = spans.map((s, i) => window.setTimeout(() => { s.style.width = (+(s.dataset.w || 0) / 1232) * 100 + '%'; }, i * 180));
    spans.forEach((s) => (used += +(s.dataset.w || 0)));
    ts.push(window.setTimeout(() => { $(doc, '#txUsed').textContent = 'used ≈ ' + used.toLocaleString('en-US') + ' B · ' + (1232 - used) + ' B free'; }, 1300));
    return () => ts.forEach(clearTimeout);
  },

  merkle: (_el, doc) => loop(async (alive) => {
    const T = $(doc, '#mtree'), R = $(doc, '#btcRow'), st = $(doc, '#mStatus');
    while (alive()) {
      const L = [[hex(8)], [hex(6), hex(6)], [hex(4), hex(4), hex(4), hex(4)], Array.from({ length: 8 }, () => hex(4))];
      T.innerHTML = L.map((l, li) => '<div class="lv">' + l.map((n) => '<span class="nd' + (li === 0 ? ' root' : '') + '">' + (li === 0 ? 'root ' : '') + n + '</span>').join('') + '</div>').join('');
      R.innerHTML = Array.from({ length: 7 }, (_, i) => '<i>#' + (927114 + i) + '</i>').join('');
      st.textContent = 'batching leaves…';
      const lv = [...T.querySelectorAll('.lv')].map((l) => [...l.children]);
      await sleep(800);
      for (const n of [lv[3][5], lv[2][2], lv[1][1], lv[0][0]]) { n.classList.add('hit'); st.textContent = 'hashing up the path…'; await sleep(520); }
      st.textContent = 'root written to OP_RETURN'; const bl = [...R.children];
      bl[0].classList.add('on', 'anc'); await sleep(700);
      for (let i = 1; i < 7; i++) { bl[i].classList.add('on'); st.textContent = i + ' / 6 confirmations'; await sleep(480); }
      st.textContent = '✓ Bitcoin-final · verified on Solana by btc_spv'; await sleep(2600);
    }
  }),

  seq: (_el, doc) => loop(async (alive) => {
    const M = $$(doc, '#seqLife .msg2');
    while (alive()) {
      M.forEach((m) => m.classList.remove('on')); await sleep(500);
      for (const m of M) { m.classList.add('on'); await sleep(900); }
      await sleep(2600);
    }
  }),

  bytes: (_el, doc) => {
    const magic = [0x41, 0x46, 0x51]; // "AFQ"
    const F: [string, number[]][] = [['magic "' + BRAND.name.slice(0, 1) + 'FQ"', magic], ['version', [0x01]], ['kind = ANCHOR_ROOT', [0x04]], ['flags', [0x00]], ['length = 32', [0x00, 0x20]], ['merkle root (32 B)', Array.from({ length: 32 }, () => (Math.random() * 256) | 0)]];
    const box = $(doc, '#bytes'), lg = $(doc, '#flegend'); let html = '';
    const COLS = ['#c7a6ff', '#8ec5ff', '#f5c97a', '#ffb3b3', '#3fd68b', '#fff'];
    F.forEach(([, bs], fi) => bs.forEach((b) => (html += '<span class="f' + fi + '" data-f="' + fi + '">' + b.toString(16).padStart(2, '0') + '</span>')));
    box.innerHTML = html;
    lg.innerHTML = F.map(([n, bs], fi) => '<button data-f="' + fi + '"><i style="background:' + COLS[fi] + '"></i>' + n + ' · ' + bs.length + ' B</button>').join('');
    const hi = (f: string | null) => {
      $$(doc, '#bytes span').forEach((s) => s.classList.toggle('dim', f != null && s.dataset.f !== f));
      $$(doc, '#flegend button').forEach((b) => b.classList.toggle('on', b.dataset.f === f));
    };
    const over = (e: Event) => { const t = (e.target as Element).closest<HTMLElement>('[data-f]'); if (t) hi(t.dataset.f || null); };
    const leave = () => hi(null);
    [box, lg].forEach((el) => { el.addEventListener('mouseover', over); el.addEventListener('mouseleave', leave); });
    const ts = $$(doc, '#bytes span').map((s, i) => { s.style.opacity = '0'; return window.setTimeout(() => { s.style.opacity = ''; }, i * 22); });
    return () => { ts.forEach(clearTimeout); [box, lg].forEach((el) => { el.removeEventListener('mouseover', over); el.removeEventListener('mouseleave', leave); }); };
  },

  rho: (_el, doc) => {
    const c = $<HTMLCanvasElement>(doc, '#rhoC');
    const draw = (prog: number) => {
      const s = sizeCanvas(c); if (!s) return;
      const { x, w, h } = s;
      const L = 46, B = 30, T = 14, Rr = 16, bits0 = 40, bits1 = 256;
      const px = (b: number) => L + ((b - bits0) / (bits1 - bits0)) * (w - L - Rr), py = (e: number) => h - B - (e / 130) * (h - B - T);
      x.font = '10.5px JetBrains Mono'; x.fillStyle = 'rgba(255,255,255,.35)';
      for (let e = 0; e <= 128; e += 32) { x.strokeStyle = 'rgba(255,255,255,.05)'; x.beginPath(); x.moveTo(L, py(e)); x.lineTo(w - Rr, py(e)); x.stroke(); x.fillText('2^' + e, 6, py(e) + 3); }
      [64, 128, 192, 256].forEach((b) => x.fillText(b + '-bit', px(b) - 18, h - 10));
      x.fillStyle = 'rgba(63,214,139,.07)'; x.fillRect(L, py(60), w - L - Rr, py(0) - py(60));
      x.fillStyle = 'rgba(63,214,139,.75)'; x.fillText('classical reach ≈ 2^60 ops', L + 8, py(60) + 14);
      const end = bits0 + (bits1 - bits0) * prog;
      x.beginPath(); for (let b = bits0; b <= end; b++) { const e = b / 2; b === bits0 ? x.moveTo(px(b), py(e)) : x.lineTo(px(b), py(e)); }
      x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke();
      const front = qdFront();
      (QD.rows || []).forEach((r) => {
        if (r.bits > end) return;
        const st = r.solved ? (r.bits === front ? 'Frontier' : 'Broken') : 'Open';
        x.fillStyle = st === 'Broken' ? '#fff' : st === 'Frontier' ? '#f5c97a' : '#3fd68b';
        x.beginPath(); x.arc(px(r.bits), py(r.bits / 2), 4.5, 0, 7); x.fill();
      });
      if (prog >= 1) { x.fillStyle = 'rgba(255,255,255,.6)'; x.fillText('Shor: polynomial on a large quantum computer', px(150), py(100)); }
    };
    const full = () => draw(1);
    addEventListener('resize', full);
    if (RM) { draw(1); return () => removeEventListener('resize', full); }
    let raf = 0;
    const t0 = performance.now();
    const f = (t: number) => { const p = Math.min(1, (t - t0) / 1600); draw(1 - Math.pow(1 - p, 3)); if (p < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', full); };
  },

  sizes: (_el, doc) => {
    const S: [string, number, string][] = [['Ed25519 sig', 64, '#9a9aa0'], ['Falcon-512 sig', 666, '#3fd68b'], ['Falcon-512 pk', 897, '#3fd68b'], ['ML-KEM-768 ct', 1088, '#8ec5ff'], ['ML-KEM-768 pk', 1184, '#8ec5ff'], ['ML-DSA-44 sig', 2420, '#f5c97a'], ['SLH-DSA-128s sig', 7856, '#ff8b8b']];
    const MAX = 2600;
    $(doc, '#szrows').innerHTML = S.map(([n, v, c]) => '<div class="szrow"><span>' + n + '</span><span class="trk"><i style="background:' + c + '" data-w="' + Math.min(100, (v / MAX) * 100) + '"></i></span><span class="v">' + v.toLocaleString('en-US') + (v > MAX ? ' →' : '') + '</span></div>').join('');
    const ts: number[] = [];
    const place = () => {
      const trk = $(doc, '#szrows .trk'), wrap = $(doc, '#szwrap');
      const left = trk.getBoundingClientRect().left - wrap.getBoundingClientRect().left;
      $(doc, '#szlimit').style.left = left + (trk.clientWidth * 1232) / MAX + 'px';
    };
    requestAnimationFrame(() => { place(); $$(doc, '#szrows i').forEach((i, k) => ts.push(window.setTimeout(() => { i.style.width = i.dataset.w + '%'; }, k * 120))); });
    addEventListener('resize', place);
    return () => { ts.forEach(clearTimeout); removeEventListener('resize', place); };
  },
};
