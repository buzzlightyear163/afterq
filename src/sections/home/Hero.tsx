import CaChip from '../../components/CaChip';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../brand';
import Icon from '../../components/Icon';
import { RM, areaChart, decode, hex } from '../../lib/fx';

export default function Hero() {
  const devices = useRef<HTMLDivElement>(null);
  const laptop = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const chart = useRef<HTMLCanvasElement>(null);
  const price = useRef<HTMLSpanElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Headline pill scrambles in once.
    const t0 = setTimeout(() => pill.current && decode(pill.current, pill.current.dataset.text || '', 900), 200);

    // Live mini chart in the laptop.
    const data: number[] = [];
    let v = 40;
    for (let i = 0; i < 70; i++) { v += (Math.random() - 0.4) * 2.4; data.push(v); }
    const draw = () => areaChart(chart.current, data, { lw: 1.4 });
    draw();
    let p = 0.0000412;
    const t1 = setInterval(() => {
      data.push(data[data.length - 1] + (Math.random() - 0.4) * 2.4); data.shift(); draw();
      p *= 1 + (Math.random() - 0.45) * 0.01;
      if (price.current) price.current.textContent = p.toFixed(7);
    }, 900);
    const t2 = setInterval(() => decode(anchor.current, 'OP_RETURN ' + BRAND.opPrefix + hex(14) + '…', 600), 4200);
    addEventListener('resize', draw);

    // Device parallax.
    const dev = devices.current;
    const move = (e: MouseEvent) => {
      if (!dev || !laptop.current || !phone.current) return;
      const r = dev.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
      laptop.current.style.transform = `rotateY(${-18 + dx * 6}deg) rotateX(${8 - dy * 4}deg) rotateZ(1deg)`;
      phone.current.style.transform = `rotateY(${14 + dx * 8}deg) rotateX(${4 - dy * 6}deg) rotateZ(-4deg) translateZ(40px)`;
    };
    if (!RM) dev?.addEventListener('mousemove', move);
    return () => { clearTimeout(t0); clearInterval(t1); clearInterval(t2); removeEventListener('resize', draw); dev?.removeEventListener('mousemove', move); };
  }, []);

  return (
    <section className="hero">
      <div className="hero-bg"></div>
      <div className="container">
        <div className="rv in">
          <a href="#qday" className="pillnote"><b>New</b><span ref={pill} data-text="The Q-Day canary is armed">The Q-Day canary is armed</span><svg width="12" height="12"><use href="#i-right" /></svg></a>
          <h1 className="h-xl"><span className="grad">Solana's first post-quantum terminal</span></h1>
          <p className="lead">Launch coins, keep them in vaults a quantum computer can't crack, and trade from one screen. Every launch is stamped on Bitcoin, and Ghost entry lets funds arrive with no history.</p>
          <div className="hero-cta">
            <Link to="/app" className="btn btn-primary">Open app <Icon id="i-right" /></Link>
            <a href="#products" className="btn btn-ghost">Explore products</a>
          </div>
          <CaChip />
          <div className="trust">
            <div>Execution<b>Solana</b></div>
            <div>Privacy<b>Zcash</b></div>
            <div>Finality<b>Bitcoin</b></div>
            <div>Signatures<b>Ed25519 + Falcon</b></div>
          </div>
        </div>

        <div className="devices" id="devices" ref={devices}>
          <div className="laptop" id="laptop" ref={laptop}>
            <div className="screen">
              <div className="screen-in">
                <div className="mini-side">
                  <div className="mini-ws"><i><Icon id="i-mark" /></i><div><span>{BRAND.name}</span><small>9mTr…Lx4b</small></div></div>
                  {['Launch', 'Trade', 'Vault', 'Ghost', 'Chat', 'Anchor', 'Q-Day'].map((n) => (
                    <div key={n} className={'mini-nav' + (n === 'Trade' ? ' on' : '')}>{n}</div>
                  ))}
                </div>
                <div className="mini-main">
                  <div className="mini-h"><span>{BRAND.demoCoin} / SOL · Raydium CPMM</span><span className="tagpill ok" style={{ height: 16, fontSize: 8 }}>◆ PQ-SAFE</span></div>
                  <div className="mini-bal"><span ref={price}>0.0000412</span><small>SOL</small></div>
                  <div className="mini-chg up">+18.42% today</div>
                  <div className="mini-btns"><span>Buy</span><span>Sell</span><span>Batch order</span></div>
                  <canvas id="heroChart" ref={chart}></canvas>
                  <div className="mini-table">
                    <div className="mini-row dim"><span>Token</span><span>Price</span><span>24h</span><span>Status</span></div>
                    <div className="mini-row"><span className="t"><i style={{ background: 'linear-gradient(135deg,#fff,#666)' }}></i>{BRAND.demoCoin}</span><span>0.0000412</span><span className="up">+18.4%</span><span>PQ-Safe</span></div>
                    <div className="mini-row"><span className="t"><i style={{ background: 'linear-gradient(135deg,#9be7c4,#2b8a5e)' }}></i>QBIT</span><span>0.0001930</span><span className="up">+6.1%</span><span>Curve</span></div>
                    <div className="mini-row"><span className="t"><i style={{ background: 'linear-gradient(135deg,#f5c97a,#9a5b1c)' }}></i>NTT</span><span>0.0000071</span><span className="down">−2.3%</span><span>Sealed</span></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="lap-base"></div>
          </div>

          <div className="phone" id="phone" ref={phone}>
            <div className="phone-in">
              <div className="island"></div>
              <div className="ph-top"><span>9:41</span><span>●●●</span></div>
              <div className="ph-label">Vault balance</div>
              <div className="ph-bal">1,284<small>.52 SOL</small></div>
              <div className="ph-sig"><span className="ok">✓ Ed25519</span><span className="ok">✓ Falcon-512</span></div>
              <div className="ph-acts">
                <div><i><Icon id="i-up" /></i>Send</div>
                <div><i><Icon id="i-down" /></i>Receive</div>
                <div><i><Icon id="i-swap" /></i>Swap</div>
                <div><i><Icon id="i-lock" /></i>Ghost</div>
              </div>
              <div className="ph-list">
                <div className="ph-row"><span className="l"><svg className="coin"><use href="#c-sol" /></svg><span>SOL<small>Solana</small></span></span><span className="r">1,284.52<small>PQ vault</small></span></div>
                <div className="ph-row"><span className="l"><svg className="coin"><use href="#c-trm" /></svg><span>{BRAND.demoCoin}<small>{BRAND.demoCoinName}</small></span></span><span className="r">4.8M<small className="up" style={{ color: '#0d7a43' }}>+18.4%</small></span></div>
                <div className="ph-row"><span className="l"><svg className="coin"><use href="#c-zec" /></svg><span>ZEC<small>Zcash</small></span></span><span className="r">32.10<small>Ghost entry</small></span></div>
              </div>
            </div>
          </div>

          <div className="keychip">
            <div className="r1"><span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><span className="dotlive"></span>Bitcoin-final</span><span className="mono dim" id="btcBlk">#927,114</span></div>
            <div className="r2" ref={anchor}>OP_RETURN {BRAND.opPrefix}0a9f2ce1b7…</div>
          </div>
        </div>
      </div>
    </section>
  );
}
