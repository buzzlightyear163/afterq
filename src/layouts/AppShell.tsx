import CaChip from '../components/CaChip';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BRAND } from '../brand';
import Icon from '../components/Icon';
import WalletMenu from '../components/WalletMenu';
import { useWallet } from '../hooks/useWallet';
import { decode } from '../lib/fx';
import { shortA } from '../data/demo';
import Launch from '../sections/app/Launch';
import Trade from '../sections/app/Trade';
import Portfolio from '../sections/app/Portfolio';
import Vault from '../sections/app/Vault';
import Ghost from '../sections/app/Ghost';
import QDay from '../sections/app/QDay';
import Chat from '../sections/app/Chat';
import Inscribe from '../sections/app/Inscribe';
import Anchor from '../sections/app/Anchor';
import Decoder from '../sections/app/Decoder';

export const VIEWS: Record<string, string> = { launch: 'Launch', trade: 'Trade', portfolio: 'Portfolio', vault: 'Vault', shield: 'Ghost', qday: 'Q-Day', chat: 'Chat', inscribe: 'Inscriptions', anchor: 'Anchor', decode: 'Decoder' };
const ICON: Record<string, string> = { launch: 'i-launch', trade: 'i-trade', portfolio: 'i-wallet', vault: 'i-vault', shield: 'i-shield', qday: 'i-q', chat: 'i-chat', inscribe: 'i-ins', anchor: 'i-anchor', decode: 'i-code' };
const KEYS: Record<string, string> = { p: 'portfolio', l: 'launch', t: 'trade', v: 'vault', s: 'shield', q: 'qday', c: 'chat', i: 'inscribe', a: 'anchor', d: 'decode' };
const GROUPS: [string, string[]][] = [['Markets', ['launch', 'trade', 'portfolio']], ['Security', ['vault', 'shield', 'qday']], ['Data', ['chat', 'inscribe', 'anchor', 'decode']]];
const KB: Record<string, string> = Object.fromEntries(Object.entries(KEYS).map(([k, v]) => [v, k.toUpperCase()]));

function useTips() {
  const [btc, setBtc] = useState('981,047');
  const [zec, setZec] = useState('3,699,639');
  useEffect(() => {
    const go = async () => {
      for (const api of ['https://mempool.space/api', 'https://blockstream.info/api']) {
        try { const h = +(await (await fetch(api + '/blocks/tip/height')).text()); if (h > 800000) { setBtc(h.toLocaleString('en-US')); break; } } catch { /* next */ }
      }
      try { const d = (await (await fetch('https://api.blockchair.com/zcash/stats')).json()).data; if (d?.blocks) setZec(d.blocks.toLocaleString('en-US')); } catch { /* keep fallback */ }
    };
    go(); const t = setInterval(go, 120000);
    return () => clearInterval(t);
  }, []);
  return { btc, zec };
}

export default function AppShell() {
  const { view, mint } = useParams();
  const v = view && VIEWS[view] ? view : mint ? 'trade' : 'launch';
  const nav = useNavigate();
  const { addr } = useWallet();
  const [menu, setMenu] = useState<DOMRect | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const { btc, zec } = useTips();

  useEffect(() => {
    document.body.classList.remove('in-docs'); document.body.classList.add('in-app');
    return () => document.body.classList.remove('in-app');
  }, []);
  useEffect(() => { decode(title.current, VIEWS[v], 350); document.title = BRAND.name + ' · ' + VIEWS[v]; document.querySelector('.amain')?.scrollTo(0, 0); }, [v]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
      const m = KEYS[e.key.toLowerCase()]; if (m) nav('/app/' + m);
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [nav]);

  const go = (k: string) => nav('/app/' + k);
  const View = { launch: Launch, trade: Trade, portfolio: Portfolio, vault: Vault, shield: Ghost, qday: QDay, chat: Chat, inscribe: Inscribe, anchor: Anchor, decode: Decoder }[v] as () => JSX.Element;

  return (
    <div id="app">
      <aside className="side">
        <Link className="ws" to="/" title="Back to homepage"><svg className="wsmark"><use href="#i-mark" /></svg><b>{BRAND.name}</b>{addr && <small>{shortA(addr)}</small>}</Link>
        {GROUPS.map(([g, ks]) => (
          <div key={g} style={{ display: 'contents' }}>
            <div className="sgroup">{g}</div>
            {ks.map((k) => <button key={k} className={'snav' + (k === v ? ' on' : '')} onClick={() => go(k)}><Icon id={ICON[k]} />{VIEWS[k]}<span className="kb">{KB[k]}</span></button>)}
          </div>
        ))}
        <div className="netbox">
          <div><span>Solana</span><span className="up">● demo</span></div>
          <div><span>Bitcoin tip</span><span>{btc}</span></div>
          <div><span>Zcash tip</span><span>{zec}</span></div>
        </div>
      </aside>

      <div className="amain">
        <div className="abar">
          <h2 ref={title}>{VIEWS[v]}</h2>
          <div className="abar-r">
            <div className="search" onClick={() => go('decode')}><Icon id="i-search" />Search tokens, txs…<span className="kbd">⌘K</span></div>
            <CaChip compact />
            <div className="netpill" title="This build runs in demo mode: launches, trades and vault actions are simulated in your browser."><span className="dotlive"></span>Demo</div>
            <button className="btn btn-primary btn-sm" id="connect" onClick={(e) => { e.stopPropagation(); setMenu(menu ? null : e.currentTarget.getBoundingClientRect()); }}>
              <Icon id="i-wallet" /><span>{addr ? shortA(addr) : 'Connect wallet'}</span>
            </button>
          </div>
        </div>
        <View key={v + (mint || '')} />
      </div>

      <nav className="mtab" id="mtab">
        <button onClick={() => nav('/')}><Icon id="i-home" />Home</button>
        {Object.keys(VIEWS).map((k) => <button key={k} className={k === v ? 'on' : ''} onClick={() => go(k)}><Icon id={ICON[k]} />{VIEWS[k]}</button>)}
      </nav>
      {menu && <WalletMenu anchor={menu} onClose={() => setMenu(null)} />}
    </div>
  );
}

/** Opens the wallet menu from anywhere (e.g. "Connect a wallet" buttons inside views). */
export const openWallet = () => document.getElementById('connect')?.click();
