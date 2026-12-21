import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createChart, type IChartApi, type ISeriesApi, type UTCTimestamp } from 'lightweight-charts';
import { BRAND } from '../../brand';
import { useWallet } from '../../hooks/useWallet';
import { openWallet } from '../../layouts/AppShell';
import { b58 } from '../../lib/fx';
import { COINS, Coin, GRAD_SOL, SOL_USD, Trade as Tr, coinByMint, curvePct, curveState, fmtC, fmtSol, fmtUsd, genHolders, genTrades, grad, mcapOf, priceOf, quoteBuy, quoteSell, rnd, shortA } from '../../data/demo';

const TF: Record<string, number> = { '1m': 60, '5m': 300, '15m': 900, '1h': 3600, '4h': 14400, '1d': 86400 };
type Bar = { time: UTCTimestamp; open: number; high: number; low: number; close: number };

/** Random-walk OHLC ending at the coin's current market cap (USD). */
function genBars(c: Coin, tf: number, n = 120): { bars: Bar[]; vols: { time: UTCTimestamp; value: number; color: string }[] } {
  const end = mcapOf(c), now = Math.floor(Date.now() / 1000 / tf) * tf;
  const vol = c.phase === 'Sealed' ? 0.002 : 0.022;
  const closes: number[] = [end];
  for (let i = 1; i < n; i++) closes.unshift(closes[0] / (1 + (rnd() - 0.485) * vol));
  const bars: Bar[] = [], vols = [];
  for (let i = 0; i < n; i++) {
    const close = closes[i], open = i ? closes[i - 1] : close * (1 - vol / 4);
    const high = Math.max(open, close) * (1 + rnd() * vol * 0.4), low = Math.min(open, close) * (1 - rnd() * vol * 0.4);
    const t = (now - (n - 1 - i) * tf) as UTCTimestamp;
    bars.push({ time: t, open, high, low, close });
    vols.push({ time: t, value: rnd() * 40 + 2, color: close >= open ? 'rgba(63,214,139,.35)' : 'rgba(242,98,111,.35)' });
  }
  return { bars, vols };
}
const fmtMc = (v: number) => (v >= 1e6 ? '$' + (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? '$' + (v / 1e3).toFixed(2) + 'K' : '$' + v.toFixed(0));
const ago = (s: number) => (s < 60 ? Math.round(s) + 's' : s < 3600 ? Math.floor(s / 60) + 'm' : s < 86400 ? Math.floor(s / 3600) + 'h' : Math.floor(s / 86400) + 'd');
const spark = (c: Coin) => { const up = c.chg24 >= 0; return <svg viewBox="0 0 44 14"><path d={up ? 'M0 12 L11 9 L22 10 L33 4 L44 2' : 'M0 3 L11 6 L22 5 L33 10 L44 12'} fill="none" stroke={up ? '#3fd68b' : '#f2626f'} strokeWidth="1.3" strokeLinejoin="round" /></svg>; };

export default function Trade() {
  const { mint } = useParams();
  const nav = useNavigate();
  const { addr } = useWallet();
  const [filter, setFilter] = useState('trending');
  const [search, setSearch] = useState('');
  const coin = coinByMint(mint || '') || COINS[1];
  const [tf, setTf] = useState('5m');
  const [tab, setTab] = useState('trades');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [amt, setAmt] = useState('0.05');
  const [trades, setTrades] = useState<Tr[]>(() => genTrades(coin));
  const [ohlc, setOhlc] = useState<Bar | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [bal, setBal] = useState(0); // demo token balance
  const chartEl = useRef<HTMLDivElement>(null);
  const chart = useRef<IChartApi | null>(null);
  const series = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const last = useRef<Bar | null>(null);
  const holders = useMemo(() => genHolders(coin), [coin]);

  useEffect(() => { setTrades(genTrades(coin)); setBal(0); setLog([]); }, [coin]);

  // TradingView lightweight chart
  useEffect(() => {
    const el = chartEl.current; if (!el) return;
    const ch = createChart(el, {
      autoSize: true,
      layout: { background: { color: 'transparent' }, textColor: 'rgba(255,255,255,.45)', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 },
      grid: { vertLines: { color: 'rgba(255,255,255,.035)' }, horzLines: { color: 'rgba(255,255,255,.035)' } },
      rightPriceScale: { borderColor: 'rgba(255,255,255,.08)', scaleMargins: { top: 0.08, bottom: 0.26 } },
      timeScale: { borderColor: 'rgba(255,255,255,.08)', timeVisible: true, secondsVisible: false, rightOffset: 4, barSpacing: 9 },
      crosshair: { mode: 0, vertLine: { color: 'rgba(255,255,255,.25)', labelBackgroundColor: '#1a1a1d' }, horzLine: { color: 'rgba(255,255,255,.25)', labelBackgroundColor: '#1a1a1d' } },
    });
    const cs = ch.addCandlestickSeries({ upColor: '#3fd68b', downColor: '#f2626f', wickUpColor: '#3fd68b', wickDownColor: '#f2626f', borderVisible: false, priceFormat: { type: 'custom', minMove: 0.01, formatter: (p: number) => fmtMc(p) } });
    const vs = ch.addHistogramSeries({ priceFormat: { type: 'volume' }, priceScaleId: 'vol', lastValueVisible: false, priceLineVisible: false });
    ch.priceScale('vol').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
    const { bars, vols } = genBars(coin, TF[tf]);
    cs.setData(bars); vs.setData(vols);
    const fit = requestAnimationFrame(() => ch.timeScale().fitContent());
    last.current = bars[bars.length - 1]; setOhlc(last.current);
    ch.subscribeCrosshairMove((p) => { const d = p?.seriesData?.get(cs) as Bar | undefined; setOhlc(d && d.open != null ? d : last.current); });
    chart.current = ch; series.current = cs;
    return () => { cancelAnimationFrame(fit); ch.remove(); chart.current = null; };
  }, [coin, tf]);

  // Live: a new demo trade every few seconds nudges the last candle.
  useEffect(() => {
    if (coin.phase === 'Sealed') return;
    const t = setInterval(() => {
      const b = last.current; if (!b || !series.current) return;
      const side = rnd() > 0.45 ? 'b' : 's', sol = +(Math.pow(rnd(), 2) * 2 + 0.01).toFixed(3);
      const close = b.close * (1 + (side === 'b' ? 1 : -1) * sol * 0.004);
      const nb = { ...b, close, high: Math.max(b.high, close), low: Math.min(b.low, close) };
      series.current.update(nb); last.current = nb; setOhlc(nb);
      setTrades((T) => [{ id: b58(10), ageS: 0, side, sol, tokens: sol / priceOf(coin), mc: close, wallet: b58(44), hue: '#c7c7ff', isNew: true }, ...T.slice(0, 40).map((x) => ({ ...x, isNew: false }))] as Tr[]);
    }, 4200);
    const a = setInterval(() => setTrades((T) => T.map((x) => ({ ...x, ageS: x.ageS + 5 }))), 5000);
    return () => { clearInterval(t); clearInterval(a); };
  }, [coin]);

  const mk = useMemo(() => {
    const q = search.trim().toLowerCase();
    let L = COINS.filter((c) => !q || c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q));
    if (filter === 'new') L = L.slice().sort((a, b) => a.ageMin - b.ageMin);
    else if (filter === 'pq') L = L.filter((c) => c.pqSafe);
    else if (filter === 'grad') L = L.filter((c) => c.phase === 'Graduated');
    else L = L.slice().sort((a, b) => b.vol24 - a.vol24);
    return L;
  }, [filter, search]);

  const isGrad = coin.phase === 'Graduated';
  const raised = isGrad ? GRAD_SOL : coin.raised;
  const n = parseFloat(amt) || 0;
  const q = side === 'buy' ? quoteBuy(raised, n) : quoteSell(raised, n);
  const recv = side === 'buy' ? (q as ReturnType<typeof quoteBuy>).out : q.out;
  const pct = curvePct(coin);
  const pctAfter = side === 'buy' ? Math.min(100, ((raised + (q as ReturnType<typeof quoteBuy>).net) / GRAD_SOL) * 100) : pct;
  const sealed = coin.phase === 'Sealed';

  // Where your buy lands: the curve from 0 → graduation with the buy segment highlighted.
  const viz = useMemo(() => {
    const W = 300, H = 84, px = (s: number) => 8 + (s / GRAD_SOL) * (W - 16), pMax = curveState(GRAD_SOL).price;
    const py = (s: number) => 78 - (curveState(s).price / pMax) * 66;
    const path = (a: number, b: number) => { let d = ''; for (let i = 0; i <= 60; i++) { const s = a + ((b - a) * i) / 60; d += (i ? ' L' : 'M') + px(s).toFixed(1) + ' ' + py(s).toFixed(1); } return d; };
    const a = isGrad ? GRAD_SOL : raised, b = side === 'buy' ? Math.min(GRAD_SOL, raised + (q as ReturnType<typeof quoteBuy>).net) : a;
    return (
      <svg viewBox={`0 0 ${W} ${H}`}>
        <defs><linearGradient id="txci" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3fd68b" stopOpacity=".35" /><stop offset="1" stopColor="#3fd68b" stopOpacity="0" /></linearGradient></defs>
        <path d={path(0, GRAD_SOL)} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1.4" />
        <path d={path(0, a)} fill="none" stroke="#fff" strokeWidth="1.6" />
        <path d={path(a, b) + ` L${px(b).toFixed(1)} 80 L${px(a).toFixed(1)} 80Z`} fill="url(#txci)" />
        <path d={path(a, b)} fill="none" stroke="#3fd68b" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx={px(a)} cy={py(a)} r="3.2" fill="#fff" />
        <circle cx={px(b)} cy={py(b)} r="3.6" fill="#3fd68b"><animate attributeName="r" values="3.6;6;3.6" dur="1.6s" repeatCount="indefinite" /></circle>
        <line x1="292" x2="292" y1="6" y2="80" stroke="rgba(140,200,255,.5)" strokeDasharray="2 3" />
        <text x="288" y="12" textAnchor="end" fill="#8cc8ff">{GRAD_SOL} SOL → Raydium</text>
        <text x={Math.max(16, px(a) - 4)} y={py(a) - 9} textAnchor="end" fill="rgba(255,255,255,.55)">now</text>
        <text x={px(b) + 6} y={py(b) - 8} textAnchor="start" fill="#3fd68b">after</text>
      </svg>
    );
  }, [raised, q, side, isGrad]);

  const go = () => {
    if (!addr) { openWallet(); return; }
    if (sealed) { setLog((L) => [...L, '<span class="d">// sealed window: place a hidden bid (demo)</span>']); return; }
    if (!(n > 0)) return;
    if (side === 'sell' && n > bal) { setLog((L) => [...L, '<span class="down">Not enough $' + coin.symbol + ' in this demo wallet.</span>']); return; }
    const t: Tr = { id: b58(10), ageS: 0, side: side === 'buy' ? 'b' : 's', sol: side === 'buy' ? n : recv, tokens: side === 'buy' ? recv : n, mc: last.current?.close || mcapOf(coin), wallet: addr, hue: '#ffffff', isNew: true };
    setTrades((T) => [t, ...T.map((x) => ({ ...x, isNew: false }))]);
    setBal((B) => (side === 'buy' ? B + recv : B - n));
    setLog((L) => [...L, `${side === 'buy' ? 'buy' : 'sell'} · ${side === 'buy' ? fmtSol(n) + ' SOL → ' + fmtC(recv) + ' $' + coin.symbol : fmtC(n) + ' $' + coin.symbol + ' → ' + fmtSol(recv) + ' SOL'} <span class="up">✓</span> <span class="d">demo · ${b58(8)}…</span>`]);
  };
  const goLabel = !addr ? 'Connect a wallet to ' + side : sealed ? 'Place a sealed bid' : (side === 'buy' ? 'Buy $' : 'Sell $') + coin.symbol;

  return (
    <section className="aview" id="v-trade">
      <div className="datanote show"><svg width="16" height="16"><use href="#i-info" /></svg><span>Demo markets: prices, trades and holders are simulated in your browser until the {BRAND.name} indexer is live.</span></div>
      <div className="tx-frame"><div className="tx-noise"></div>
        <div className="txA">
          <aside className="txcol tx-mkts">
            <label className="tx-srch"><svg width="13" height="13"><use href="#tx-srch" /></svg><input placeholder="Search coins" autoComplete="off" value={search} onChange={(e) => setSearch(e.target.value)} /><kbd>/</kbd></label>
            <div className="tx-mf">{[['trending', 'Trending'], ['new', 'New'], ['pq', 'PQ-Safe'], ['grad', 'Graduated']].map(([k, t]) => <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{t}</button>)}</div>
            <div className="tx-mlist">
              {mk.map((c) => (
                <button key={c.mint} className={'tx-mi' + (c.mint === coin.mint ? ' sel' : '')} onClick={() => nav('/coin/' + c.mint)}>
                  <i style={{ background: grad(c) }}></i>
                  <div><b>{c.name}</b><small>${c.symbol}{c.pqSafe ? ' · PQ' : ''}{c.phase === 'Sealed' ? ' · sealed' : ''}</small></div>
                  <div className="r">{spark(c)}{fmtUsd(mcapOf(c))} <span className={c.chg24 >= 0 ? 'up' : 'down'}>{c.chg24 >= 0 ? '+' : ''}{c.chg24.toFixed(1)}%</span></div>
                </button>
              ))}
            </div>
            <div className="tx-mmeta">{mk.length} coins · demo</div>
          </aside>

          <div className="txcol tx-main">
            <div className="tx-cbar">
              <i className="tx-cav" style={{ background: grad(coin) }}></i>
              <div className="tx-cn"><h2><span>{coin.name}</span> <span className="tx-sym">${coin.symbol}</span></h2>
                <div className="tx-meta">
                  {coin.pqSafe && <span className="tx-bd pq"><svg><use href="#tx-sh" /></svg>PQ-Safe</span>}
                  <span className="tx-bd"><svg><use href="#c-btc" /></svg>Birth anchored</span>
                  <button className="tx-ca" title="Copy contract address" onClick={() => navigator.clipboard?.writeText(coin.mint)}><span>{shortA(coin.mint)}</span><svg><use href="#tx-cp" /></svg></button>
                </div></div>
              <div className="tx-soc">{coin.x && <a href={'https://x.com/' + coin.x} target="_blank" rel="noopener"><svg><use href="#tx-x" /></svg></a>}{coin.web && <a href={coin.web} target="_blank" rel="noopener"><svg><use href="#tx-web" /></svg></a>}</div>
              <div className="tx-mcap"><small>Market cap</small><b><span>{fmtMc(last.current?.close || mcapOf(coin))}</span><em className={'tx-chg ' + (coin.chg24 >= 0 ? 'up' : 'down')}>{coin.chg24 >= 0 ? '+' : ''}{coin.chg24.toFixed(1)}%</em></b></div>
            </div>
            <div className="tx-stats">
              <div><small>Price</small><b>{priceOf(coin).toExponential(3)} SOL</b></div>
              <div><small>24h volume</small><b>{fmtSol(coin.vol24)} SOL</b></div>
              <div><small>Holders</small><b>{coin.holders.toLocaleString('en-US')}</b></div>
              <div><small>24h trades</small><b>{coin.trades24.toLocaleString('en-US')}</b></div>
              <div><small>{isGrad ? 'Pool liquidity' : 'Raised on curve'}</small><b>{isGrad ? fmtSol(GRAD_SOL * 2) + ' SOL' : fmtSol(raised) + ' / ' + GRAD_SOL + ' SOL'}</b></div>
            </div>
            <div className="tx-cwrap">
              <div className="tx-ctool">
                <div className="tx-tfs">{Object.keys(TF).map((k) => <button key={k} className={tf === k ? 'on' : ''} onClick={() => setTf(k)}>{k}</button>)}</div>
                <div className="tx-ohlc">{ohlc && <>O <b>{fmtMc(ohlc.open)}</b>H <b>{fmtMc(ohlc.high)}</b>L <b>{fmtMc(ohlc.low)}</b>C <b className={ohlc.close >= ohlc.open ? 'up' : 'down'}>{fmtMc(ohlc.close)} {((ohlc.close / ohlc.open - 1) * 100 >= 0 ? '+' : '') + ((ohlc.close / ohlc.open - 1) * 100).toFixed(2)}%</b></>}</div>
                <span className={'tx-live' + (sealed ? ' off' : '')}><i></i>LIVE</span>
              </div>
              <div className="tvchart" ref={chartEl}></div>
            </div>
            <div className="tx-tabsw">
              <div className="tx-tabs">
                {[['trades', 'Trades', trades.length], ['holders', 'Holders', holders.length], ['curve', 'Bonding curve'], ['about', 'About']].map(([k, t, c]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k as string)}>{t}{c != null && <em>{c}</em>}</button>)}
                <span className="tx-tvn">{isGrad ? 'Raydium CPMM' : BRAND.name + ' curve'} · Chart by <a href="https://www.tradingview.com/" target="_blank" rel="noopener">TradingView</a></span>
              </div>
              {tab === 'trades' && <div className="tx-pane"><div className="tx-fr hd"><span>Age</span><span>Side</span><span>SOL</span><span>{coin.symbol}</span><span>MC</span><span>Wallet</span></div>
                <div className="tx-feed">{trades.map((t) => (
                  <div key={t.id} className={'tx-fr ' + t.side + (t.isNew ? ' new' : '')}>
                    <span className="bar" style={{ width: Math.min(100, t.sol * 30) + '%' }}></span>
                    <span className="dim">{ago(t.ageS)}</span><span className={t.side === 'b' ? 'up' : 'down'}>{t.side === 'b' ? 'Buy' : 'Sell'}</span>
                    <span>{fmtSol(t.sol)}</span><span>{fmtC(t.tokens)}</span><span className="dim2">{fmtMc(t.mc)}</span>
                    <span className="w"><a href={'https://explorer.solana.com/address/' + t.wallet} target="_blank" rel="noopener"><i style={{ background: `radial-gradient(circle at 30% 30%,#fff,${t.hue})` }}></i>{shortA(t.wallet)}</a></span>
                  </div>
                ))}</div></div>}
              {tab === 'holders' && <div className="tx-pane"><div>{holders.map((h, i) => (
                <div key={i} className="tx-hrow"><span style={{ color: 'var(--fg-4)' }}>{i + 1}</span><span>{i === 0 ? h.label : shortA(h.label)}</span><span>{h.pct < 0.01 ? '<0.01' : h.pct.toFixed(2)}%</span><div className="hb"><i style={{ width: Math.max(0.5, Math.min(100, h.pct)) + '%', ...(i === 0 && !isGrad ? { background: 'rgba(255,255,255,.25)' } : {}) }}></i></div></div>
              ))}</div></div>}
              {tab === 'curve' && <div className="tx-pane"><div>
                <div className="tx-prog"><i style={{ width: pct.toFixed(2) + '%' }}></i></div>
                <div className="tx-cap" style={{ paddingTop: 2 }}>{isGrad ? 'Graduated to Raydium CPMM · LP locked' : pct.toFixed(1) + '% of the way to Raydium'}</div>
                <div className="tx-kv"><span>Raised on curve</span><span>{fmtSol(raised)} / {GRAD_SOL} SOL</span><span>Tokens sold</span><span>{fmtC(curveState(raised).sold)} / 1B</span><span>Price now</span><span>{priceOf(coin).toExponential(3)} SOL</span><span>Trading fee</span><span>1%</span><span>At graduation</span><span>Raydium CPMM pool, LP locked</span><span>Curve account</span><span><a href={'https://explorer.solana.com/address/' + coin.curve} target="_blank" rel="noopener">{shortA(coin.curve)} ↗</a></span></div>
              </div></div>}
              {tab === 'about' && <div className="tx-pane"><div>
                <p className="dxmuted" style={{ padding: '10px 0 4px' }}>{coin.about}</p>
                <div className="tx-kv"><span>Name</span><span>{coin.name} · ${coin.symbol}</span><span>Contract address</span><span><a href={'https://explorer.solana.com/address/' + coin.mint} target="_blank" rel="noopener">{shortA(coin.mint)} ↗</a></span><span>Creator</span><span><a href={'https://explorer.solana.com/address/' + coin.creator} target="_blank" rel="noopener">{shortA(coin.creator)} ↗</a></span><span>Supply</span><span>1,000,000,000</span><span>Mint · freeze</span><span className="up">revoked at launch</span><span>Metadata</span><span style={coin.metadataMode === 1 ? { color: '#8cc8ff' } : undefined}>{['Immutable', 'PQ vault', 'Creator wallet'][coin.metadataMode]}</span><span>Post-quantum</span><span>{coin.pqSafe ? <span style={{ color: '#8cc8ff' }}>PQ-Safe</span> : 'not PQ-Safe'}</span><span>Venue</span><span>{isGrad ? 'Raydium CPMM' : BRAND.name + ' curve'}</span></div>
              </div></div>}
            </div>
          </div>

          <div className="txcol tx-swap">
            <div className={'tx-bs' + (side === 'sell' ? ' sell' : '')}><i></i><button className={side === 'buy' ? 'on' : ''} onClick={() => { setSide('buy'); setAmt('0.05'); }}>Buy</button><button className={side === 'sell' ? 'on' : ''} onClick={() => { setSide('sell'); setAmt(bal ? String(Math.floor(bal)) : '1000000'); }}>Sell</button></div>
            <div className="tx-io"><div className="t"><span>You pay</span><span>{addr && side === 'sell' ? 'bal ' + fmtC(bal) : ''}</span></div><div className="v"><input value={amt} inputMode="decimal" autoComplete="off" onChange={(e) => setAmt(e.target.value)} /><span>{side === 'buy' ? <span className="tx-tk"><svg><use href="#c-sol" /></svg>SOL</span> : <span className="tx-tk"><i style={{ background: grad(coin) }}></i>{coin.symbol}</span>}</span></div></div>
            <div className="tx-pre">{(side === 'buy' ? ['0.1', '0.5', '1', '5', 'Max'] : ['25%', '50%', '75%', 'Max']).map((v) => <button key={v} onClick={() => setAmt(side === 'buy' ? (v === 'Max' ? '10' : v) : String(Math.floor(bal * (v === 'Max' ? 1 : parseFloat(v) / 100))))}>{v}</button>)}</div>
            <div className="tx-io"><div className="t"><span>You receive</span><span>{n > 0 ? 'min ' + fmtC(recv * 0.99) : ''}</span></div><div className="v"><b>{n > 0 ? (side === 'buy' ? Math.round(recv).toLocaleString('en-US') : fmtSol(recv)) : '—'}</b><span>{side === 'buy' ? <span className="tx-tk"><i style={{ background: grad(coin) }}></i>{coin.symbol}</span> : <span className="tx-tk"><svg><use href="#c-sol" /></svg>SOL</span>}</span></div></div>
            {!isGrad && <div className="tx-cimp"><div className="h"><span>{side === 'buy' ? 'Where your buy lands' : 'Where your sell lands'}</span><b>{pct.toFixed(1)}% → {pctAfter.toFixed(1)}%</b></div>{viz}</div>}
            <div className="tx-rows"><div><span>Price impact</span><b>{n > 0 ? Math.abs(q.impact).toFixed(2) + '%' : '—'}</b></div><div><span>Fee</span><b>1% · {fmtSol(q.fee)} SOL</b></div><div><span>Route</span><b>{isGrad ? 'Raydium CPMM' : BRAND.name + ' curve'}</b></div></div>
            <button className={'tx-go' + (side === 'sell' ? ' sell' : '')} onClick={go}>{goLabel}</button>
            <div className="tx-fine">{isGrad ? 'Trading on Raydium CPMM · LP locked forever' : `Graduates to Raydium CPMM at ${GRAD_SOL} SOL · LP locked`} · ≈ ${(n * (side === 'buy' ? 1 : priceOf(coin)) * SOL_USD).toFixed(2)}</div>
            <div className="tx-chains"><div><svg><use href="#c-sol" /></svg><span><b>Solana</b><small>curve</small></span></div><div><svg><use href="#c-btc" /></svg><span><b>Bitcoin</b><small>anchored</small></span></div><div><svg><use href="#c-zec" /></svg><span><b>Zcash</b><small>Ghost</small></span></div></div>
            <div className="console" style={{ height: 84 }}>{log.length ? <span dangerouslySetInnerHTML={{ __html: log.join('<br>') }} /> : <span className="d ph0">// your trades show up here, with explorer links</span>}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
