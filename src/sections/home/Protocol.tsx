import { useRef } from 'react';
import { useReveal } from '../../hooks/useReveal';

const Z = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
function Coin3D({ coin, rim, glow, d }: { coin: string; rim: string; glow: string; d: string }) {
  return (
    <div className="coinstage" style={{ '--rim': rim, '--glow': glow, '--d': d } as React.CSSProperties} aria-hidden="true">
      <div className="coinfloat"><div className="coin3d">
        {Z.map((z) => <i key={z} style={{ '--z': z + 'px' } as React.CSSProperties}></i>)}
        <svg className="cf front"><use href={'#' + coin} /></svg><svg className="cf back"><use href={'#' + coin} /></svg>
      </div></div>
      <span className="coinshadow"></span>
    </div>
  );
}

export default function Protocol() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  return (
    <section id="protocol" style={{ padding: '40px 0 0' }} ref={root}>
      <div className="pgrid pg3">
        <div className="pcard rv">
          <div className="pc-head"><div className="pc-title"><h3>Solana</h3><span className="tagpill">Execution</span></div>
            <p>Curve launches, CPMM graduation, PQ vaults and on-chain chat, plus light clients that let Solana programs read Bitcoin and Zcash.</p></div>
          <Coin3D coin="c-sol" rim="#3a2470" glow="rgba(153,69,255,.35)" d="0s" />
        </div>
        <div className="pcard rv">
          <div className="pc-head"><div className="pc-title"><h3>Zcash</h3><span className="tagpill">Ghost entry</span></div>
            <p>The shielded pool behind Ghost entry. Funds leave it as a zero-knowledge proof that a Solana program checks on its own, so they land on a fresh address with no history and nobody to trust.</p></div>
          <Coin3D coin="c-zec" rim="#9a6b06" glow="rgba(244,183,40,.3)" d="-3s" />
        </div>
        <div className="pcard rv">
          <div className="pc-head"><div className="pc-title"><h3>Bitcoin</h3><span className="tagpill">Finality</span></div>
            <p>Proof-of-work timestamps survive Q-day; signed proof-of-stake history doesn't. Anchor roots are checked back on Solana with SPV.</p></div>
          <Coin3D coin="c-btc" rim="#a85a06" glow="rgba(247,147,26,.3)" d="-6s" />
        </div>
      </div>
    </section>
  );
}
