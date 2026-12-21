import { Link } from 'react-router-dom';
import { BRAND } from '../brand';
import Icon from './Icon';

export default function Footer() {
  return (
    <footer>
      <div className="container foot">
        <div>
          <Link to="/" className="brand" style={{ color: 'var(--fg)', fontSize: 15, letterSpacing: '.16em', margin: 0 }}><span className="mark"><Icon id="i-mark" /></span>{BRAND.name}</Link>
          <p className="legal">All rights reserved.<br /><br />The post-quantum cryptography here is experimental and has not been audited. Nothing on this site is financial advice.</p>
        </div>
        <div><h6>Products</h6><Link to="/app/launch">Launch</Link><Link to="/app/trade">Trade</Link><Link to="/app/vault">Vault</Link><Link to="/app/shield">Ghost</Link></div>
        <div><h6>Tools</h6><Link to="/app/chat">Chat</Link><Link to="/app/inscribe">Inscriptions</Link><Link to="/app/portfolio">Portfolio</Link><Link to="/app/anchor">Anchor</Link><Link to="/app/qday">Q-Day</Link><Link to="/app/decode">Decoder</Link></div>
        <div><h6>Resources</h6><a href="#protocol">Protocol</a><Link to="/docs">Docs</Link><a href={BRAND.github} target="_blank" rel="noopener">GitHub</a><a href={BRAND.xUrl} target="_blank" rel="noopener">X</a></div>
        <div><h6>Legal</h6><Link to="/docs/terms">Terms of Service</Link><Link to="/docs/privacy">Privacy Policy</Link></div>
      </div>
    </footer>
  );
}
