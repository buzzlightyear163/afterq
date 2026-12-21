import { useRef, useState } from 'react';
import { sleep } from '../../lib/fx';
import { EmptyArt } from './Launch';

const TIERS: [string, string][] = [['Solana memo', '~1 s · soft timestamp'], ['Zcash memo', 'shielded anchor'], ['Bitcoin OP_RETURN', 'proof-of-work · quantum-durable'], ['SLH-DSA receipt signature', 'hash-based · FIPS 205']];
const hx = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b instanceof Uint8Array ? b : new Uint8Array(b)), (x) => x.toString(16).padStart(2, '0')).join('');
const size = (n: number) => (n > 1e6 ? (n / 1e6).toFixed(2) + ' MB' : n > 1e3 ? (n / 1e3).toFixed(1) + ' KB' : n + ' B');

/** Anchor: the salted SHA-256 commitment is real (WebCrypto); the anchoring tiers are simulated. TODO(backend): anchor relayer. */
export default function Anchor() {
  const [f, setF] = useState<{ name: string; size: number; salt: string; hash: string } | null>(null);
  const [st, setSt] = useState<string[]>(['Queued', 'Queued', 'Queued', 'Queued']);
  const [run, setRun] = useState(0);
  const inp = useRef<HTMLInputElement>(null);
  const take = async (file?: File) => {
    if (!file) return;
    const id = run + 1; setRun(id);
    const salt = crypto.getRandomValues(new Uint8Array(32));
    const data = new Uint8Array(await file.arrayBuffer()), buf = new Uint8Array(data.length + 32); buf.set(data); buf.set(salt, data.length);
    const hash = hx(await crypto.subtle.digest('SHA-256', buf));
    setF({ name: file.name, size: file.size, salt: hx(salt), hash });
    const S = ['Queued', 'Queued', 'Queued', 'Queued']; setSt([...S]);
    const set = (i: number, v: string) => { S[i] = v; setSt([...S]); };
    await sleep(700); set(0, 'Confirmed');
    await sleep(1200); set(1, 'Anchored');
    for (let k = 1; k <= 6; k++) { await sleep(600); set(2, k + ' / 6'); }
    set(2, 'Bitcoin-final'); await sleep(500); set(3, 'Signed');
  };
  const done = (s: string) => /Confirmed|Anchored|final|Signed/.test(s);
  return (
    <section className="aview" id="v-anchor">
      <div className="vh"><div><h1>Anchor <span>any file.</span></h1><p>The file stays in your browser. Only its salted SHA-256 hash gets batched into a Merkle tree and anchored on Solana, Zcash and Bitcoin.</p></div></div>
      <div className="g2">
        <div className="panel">
          <label className="drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); take(e.dataTransfer.files[0]); }}><input type="file" ref={inp} hidden onChange={(e) => take(e.target.files?.[0])} /><div><EmptyArt sm /><b>{f ? 'Drop another file' : 'Drop a file or click to choose'}</b><small>It's hashed locally with SHA-256</small></div></label>
          {f && <div className="kv"><span>File</span><span>{f.name}</span><span>Size</span><span>{size(f.size)}</span><span>Salt</span><span>{f.salt.slice(0, 16)}…</span></div>}
          <div className="fld" style={{ marginTop: 14 }}><label>Commitment</label><div className="hexline">{f ? 'sha256:' + f.hash : '—'}</div></div>
        </div>
        <div className="panel">
          <div className="ph"><h4>Receipt</h4><small>{!f ? 'No file yet' : st[3] === 'Signed' ? 'Complete · demo anchors' : 'Anchoring…'}</small></div>
          <div>{TIERS.map(([b, s], i) => <div key={i} className="tier"><span className="n">{i + 1}</span><div>{b}<small>{s}</small></div><span className={'tagpill' + (done(st[i]) ? ' ok' : '')}>{st[i]}</span></div>)}</div>
        </div>
      </div>
    </section>
  );
}
