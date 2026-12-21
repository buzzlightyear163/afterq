/**
 * Q-Day canary: the 2015 Bitcoin puzzle transaction funded addresses whose keys sit in 1..2^n.
 * Every fifth one (from #65) has its public key on-chain, so solving it is exactly the
 * elliptic-curve discrete log a quantum computer would break. Unsolved = still funded.
 * Read live from public Bitcoin APIs, with a bundled fixture (public/api/qday.json) as fallback.
 */
export type Rung = { bits: number; addr: string; sats: number; solved: boolean };
export const QD_TX = '08389f34c98c606322740c0be6a7125d9860bb8d5cb182c02f98461e5fa6cd15';
export const QD_BITS = [120, 125, 130, 135, 140, 145, 150, 155, 160];
export const QD_TRIP = 150;

type State = { rows: Rung[] | null; at: number; err: string | null; live: boolean };
export const QD: State = { rows: null, at: 0, err: null, live: false };
let busy: Promise<Rung[] | null> | null = null;
const subs = new Set<() => void>();
export const qdSubscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const emit = () => subs.forEach((f) => f());

const KEY = 'afterq.qday';
async function getJson(path: string) {
  for (const api of ['https://blockstream.info/api', 'https://mempool.space/api']) {
    try { const r = await fetch(api + path); if (r.ok) return await r.json(); } catch { /* next */ }
  }
  throw new Error('Bitcoin unreachable');
}

export async function qdLoad(force = false): Promise<Rung[] | null> {
  if (busy) return busy;
  if (!force && QD.rows && Date.now() - QD.at < 300000) return QD.rows;
  busy = (async () => {
    try {
      if (!force && !QD.rows) {
        try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (c && Date.now() - c.at < 600000) { QD.rows = c.rows; QD.at = c.at; QD.live = true; return QD.rows; } } catch { /* ignore */ }
      }
      const tx = await getJson('/tx/' + QD_TX);
      const addrs: string[] = QD_BITS.map((b) => tx.vout[b - 1].scriptpubkey_address);
      const rows: Rung[] = [];
      for (const [i, bits] of QD_BITS.entries()) {
        const a = await getJson('/address/' + addrs[i]);
        const sats = a.chain_stats.funded_txo_sum - a.chain_stats.spent_txo_sum + a.mempool_stats.funded_txo_sum - a.mempool_stats.spent_txo_sum;
        rows.push({ bits, addr: addrs[i], sats, solved: sats === 0 });
      }
      QD.rows = rows; QD.at = Date.now(); QD.err = null; QD.live = true;
      try { localStorage.setItem(KEY, JSON.stringify({ at: QD.at, rows })); } catch { /* ignore */ }
    } catch (e) {
      // Fallback: bundled snapshot so the UI always has something real-looking to show.
      try {
        const f = await (await fetch('/api/qday.json')).json();
        QD.rows = f.rows; QD.at = f.at; QD.live = false; QD.err = null;
      } catch { QD.err = (e as Error).message; }
    }
    return QD.rows;
  })().finally(() => { busy = null; emit(); });
  return busy;
}

export const qdFront = () => Math.max(0, ...(QD.rows || []).filter((r) => r.solved).map((r) => r.bits));
export const rungPct = (r: Rung, front: number) => (r.solved ? 100 : Math.max(0.4, 100 / Math.pow(2, (r.bits - front) / 2)));
