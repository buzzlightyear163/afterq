/**
 * Demo data for the app (TODO(backend): replace with the indexer / on-chain reads once programs are deployed).
 * Everything is deterministic per session so lists don't jump around between views.
 */
import { b58 } from '../lib/fx';

export type Phase = 'Open' | 'Sealed' | 'Graduating' | 'Graduated';
export type Coin = {
  mint: string; curve: string; creator: string;
  name: string; symbol: string; hue: [string, string];
  phase: Phase; pqSafe: boolean; metadataMode: 0 | 1 | 2;
  /** SOL raised on the curve (or at graduation). */
  raised: number; ageMin: number; holders: number; chg24: number; vol24: number; trades24: number;
  about: string; x?: string; web?: string;
};

export const GRAD_SOL = 85;
export const X0 = 30; // virtual SOL
export const Y0 = 1.073e9; // virtual tokens
export const SOL_USD = 182;

// Seeded PRNG so demo data is stable within a session.
let seed = 20261221;
export const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const addr = () => { let s = ''; const A = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'; for (let i = 0; i < 44; i++) s += A[(rnd() * 58) | 0]; return s; };

const RAW: Omit<Coin, 'mint' | 'curve' | 'creator'>[] = [
  { name: 'Void Protocol', symbol: 'VOID', hue: ['#f4f4f6', '#55555c'], phase: 'Graduated', pqSafe: true, metadataMode: 1, raised: 85, ageMin: 2890, holders: 1284, chg24: 18.4, vol24: 412.6, trades24: 2210, about: 'The first coin launched post-quantum on AFTERQ. Metadata held by a Falcon-512 vault from slot 0.', x: 'voidprotocol', web: 'https://void.example' },
  { name: 'QBIT', symbol: 'QBIT', hue: ['#9be7c4', '#1f6b49'], phase: 'Open', pqSafe: true, metadataMode: 0, raised: 61.2, ageMin: 312, holders: 486, chg24: 6.1, vol24: 96.3, trades24: 640, about: 'One qubit at a time. Immutable metadata, LP locks at graduation.' },
  { name: 'Number Theoretic', symbol: 'NTT', hue: ['#f5c97a', '#8a4f14'], phase: 'Sealed', pqSafe: true, metadataMode: 1, raised: 0, ageMin: 6, holders: 0, chg24: 0, vol24: 0, trades24: 0, about: 'Sealed batch auction: bids stay hidden, then clear at one price.' },
  { name: 'Winternitz', symbol: 'WOTS', hue: ['#c7c7ff', '#3b3b8f'], phase: 'Open', pqSafe: false, metadataMode: 2, raised: 23.7, ageMin: 95, holders: 211, chg24: -2.3, vol24: 31.2, trades24: 288, about: 'Hash-based signatures, one use each. Creator keeps metadata authority.' },
  { name: 'Kyber Cat', symbol: 'KCAT', hue: ['#ffb3b3', '#8f2d3b'], phase: 'Graduating', pqSafe: true, metadataMode: 0, raised: 85, ageMin: 48, holders: 902, chg24: 41.7, vol24: 188.4, trades24: 1544, about: 'Crossed 85 SOL. Graduation crank pending.' },
  { name: 'Sphincs+', symbol: 'SPHX', hue: ['#8ec5ff', '#1e4f8a'], phase: 'Open', pqSafe: true, metadataMode: 1, raised: 12.4, ageMin: 27, holders: 97, chg24: 12.9, vol24: 14.8, trades24: 133, about: 'Big signatures, small cap. PQ-locked birth inscription.' },
  { name: 'Harvest Later', symbol: 'HNDL', hue: ['#d9b3ff', '#5b2e8f'], phase: 'Graduated', pqSafe: false, metadataMode: 0, raised: 85, ageMin: 7210, holders: 2033, chg24: -8.6, vol24: 220.9, trades24: 1830, about: 'Harvest now, decrypt later. A reminder in coin form.' },
  { name: 'Shor Line', symbol: 'SHRL', hue: ['#a5f3fc', '#155e75'], phase: 'Open', pqSafe: true, metadataMode: 0, raised: 4.1, ageMin: 3, holders: 22, chg24: 3.2, vol24: 2.1, trades24: 31, about: 'Fresh off the curve. Ghost entry buyers welcome.' },
];
export const COINS: Coin[] = RAW.map((c) => ({ ...c, mint: addr(), curve: addr(), creator: addr() }));
export const coinBySymbol = (s: string) => COINS.find((c) => c.symbol === s);
export const coinByMint = (m: string) => COINS.find((c) => c.mint === m);

/** Curve state from SOL raised (constant product on virtual reserves). */
export function curveState(raised: number) {
  const x = X0 + raised, y = (X0 * Y0) / x;
  return { x, y, price: x / y, sold: Y0 - y };
}
export const priceOf = (c: Coin) => curveState(c.phase === 'Graduated' ? GRAD_SOL * (1 + c.chg24 / 400) : c.raised).price;
/** Market cap in USD (1B supply). */
export const mcapOf = (c: Coin) => priceOf(c) * 1e9 * SOL_USD;
export const curvePct = (c: Coin) => (c.phase === 'Graduated' ? 100 : Math.min(100, (c.raised / GRAD_SOL) * 100));

export function quoteBuy(raised: number, solIn: number, feeBps = 100) {
  const fee = (solIn * feeBps) / 10000, net = solIn - fee;
  const a = curveState(raised), b = curveState(raised + net);
  const out = a.y - b.y;
  return { out, fee, net, priceBefore: a.price, priceAfter: b.price, impact: (b.price / a.price - 1) * 100, graduates: raised + net >= GRAD_SOL };
}
export function quoteSell(raised: number, tokensIn: number, feeBps = 100) {
  const a = curveState(raised), y1 = a.y + tokensIn, x1 = (X0 * Y0) / y1;
  const gross = a.x - x1, fee = (gross * feeBps) / 10000;
  return { out: gross - fee, fee, priceBefore: a.price, priceAfter: x1 / y1, impact: (x1 / y1 / a.price - 1) * 100 };
}

export const fmtUsd = (v: number) => (v >= 1e6 ? '$' + (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? '$' + (v / 1e3).toFixed(1) + 'K' : '$' + v.toFixed(0));
export const fmtC = (v: number) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(v);
export const fmtSol = (v: number) => (v >= 100 ? v.toFixed(1) : v >= 1 ? v.toFixed(2) : v.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')) ;
export const fmtAge = (m: number) => (m < 1 ? '<1m' : m < 60 ? Math.round(m) + 'm' : m < 1440 ? Math.floor(m / 60) + 'h' : Math.floor(m / 1440) + 'd');
export const grad = (c: Coin) => `linear-gradient(135deg,${c.hue[0]},${c.hue[1]})`;

export type Trade = { id: string; ageS: number; side: 'b' | 's'; sol: number; tokens: number; mc: number; wallet: string; hue: string; isNew?: boolean };
const HUES = ['#949Dd4', '#9be7c4', '#f5c97a', '#ffb3b3', '#c7c7ff', '#8ec5ff', '#d9b3ff'];
export function genTrades(c: Coin, n = 24): Trade[] {
  const out: Trade[] = []; let age = 4;
  for (let i = 0; i < n; i++) {
    const sol = +(Math.pow(rnd(), 2) * 3 + 0.01).toFixed(3), side = rnd() > 0.42 ? 'b' : 's';
    out.push({ id: b58(10), ageS: age, side, sol, tokens: sol / priceOf(c), mc: mcapOf(c) * (1 + (rnd() - 0.5) * 0.05), wallet: addr(), hue: HUES[(rnd() * HUES.length) | 0] });
    age += Math.round(rnd() * 240 + 20);
  }
  return out;
}
export function genHolders(c: Coin) {
  const n = Math.min(12, Math.max(3, Math.round(c.holders / 40)));
  let left = c.phase === 'Graduated' ? 100 : 100 - curvePct(c) * 0.8;
  const rows = [{ label: c.phase === 'Graduated' ? 'Raydium pool' : 'Bonding curve', pct: left * 0.62 }];
  left -= rows[0].pct;
  for (let i = 0; i < n; i++) { const p = left * (0.18 + rnd() * 0.2); left -= p; rows.push({ label: addr(), pct: p }); }
  return rows;
}

export const shortA = (a: string) => a.slice(0, 4) + '…' + a.slice(-4);
