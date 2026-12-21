import { Link } from 'react-router-dom';
import { BRAND } from '../brand';
import Icon from './Icon';

export default function Brand({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="brand">
      <span className="mark"><Icon id="i-mark" /></span>
      {BRAND.name}
    </Link>
  );
}
