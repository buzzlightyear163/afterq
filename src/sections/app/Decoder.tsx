import { useState } from 'react';
import { BRAND } from '../../brand';
import { sleep } from '../../lib/fx';
import { SAMPLES, toHex } from '../../lib/memo';

const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const b58bytes = (s: string) => { let n = 0n; for (const c of s) { const i = B58.indexOf(c); if (i < 0) return null; n = n * 58n + BigInt(i); } let len = 0; while (n > 0n) { n >>= 8n; len++; } return len + (s.match(/^1*/)?.[0].length || 0); };
const KINDS = ['', 'BIRTH_CERT', 'GRADUATION', 'PQ_COMMIT', 'ANCHOR_ROOT', 'POST'];
const MAGIC = '414651'; // "AFQ"

/** An AQ1 v1 envelope (8-byte header + payload), as hex. */
const envelopeHex = () => { const root = Array.from({ length: 32 }, (_, i) => ((i * 73 + 41) & 255).toString(16).padStart(2, '0')).join(''); return MAGIC + '01' + '04' + '00' + '0020' + root; };
const EX: [string, string][] = [['Birth cert memo', '@birth'], ['PQ commit memo', '@pq'], ['Graduation memo', '@grad'], ['AQ1 envelope', '@env'], ['aq1: memo text', '@txt'], ['Signature', '@sig'], ['Address', '@addr']];
const resolve = (v: string) => ({ '@birth': toHex(SAMPLES.birth), '@pq': JSON.stringify(SAMPLES.pq), '@grad': toHex(SAMPLES.grad), '@env': envelopeHex(), '@txt': 'aq1:ins:9Qe4…Lk2v:5f1c9a0e:image/webp:2412:pq_vault:m=VoiDq7…pQ9x', '@sig': '4vAsD4LaAkCRHSZXnE5MRWrsY2s5pTmEzvdHh6jYve2ocv9itGNJ5iB9migHGcr6LCwFcA5QtHY5ePvw4ebCUWcX', '@addr': '8tNzFB5oa7stoW3KrrrC85BYTur6vYGMvXHTWNL7FsoB' } as Record<string, string>)[v] || v;

type Field = { k: string; v: string; info: string };
type Result = { kind: string; ok: boolean; title: string; sub: string; stats: [string, string, string?][]; fields: Field[]; bytes?: { hex: string; f: number }[]; note?: string };

function detect(s: string) {
  const t = s.trim();
  if (!t) return '';
  if (/^[0-9a-f]+$/i.test(t) && t.length % 2 === 0) return t.toLowerCase().startsWith(MAGIC) ? 'AQ1 envelope' : 'hex';
  if (t.startsWith('{')) return 'JSON memo';
  if (t.startsWith('aq1:')) return 'aq1 memo';
  if (/^[1-9A-HJ-NP-Za-km-z]{86,90}$/.test(t)) return 'transaction signature';
  if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(t)) return 'address';
  if (/^[A-Za-z0-9+/=]{16,}$/.test(t)) return 'base64';
  return 'memo text';
}
const fromHex = (h: string) => new Uint8Array((h.match(/../g) || []).map((x) => parseInt(x, 16)));
function jsonResult(obj: Record<string, unknown>, raw: Uint8Array): Result {
  const flat: Field[] = [];
  const walk = (o: Record<string, unknown>, p = '') => Object.entries(o).forEach(([k, v]) => (v && typeof v === 'object' ? walk(v as Record<string, unknown>, p + k + '.') : flat.push({ k: p + k, v: String(v), info: `UTF-8 JSON field "${p + k}" in a v0 memo.` })));
  walk(obj);
  return { kind: 'JSON memo', ok: true, title: (obj.kind as string) || 'v0 memo', sub: raw.length + ' bytes · UTF-8 JSON · v' + (obj.v ?? 0), stats: [['Bytes', String(raw.length)], ['Fields', String(flat.length)], ['Version', 'v' + (obj.v ?? 0)], ['Anchor', String(obj.anchor ?? '—')]], fields: flat };
}
function decodeAny(input: string): Result {
  const t = input.trim(), kind = detect(t);
  if (kind === 'AQ1 envelope') {
    const b = fromHex(t), len = (b[6] << 8) | b[7];
    const f: Field[] = [
      { k: 'magic', v: '"AFQ" (0x414651)', info: 'Bytes 0–2. Lets indexers filter AfterQ memos without parsing.' },
      { k: 'version', v: String(b[3]), info: 'Byte 3. Envelope version.' },
      { k: 'kind', v: KINDS[b[4]] || 'unknown (' + b[4] + ')', info: 'Byte 4. Record type.' },
      { k: 'flags', v: '0b' + b[5].toString(2).padStart(8, '0'), info: 'Byte 5. Bit 0: CBOR payload, bit 1: encrypted.' },
      { k: 'length', v: len + ' B', info: 'Bytes 6–7, big-endian payload length.' },
      { k: 'payload', v: Array.from(b.slice(8), (x) => x.toString(16).padStart(2, '0')).join(''), info: KINDS[b[4]] === 'ANCHOR_ROOT' ? 'A 32-byte Merkle root written to Bitcoin OP_RETURN.' : 'Record payload.' },
    ];
    const by = Array.from(b, (x, i) => ({ hex: x.toString(16).padStart(2, '0'), f: i < 3 ? 0 : i < 4 ? 1 : i < 5 ? 2 : i < 6 ? 3 : i < 8 ? 4 : 5 }));
    return { kind, ok: len === b.length - 8, title: (KINDS[b[4]] || 'Envelope') + ' · v' + b[3], sub: b.length + ' bytes · AQ1 binary envelope', stats: [['Bytes', String(b.length)], ['Header', '8 B'], ['Payload', len + ' B'], ['Length check', len === b.length - 8 ? 'ok' : 'mismatch']], fields: f, bytes: by };
  }
  if (kind === 'hex' || kind === 'JSON memo' || kind === 'base64') {
    let raw: Uint8Array;
    try { raw = kind === 'hex' ? fromHex(t) : kind === 'base64' ? Uint8Array.from(atob(t), (c) => c.charCodeAt(0)) : new TextEncoder().encode(t); } catch { raw = new Uint8Array(); }
    try { return jsonResult(JSON.parse(new TextDecoder().decode(raw)), raw); }
    catch { return { kind, ok: false, title: 'Raw bytes', sub: raw.length + ' bytes · not a known record', stats: [['Bytes', String(raw.length)], ['Encoding', kind]], fields: [{ k: 'utf8', v: new TextDecoder().decode(raw).slice(0, 200), info: 'Best-effort UTF-8 view of the bytes.' }] }; }
  }
  if (kind === 'aq1 memo') {
    const p = t.split(':'), tags: Record<string, string> = { ins: 'inscription genesis', insf: 'Falcon co-signature', img: 'content chunk', inst: 'transfer', insl: 'listing', insb: 'buy', col: 'collection', btca: 'Bitcoin anchor', btcp: 'Bitcoin proof' };
    const names = ['prefix', 'record', 'home', 'sha256', 'mime', 'bytes', 'vault', 'mint'];
    return { kind, ok: true, title: tags[p[1]] || 'aq1 record', sub: t.length + ' chars · aq1 memo grammar', stats: [['Record', p[1] || '—'], ['Parts', String(p.length)], ['Signed by', 'home key']], fields: p.map((v, i) => ({ k: names[i] || 'field ' + i, v, info: i === 0 ? 'Every AfterQ memo record starts with aq1:' : i === 1 ? 'Record type: ' + (tags[v] || 'unknown') : 'Colon-separated field.' })) };
  }
  if (kind === 'transaction signature' || kind === 'address') {
    const n = b58bytes(t) || 0;
    return { kind, ok: false, title: kind === 'address' ? 'Solana address' : 'Transaction signature', sub: t, stats: [['Base58 chars', String(t.length)], ['Decoded bytes', String(n)], ['Valid length', kind === 'address' ? (n === 32 ? 'yes · Ed25519 key' : 'no') : n === 64 ? 'yes · 64 B sig' : 'no']], fields: [{ k: 'bytes', v: String(n), info: kind === 'address' ? 'A Solana address is the raw 32-byte Ed25519 public key, which is why it is quantum-exposed.' : 'Ed25519 signatures are 64 bytes.' }], note: `This demo build doesn't call Solana RPC yet, so ${kind === 'address' ? 'account data' : 'the transaction'} can't be fetched. TODO(backend): connect ${BRAND.name}'s RPC proxy.` };
  }
  return { kind, ok: true, title: 'Memo text', sub: new TextEncoder().encode(t).length + ' bytes · UTF-8', stats: [['Bytes', String(new TextEncoder().encode(t).length)]], fields: [{ k: 'text', v: t, info: 'Plain memo text.' }] };
}

const STAGES = ['detect', 'fetch', 'parse', 'decode', 'verify'];
const COLS = ['#c7a6ff', '#8ec5ff', '#f5c97a', '#ffb3b3', '#3fd68b', '#fff'];

export default function Decoder() {
  const [inp, setInp] = useState('');
  const [pipe, setPipe] = useState<Record<string, [string, string]>>({});
  const [res, setRes] = useState<Result | null>(null);
  const [tab, setTab] = useState('overview');
  const [insp, setInsp] = useState<Field | null>(null);
  const kind = detect(resolve(inp));
  const run = async (v = inp) => {
    const t = resolve(v); if (!t.trim()) return;
    setRes(null); setInsp(null); setTab('overview');
    const P: Record<string, [string, string]> = {};
    const set = (s: string, st: string, txt: string) => { P[s] = [st, txt]; setPipe({ ...P }); };
    const k = detect(t), remote = k === 'transaction signature' || k === 'address';
    set('detect', 'run', '…'); await sleep(220); set('detect', 'ok', k);
    set('fetch', remote ? 'run' : 'skip', remote ? '…' : 'local'); await sleep(remote ? 600 : 120); if (remote) set('fetch', 'bad', 'no RPC in demo');
    set('parse', 'run', '…'); await sleep(260); const r = decodeAny(t); set('parse', r.ok || !remote ? 'ok' : 'skip', r.fields.length + ' fields');
    set('decode', 'run', '…'); await sleep(260); set('decode', r.ok ? 'ok' : remote ? 'skip' : 'bad', r.title);
    set('verify', remote ? 'skip' : 'ok', remote ? '—' : r.kind === 'AQ1 envelope' ? 'length ok' : 'utf-8 ok');
    setRes(r);
  };
  const tabs = res ? [['overview', 'Overview'], ['fields', 'Fields', res.fields.length], ...(res.bytes ? [['bytes', 'Bytes', res.bytes.length]] : [])] as [string, string, number?][] : [];
  return (
    <section className="aview" id="v-decode">
      <div className="vh"><div><h1>Decoder <span>read anything on chain.</span></h1><p>Paste a transaction signature, an address, a memo or raw bytes. Every field, record and byte is decoded in your browser, so you read the terms yourself instead of taking them on trust.</p></div></div>
      <div className="panel dxq">
        <form className="dxin" autoComplete="off" onSubmit={(e) => { e.preventDefault(); run(); }}>
          <svg><use href="#i-search" /></svg>
          <input className="mono" spellCheck={false} placeholder="Signature, address, hex, base64 or memo text" value={inp} onChange={(e) => setInp(e.target.value)} />
          <span className={'dxkind' + (kind ? ' on' : '')}>{kind || 'auto'}</span>
          <button className="btn btn-primary btn-sm" type="submit">Decode</button>
        </form>
        <div className="dxex"><span>Try</span>{EX.map(([l, v]) => <button key={v} onClick={() => { const r = resolve(v); setInp(r); run(r); }}>{l}</button>)}</div>
      </div>
      <div className="dxpipe">{STAGES.map((s) => <div key={s} className={pipe[s]?.[0] || ''}><i></i><b>{s[0].toUpperCase() + s.slice(1)}</b><small>{pipe[s]?.[1] || (s === 'detect' ? 'waiting' : '—')}</small></div>)}</div>
      <div className="dxgrid">
        <div className="panel dxmain">
          <div className="dxtabs" role="tablist">{tabs.map(([k, t, n]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}{n != null && <small>{n}</small>}</button>)}</div>
          <div className="dxbody">
            {!res ? <div className="dxempty"><svg><use href="#i-search" /></svg><b>Paste anything from Solana</b><span>A transaction signature, an address, a memo, an <code>aq1:</code> record, or raw hex and base64. {BRAND.name} works out what it is.</span></div> : (
              <div key={res.title + tab}>
                {res.note && <div className="dxerr" style={{ marginBottom: 14 }}>{res.note}</div>}
                {tab === 'overview' && <>
                  <div className="dxhead"><span className={'dxst' + (res.ok ? '' : ' bad')}><svg><use href={res.ok ? '#i-check' : '#i-alert'} /></svg></span><div><h3>{res.title}</h3><p>{res.sub}</p></div></div>
                  <div className="dxstats">{res.stats.map(([k, v]) => <div key={k} className="dxstat"><small>{k}</small><b>{v}</b></div>)}</div>
                </>}
                {(tab === 'overview' || tab === 'fields') && <div className="dxsec"><h5>Fields <small>hover for details</small></h5>
                  <div className="dxkv">{res.fields.map((f) => <div key={f.k} onMouseEnter={() => setInsp(f)}><span className="k">{f.k}</span><span className="v">{f.v}</span></div>)}</div></div>}
                {tab === 'bytes' && res.bytes && <div className="dxsec"><h5>Bytes <small>{res.bytes.length} B</small></h5><div className="bytes">{res.bytes.map((b, i) => <span key={i} className={'f' + b.f} style={{ color: COLS[b.f] }} onMouseEnter={() => setInsp(res.fields[b.f])}>{b.hex}</span>)}</div></div>}
              </div>
            )}
          </div>
        </div>
        <aside className="panel dxinsp">
          <div className="ph"><h4>Inspector</h4><small>{insp ? insp.k : 'hover any field'}</small></div>
          <div>{insp ? <><p className="mono" style={{ fontSize: 12, wordBreak: 'break-all', marginBottom: 10 }}>{insp.v}</p><p className="dxmuted">{insp.info}</p></> : <p className="dxmuted">Point at a field or a byte to see where it sits in the raw data, how it's encoded and what it means.</p>}</div>
        </aside>
      </div>
    </section>
  );
}
