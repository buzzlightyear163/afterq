import { useNavigate } from 'react-router-dom';
import { BRAND } from '../../brand';
import { useWallet } from '../../hooks/useWallet';
import { COINS, SOL_USD, curvePct, fmtC, grad, priceOf } from '../../data/demo';

const HOLD = [{ c: COINS[0], amt: 412.8e6, claim: false }, { c: COINS[1], amt: 18.4e6, claim: false }, { c: COINS[6], amt: 2.1e6, claim: true }, { c: COINS[5], amt: 6.6e6, claim: false }];
const usd = (v: number) => '$' + v.toLocaleString('en-US', { maximumFractionDigits: 0 });

/** Portfolio, demo: holdings are sample positions for the connected demo wallet. TODO(backend): RPC filters. */
export default function Portfolio() {
  const { addr } = useWallet();
  const nav = useNavigate();
  const rows = addr ? HOLD.map((h) => ({ ...h, val: h.amt * priceOf(h.c) * SOL_USD })) : [];
  const coins = rows.reduce((a, r) => a + r.val, 0), vault = addr ? 12.4 * SOL_USD : 0, bids = addr ? 5 * SOL_USD : 0, all = coins + vault + bids;
  const parts: [string, number, string][] = [['Coins', coins, '#fff'], ['PQ vault', vault, '#8cc8ff'], ['Sealed bids', bids, '#f5c97a']];
  const claim = rows.filter((r) => r.claim).length + (addr ? 1 : 0);
  return (
    <section className="aview" id="v-portfolio">
      <div className="pfA">
        <div className="pfA-l">
          <div className="pfA-card pfA-hero">
            <div><span className="pfA-k">Total on {BRAND.name}</span><div className="pfA-tot">{addr ? usd(all) : '—'}</div><span className={'pfA-chg' + (addr ? ' up' : '')}>{addr ? '+4.2% today · demo holdings' : 'Connect a wallet to see everything you hold.'}</span>
              <div className="pfA-alloc">{addr ? parts.map((p) => <i key={p[0]} style={{ flex: p[1], background: p[2] }}></i>) : <i></i>}</div>
              <div className="pfA-leg">{addr && parts.map((p) => <span key={p[0]}><i style={{ background: p[2] }}></i>{p[0]} {Math.round((p[1] / all) * 100)}%</span>)}</div></div>
            <div className="pfA-r"><svg className="pfA-spark" viewBox="0 0 300 120" preserveAspectRatio="none">{addr ? <><path d="M0 92 L30 88 L60 90 L90 76 L120 80 L150 64 L180 66 L210 52 L240 56 L270 38 L300 30 L300 120 L0 120Z" fill="rgba(63,214,139,.08)" /><path d="M0 92 L30 88 L60 90 L90 76 L120 80 L150 64 L180 66 L210 52 L240 56 L270 38 L300 30" stroke="#3fd68b" strokeWidth="1.8" fill="none" /></> : <path d="M0 96 L300 96" stroke="rgba(255,255,255,.12)" strokeWidth="1.5" strokeDasharray="4 5" fill="none" />}</svg>
              <div className="pfA-btns"><button className="pfA-btn g">Refresh</button><button className="pfA-btn p" disabled={!claim}>{claim ? `Claim all (${claim})` : 'Nothing to claim'}</button></div></div>
          </div>
          <div className="pfA-card pfA-sec"><div className="pfA-h"><h4>Coins</h4><small>{addr ? rows.length + ' held · demo' : '—'}</small></div>
            <div className="pfA-tw"><table className="pfA-tbl"><thead><tr><th>Coin</th><th>Phase</th><th>Curve</th><th>Holding</th><th>24h</th><th>Value</th></tr></thead><tbody>
              {!addr ? <tr><td colSpan={6} className="pfA-none">Connect a wallet to see your coins, claims, sealed bids and inscriptions.</td></tr>
                : rows.map(({ c, amt, claim, val }) => {
                  const pct = curvePct(c), g = c.phase === 'Graduated';
                  return <tr key={c.mint} onClick={() => nav('/coin/' + c.mint)}>
                    <td><div className="pfA-tk"><span className="pfA-av" style={{ background: grad(c) }}></span><div><b>{c.name}</b><small>${c.symbol}</small></div></div></td>
                    <td>{claim ? <span className="pfA-chip am">Claimable</span> : g ? <span className="pfA-chip ok">Graduated</span> : c.pqSafe ? <span className="pfA-chip pq">PQ · curve</span> : <span className="pfA-chip">Curve</span>}</td>
                    <td>{claim ? <><span className="pfA-pb"><i style={{ width: '100%' }}></i></span><span className="pfA-mini">done</span></> : g ? <span className="pfA-mini">Raydium CPMM</span> : <><span className="pfA-pb"><i style={{ width: Math.max(pct, 2).toFixed(1) + '%' }}></i></span><span className="pfA-mini">{Math.round(pct)}%</span></>}</td>
                    <td className="num">{fmtC(amt)}</td>
                    <td className={'num ' + (c.chg24 > 0 ? 'up' : 'dn')}>{(c.chg24 > 0 ? '+' : '−') + Math.abs(c.chg24).toFixed(1)}%</td>
                    <td className="num">{usd(val)}</td>
                  </tr>;
                })}
            </tbody></table></div></div>
        </div>
        <div className="pfA-side">
          <div className="pfA-card pfA-vault"><div className="pfA-h"><h4>PQ vault</h4><span className={'pfA-chip' + (addr ? ' pq' : '')}>{addr ? 'Ed25519 + Falcon' : 'not set up'}</span></div><span className="pfA-k">Balance</span>
            <div>{addr ? <><div><b>12.40</b> <span className="pfA-mini">SOL</span></div><div className="pfA-mini" style={{ marginTop: 10 }}>3 Falcon-signed actions · active · <a href="/app/vault" onClick={(e) => { e.preventDefault(); nav('/app/vault'); }}>Manage →</a></div></> : <><div><b>—</b></div><div className="pfA-mini" style={{ marginTop: 10 }}>Connect a wallet</div></>}</div></div>
          <div className="pfA-card pfA-sec"><div className="pfA-h"><h4>Sealed bids</h4><small>{addr ? '1 open' : '—'}</small></div>
            <div>{addr ? <div className="pfA-bid"><div className="pfA-tk"><span className="pfA-av s" style={{ background: grad(COINS[2]) }}></span><div><b>${COINS[2].symbol}</b><small>5 SOL escrow</small></div></div><span className="pfA-chip">sealed</span></div> : <div className="pfA-empty">Connect a wallet.</div>}</div></div>
          <div className="pfA-card pfA-sec"><div className="pfA-h"><h4>Inscriptions</h4><a href="/app/inscribe" className="pfA-more" onClick={(e) => { e.preventDefault(); nav('/app/inscribe'); }}><span>{addr ? '2 owned ' : ''}</span>Open gallery →</a></div>
            <div className="pfA-ig">{addr ? <><button><span className="innum">#3</span><div className="inart" style={{ background: 'radial-gradient(circle at 50% 45%,#8ec5ff,#0b1a33)' }}></div></button><button><span className="innum">#1</span><div className="inart" style={{ background: 'radial-gradient(circle at 50% 45%,#fff,#2a2a2e)' }}></div></button><div className="ph"></div><div className="ph"></div></> : <><div className="ph"></div><div className="ph"></div><div className="ph"></div><div className="ph"></div></>}</div></div>
        </div>
      </div>
    </section>
  );
}
