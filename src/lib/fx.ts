export const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const DPR = Math.min(2, (typeof devicePixelRatio !== 'undefined' && devicePixelRatio) || 1);
const G = '01ABCDEF#%&<>/\\=+*';
export const hex = (n: number) => Array.from({ length: n }, () => '0123456789abcdef'[(Math.random() * 16) | 0]).join('');
const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export const b58 = (n: number) => Array.from({ length: n }, () => B58[(Math.random() * 58) | 0]).join('');
export const short = (a: string) => a.slice(0, 4) + '…' + a.slice(-4);
export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, RM ? 30 : ms));
export const glyph = () => G[(Math.random() * G.length) | 0];

/** Scramble-in text effect: characters resolve left to right. */
export function decode(el: HTMLElement | null, text: string, dur = 700) {
  if (!el) return;
  if (RM) { el.textContent = text; return; }
  const s = performance.now();
  const f = (t: number) => {
    const p = Math.min(1, (t - s) / dur);
    el.textContent = [...text].map((c, i) => (c === ' ' || c === '\n' || i / text.length < p ? c : glyph())).join('');
    if (p < 1) requestAnimationFrame(f);
  };
  f(s);
}

export function sizeCanvas(c: HTMLCanvasElement | null) {
  if (!c) return null;
  const w = c.clientWidth, h = c.clientHeight;
  if (!w) return null;
  c.width = w * DPR; c.height = h * DPR;
  const x = c.getContext('2d');
  if (!x) return null;
  x.setTransform(DPR, 0, 0, DPR, 0, 0);
  return { x, w, h };
}

export function areaChart(c: HTMLCanvasElement | null, data: number[], opt: { lw?: number; pad?: number; grid?: boolean } = {}) {
  const s = sizeCanvas(c); if (!s) return;
  const { x, w, h } = s;
  const mn = Math.min(...data), mx = Math.max(...data), pad = opt.pad ?? 4;
  const pt = (d: number, i: number): [number, number] => [(i / (data.length - 1)) * w, pad + (1 - (d - mn) / (mx - mn || 1)) * (h - pad * 2)];
  if (opt.grid) { x.strokeStyle = 'rgba(255,255,255,.04)'; x.lineWidth = 1; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(0, (h * i) / 4); x.lineTo(w, (h * i) / 4); x.stroke(); } }
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(63,214,139,.22)'); g.addColorStop(1, 'rgba(63,214,139,0)');
  x.beginPath(); data.forEach((d, i) => { const [a, b] = pt(d, i); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.lineTo(w, h); x.lineTo(0, h); x.fillStyle = g; x.fill();
  x.beginPath(); data.forEach((d, i) => { const [a, b] = pt(d, i); i ? x.lineTo(a, b) : x.moveTo(a, b); });
  x.strokeStyle = '#3fd68b'; x.lineWidth = opt.lw ?? 1.6; x.lineJoin = 'round'; x.stroke();
  const [lx, ly] = pt(data[data.length - 1], data.length - 1);
  x.fillStyle = 'rgba(63,214,139,.25)'; x.beginPath(); x.arc(lx - 3, ly, 6, 0, 7); x.fill();
  x.fillStyle = '#3fd68b'; x.beginPath(); x.arc(lx - 3, ly, 2.6, 0, 7); x.fill();
}

export type Candle = { o: number; h: number; l: number; c: number };
export function candles(c: HTMLCanvasElement | null, data: Candle[], opt: { axis?: boolean } = {}) {
  const s = sizeCanvas(c); if (!s) return;
  const { x, w, h } = s;
  const right = opt.axis ? 56 : 0, cw = (w - right) / data.length;
  const mn = Math.min(...data.map((d) => d.l)), mx = Math.max(...data.map((d) => d.h));
  const y = (v: number) => 8 + (1 - (v - mn) / (mx - mn || 1)) * (h - 16);
  if (opt.axis) {
    x.font = '10.5px JetBrains Mono'; x.fillStyle = 'rgba(255,255,255,.35)'; x.textAlign = 'left';
    for (let i = 0; i < 5; i++) { const v = mn + ((mx - mn) * i) / 4, yy = y(v); x.strokeStyle = 'rgba(255,255,255,.04)'; x.beginPath(); x.moveTo(0, yy); x.lineTo(w - right, yy); x.stroke(); x.fillText(v.toFixed(7), w - right + 6, yy + 3); }
  }
  data.forEach((d, i) => {
    const up = d.c >= d.o, col = up ? '#3fd68b' : '#f2626f', cx = i * cw + cw / 2;
    x.strokeStyle = col; x.lineWidth = 1; x.beginPath(); x.moveTo(cx, y(d.h)); x.lineTo(cx, y(d.l)); x.stroke();
    x.fillStyle = col; const top = y(Math.max(d.o, d.c)), bh = Math.max(1, Math.abs(y(d.o) - y(d.c)));
    x.fillRect(cx - cw * 0.32, top, cw * 0.64, bh);
  });
  if (opt.axis) {
    const last = data[data.length - 1].c, yy = y(last);
    x.setLineDash([3, 3]); x.strokeStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.moveTo(0, yy); x.lineTo(w - right, yy); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#fff'; x.fillRect(w - right + 2, yy - 9, right - 4, 18); x.fillStyle = '#000'; x.fillText(last.toFixed(7), w - right + 6, yy + 3.5);
  }
}
export function genCandles(n: number, start: number, vol: number): Candle[] {
  let p = start;
  return Array.from({ length: n }, () => {
    const o = p, c = Math.max(start * 0.2, o * (1 + (Math.random() - 0.45) * vol));
    const h = Math.max(o, c) * (1 + Math.random() * vol * 0.5), l = Math.min(o, c) * (1 - Math.random() * vol * 0.5);
    p = c; return { o, h, l, c };
  });
}
export function stepCandles(arr: Candle[], vol: number) {
  const last = arr[arr.length - 1]; const o = last.c, c = o * (1 + (Math.random() - 0.45) * vol);
  arr.push({ o, c, h: Math.max(o, c) * (1 + Math.random() * vol * 0.4), l: Math.min(o, c) * (1 - Math.random() * vol * 0.4) });
  arr.shift();
}
