import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../brand';
import Brand from './Brand';
import Icon from './Icon';
import XIcon from './XIcon';

export default function TopNav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  return (
    <header className={'topnav' + (scrolled ? ' scrolled' : '')} id="topnav">
      <div className="container">
        <Brand />
        <nav className="navlinks">
          <a href="#products">Products <Icon id="i-chev" /></a>
          <a href="#qday">Q-Day</a>
          <a href="#decoder">Decoder</a>
          <a href="#protocol">Protocol</a>
        </nav>
        <div className="nav-r">
          <a href={BRAND.xUrl} target="_blank" rel="noopener" className="btn btn-ghost btn-sm" style={{ width: 36, padding: 0, justifyContent: 'center' }} aria-label={BRAND.name + ' on X'} title={'@' + BRAND.x + ' on X'}>
            <XIcon />
          </a>
          <Link to="/docs" className="btn btn-ghost btn-sm">Docs</Link>
          <Link to="/app" className="btn btn-primary btn-sm">Open app</Link>
        </div>
      </div>
    </header>
  );
}
