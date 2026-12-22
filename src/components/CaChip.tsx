import { useState } from 'react';
import { BRAND } from '../brand';

/** Contract address with copy button and a link to the coin on pump.fun. */
export default function CaChip({ compact = false, full = false }: { compact?: boolean; full?: boolean }) {
  const [done, setDone] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(BRAND.ca).then(() => { setDone(true); setTimeout(() => setDone(false), 1400); }).catch(() => {});
  };
  const short = BRAND.ca.slice(0, 6) + '…' + BRAND.ca.slice(-6);
  return (
    <div className={'cachip' + (compact ? ' cachip-sm' : '') + (full ? ' cachip-wide' : '')}>
      <span className="cachip-l">CA</span>
      <button type="button" className="cachip-v" onClick={copy} title="Copy contract address" aria-label={'Copy contract address ' + BRAND.ca}>
        <span className="cachip-full">{BRAND.ca}</span><span className="cachip-short">{short}</span>
        <span className={'cachip-cp' + (done ? ' ok' : '')}>{done ? 'Copied' : 'Copy'}</span>
      </button>
      <a className="cachip-buy" href={BRAND.buyUrl} target="_blank" rel="noopener" title={'Buy ' + BRAND.ticker + ' on pump.fun'}>Buy {BRAND.ticker}<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 2.5h5.5V8M9.5 2.5 2.5 9.5" /></svg></a>
    </div>
  );
}
