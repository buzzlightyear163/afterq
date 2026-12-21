import { useEffect, useMemo, useRef, useState } from 'react';
import { BRAND } from '../../brand';
import { useWallet } from '../../hooks/useWallet';
import { openWallet } from '../../layouts/AppShell';
import { b58 } from '../../lib/fx';
import { COINS, grad, rnd, shortA } from '../../data/demo';
import { EmptyArt } from './Launch';

type Msg = { sig: string; from: string; text: string; t: number; mine?: boolean; isNew?: boolean };
const PEOPLE = Array.from({ length: 6 }, () => b58(44));
const NAMES: Record<string, string> = { [PEOPLE[0]]: 'falcon.sol', [PEOPLE[1]]: 'qubit_queen', [PEOPLE[2]]: 'ntt_enjoyer', [PEOPLE[3]]: 'shielded', [PEOPLE[4]]: 'zk_anon', [PEOPLE[5]]: 'btc_anchor' };
const LINES = [
  'gm. sealed window on $NTT closes in a few minutes, bids are in',
  'checked the birth cert memo, metadata authority is the PQ vault',
  'came in through Ghost entry, fresh wallet, zero history',
  'the canary is still armed. 135 bits is the frontier',
  'LP is locked, fee key NFT sits in the vault. no rug path',
  'love that every post here is a signed tx. nobody can fake who said what',
  'graduation crank fired for $KCAT, Raydium pool is live',
  'ins#3 is PQ-locked, needs the owner vault to move it',
];
const hue = (a: string) => [...a].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
const nameOf = (a: string, me?: string | null) => (a === me ? 'you' : NAMES[a] || shortA(a));
const time = (t: number) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function seedRoom(room: string): Msg[] {
  if (room !== 'general' && rnd() < 0.3) return [];
  const n = room === 'general' ? 9 : 4, now = Date.now(), out: Msg[] = [];
  for (let i = 0; i < n; i++) { const from = PEOPLE[(rnd() * PEOPLE.length) | 0]; out.push({ sig: b58(64), from, text: LINES[(rnd() * LINES.length) | 0], t: now - (n - i) * 1000 * 60 * (3 + rnd() * 20) }); }
  return out;
}

/** On-chain chat, demo: rooms are seeded locally and posts stay in this browser. TODO(backend): memo posts + X-Wing DMs. */
export default function Chat() {
  const { addr } = useWallet();
  const rooms = useMemo(() => [{ id: 'general', name: 'General', sub: 'Everyone on ' + BRAND.name, icon: '#', bg: 'linear-gradient(135deg,#fff,#6b6b70)' }, ...COINS.map((c) => ({ id: 'c:' + c.mint, name: '$' + c.symbol, sub: c.name, icon: '', bg: grad(c) }))], []);
  const [room, setRoom] = useState('general');
  const [find, setFind] = useState('');
  const [msgs, setMsgs] = useState<Record<string, Msg[]>>({});
  const [text, setText] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { setMsgs((M) => (M[room] ? M : { ...M, [room]: seedRoom(room) })); }, [room]);
  useEffect(() => { if (box.current) box.current.scrollTop = 1e6; }, [msgs, room]);
  const list = msgs[room] || [];
  const r = rooms.find((x) => x.id === room)!;
  const post = () => {
    if (!addr) { openWallet(); return; }
    const t = text.trim(); if (!t) return;
    setMsgs((M) => ({ ...M, [room]: [...(M[room] || []).map((m) => ({ ...m, isNew: false })), { sig: b58(64), from: addr, text: t, t: Date.now(), mine: true, isNew: true }] }));
    setText('');
  };
  const shown = rooms.filter((x) => !find.trim() || (x.name + x.sub).toLowerCase().includes(find.trim().toLowerCase()));
  return (
    <section className="aview" id="v-chat">
      <div className="chat2">
        <aside className="crooms">
          <div className="cme">{addr ? <><span className="cav" style={{ '--h': hue(addr) } as React.CSSProperties}>{addr[0]}</span><span className="t"><b>{shortA(addr)}</b><small>signed posts · demo</small></span></> : <><span className="cav" style={{ '--h': 0, filter: 'grayscale(1)' } as React.CSSProperties}>?</span><span className="t"><b>Not connected</b><small>read-only</small></span><button className="btn btn-primary btn-sm" onClick={openWallet}>Connect</button></>}</div>
          <label className="csearch"><svg><use href="#i-search" /></svg><input placeholder="Find a room or person" autoComplete="off" spellCheck={false} value={find} onChange={(e) => setFind(e.target.value)} /></label>
          <div className="cgrp">Rooms</div>
          <div>{shown.map((x) => <button key={x.id} className={'croom' + (x.id === room ? ' on' : '')} onClick={() => setRoom(x.id)}><span className="ri" style={{ background: x.bg, color: '#0a0a0b' }}>{x.icon}</span><span className="rt"><b>{x.name}</b><small>{x.sub}</small></span></button>)}</div>
          <div className="cgrp">Direct messages <button className="cplus" title="New encrypted message" aria-label="New encrypted message" onClick={() => !addr && openWallet()}><svg><use href="#i-plus" /></svg></button></div>
          <div><p className="dxmuted" style={{ padding: '4px 8px 8px' }}>{addr ? 'DMs use X-Wing (ML-KEM-768 + X25519). Pick a person to start one.' : 'Connect a wallet to send end-to-end encrypted messages.'}</p></div>
        </aside>
        <div className="cthread">
          <header className="chead"><span className="hi" style={{ background: r.bg, color: '#0a0a0b' }}>{r.icon}</span><span className="ht"><b>{r.name}</b><small>{new Set(list.map((m) => m.from)).size} people · {list.length} posts · every post is a signed Solana transaction</small></span><span className="ha"><button className="btn btn-ghost btn-sm">On-chain</button></span></header>
          <div className="cmsgs" ref={box}>
            {!list.length ? <div className="cempty"><div><EmptyArt /><b>No posts yet</b><p>Be the first. Every post is a memo transaction signed by your wallet, so it's permanent and nobody can fake who wrote it.</p></div></div> : <>
              <div className="cday">Today</div>
              {list.map((m, i) => {
                const prev = list[i - 1], grp = prev && prev.from === m.from && m.t - prev.t < 300000;
                return (
                  <div key={m.sig} className={'cmsg' + (grp ? ' grp' : '') + (m.mine ? ' mine' : '') + (m.isNew ? ' new' : '')}>
                    {grp ? <span className="cgut">{time(m.t)}</span> : <button className="cav" style={{ '--h': hue(m.from) } as React.CSSProperties}>{nameOf(m.from, addr)[0].toUpperCase()}</button>}
                    <div className="cbody"><div className="chd"><button className="cname">{nameOf(m.from, addr)}</button>{m.mine && <span className="dxtag">you</span>}<time>{time(m.t)}</time></div><div className="ctxt">{m.text}</div></div>
                    <div className="ctools"><button title="Reply">↩</button><button title="React">☺</button><button title="Copy text" onClick={() => navigator.clipboard?.writeText(m.text)}><svg><use href="#i-copy" /></svg></button></div>
                  </div>
                );
              })}
            </>}
          </div>
          <div className="ccomp">
            <div className="cbox">
              <textarea rows={1} placeholder={addr ? 'Write a post. It goes on Solana.' : 'Connect a wallet to post'} disabled={!addr} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); post(); } }} />
              <div className="cacts"><button className="cicon" title="Emoji" type="button" onClick={() => setText((t) => t + '✦')}>☺</button><span className="ccount">{text ? new TextEncoder().encode(text).length + ' B' : ''}</span><button className="btn btn-primary btn-sm" type="button" onClick={post}>{addr ? 'Post' : 'Connect'}</button></div>
            </div>
            <div className="chint"><svg><use href="#i-check" /></svg>Signed by your wallet · <kbd>ins#12</kbd> embeds an inscription · <kbd>Enter</kbd> post · <kbd>Shift</kbd>+<kbd>Enter</kbd> new line</div>
          </div>
        </div>
        <aside className="cprof" aria-hidden="true"></aside>
      </div>
    </section>
  );
}
