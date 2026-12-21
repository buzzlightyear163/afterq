import { RM, glyph } from './fx';

/** Example v0 memos (UTF-8 JSON) used by the home decoder and docs. */
export const SAMPLES: Record<string, object> = {
  birth: { v: 1, kind: 'BIRTH_CERT', mint: 'VoiDq7…pQ9x', supply: '1000000000', curve: 'xyk v30 / y1.073B', sealed_slots: 150, authorities: { mint: 'REVOKED', freeze: 'REVOKED', metadata: 'pq_guard' }, sig: 'ed25519+falcon512', anchor: 'btc:pending' },
  pq: { v: 1, kind: 'PQ_COMMIT', owner: '9mTr…Lx4b', pq_pk_hash: 'sha3-256:9f2c…a71e', scheme: 'falcon-512', slot: 312448850, anchor: 'btc:927114' },
  grad: { v: 1, kind: 'GRADUATION', mint: 'VoiDq7…pQ9x', pool: 'raydium-cpmm:8kVt…Zr2a', sol_raised: '85.00', lp: 'LOCKED burn&earn', fee_nft: 'pq_vault:Qv3…', anchor: 'btc:927120' },
};
export const toHex = (o: object) => Array.from(new TextEncoder().encode(JSON.stringify(o)), (b) => b.toString(16).padStart(2, '0')).join('');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function renderObj(o: Record<string, unknown>, ind = ''): string {
  return Object.entries(o).map(([k, v]) => (v && typeof v === 'object'
    ? `${ind}<span class="k">${k}</span>\n${renderObj(v as Record<string, unknown>, ind + '  ')}`
    : `${ind}<span class="k">${k.padEnd(14 - ind.length)}</span><span class="v">${esc(String(v))}</span>`)).join('\n');
}
/** Decode a hex memo into the output <pre>, with the scramble effect. */
export function runDecode(hexIn: string, out: HTMLElement, st: HTMLElement) {
  const clean = hexIn.replace(/[^0-9a-f]/gi, '');
  if (!clean) { st.textContent = 'empty'; out.innerHTML = ''; return; }
  let obj: Record<string, unknown>;
  try { obj = JSON.parse(new TextDecoder().decode(new Uint8Array((clean.match(/../g) || []).map((h) => parseInt(h, 16))))); }
  catch { st.textContent = 'not an AfterQ memo'; out.innerHTML = '<span class="k">// could not parse as UTF-8 JSON</span>'; return; }
  const html = renderObj(obj), tmp = document.createElement('div'); tmp.innerHTML = html; const plain = tmp.textContent || '';
  const done = () => { out.innerHTML = html; st.textContent = '✓ ' + ((obj.kind as string) || 'decoded'); };
  st.textContent = 'decoding…';
  if (RM) { done(); return; }
  const s = performance.now();
  const f = (t: number) => {
    const p = Math.min(1, (t - s) / 900);
    if (p < 1) { out.textContent = [...plain].map((c, i) => (c === '\n' || c === ' ' || i / plain.length < p ? c : glyph())).join(''); requestAnimationFrame(f); }
    else done();
  };
  f(s);
}
