import CaChip from '../../components/CaChip';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../brand';
import Icon from '../../components/Icon';
import { useReveal } from '../../hooks/useReveal';

export default function CtaBand() {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <div className="cta-band rv">
        <h2 className="h-lg"><span className="grad">Built for the day after Q-day.</span></h2>
        <p>Open {BRAND.name} to launch, trade, vault and message from one quantum-hardened terminal.</p>
        <div className="hero-cta"><Link to="/app" className="btn btn-primary">Open app <Icon id="i-right" /></Link><a href="#decoder" className="btn btn-ghost">Try the decoder</a></div>
        <div><CaChip full /></div>
      </div>
    </div>
  );
}
