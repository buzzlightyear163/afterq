import { useEffect, useRef } from 'react';
import { useQday } from '../hooks/useQday';
import { QD_TRIP, qdFront, rungPct } from '../lib/qday';

/** The canary ladder. Bars fill (staggered) once `play` turns true. */
export default function Ladder({ id, play = true }: { id?: string; play?: boolean }) {
  const qd = useQday();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!play || !ref.current) return;
    const ts: number[] = [];
    ref.current.querySelectorAll<HTMLElement>('.rung').forEach((r, i) => {
      ts.push(window.setTimeout(() => { const b = r.querySelector('i'); if (b) b.style.width = Math.max(1, +(r.dataset.p || 0)) + '%'; }, i * 110));
    });
    return () => ts.forEach(clearTimeout);
  }, [play, qd.rows]);
  if (!qd.rows) {
    return (
      <div className="ladder" id={id} ref={ref}>
        <div className="rung" data-p="0"><span className="bits">…</span><span className="bar"><i></i></span><span className="bty"></span><span className="st"><span className="tagpill">{qd.err ? "Can't reach Bitcoin" : 'Reading Bitcoin…'}</span></span></div>
      </div>
    );
  }
  const front = qdFront();
  return (
    <div className="ladder" id={id} ref={ref}>
      {qd.rows.map((r) => {
        const past = r.bits >= QD_TRIP;
        return (
          <a key={r.bits} className={'rung ' + (r.bits === front ? 'front' : '')} data-p={rungPct(r, front).toFixed(2)} href={'https://mempool.space/address/' + r.addr} target="_blank" rel="noopener" title={'Puzzle #' + r.bits + ' · ' + r.addr} onClick={(e) => e.stopPropagation()}>
            <span className="bits">{r.bits}-bit</span>
            <span className="bar"><i></i></span>
            <span className="bty">{r.solved ? 'claimed' : (r.sats / 1e8).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' BTC'}</span>
            <span className="st">{r.solved
              ? <span className={'tagpill' + (past ? ' bad' : '')}>{past ? 'Broken · past tripwire' : 'Cracked'}</span>
              : <span className="tagpill ok">Open</span>}</span>
          </a>
        );
      })}
    </div>
  );
}
