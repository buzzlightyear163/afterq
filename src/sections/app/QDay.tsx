import { useState } from 'react';
import Ladder from '../../components/Ladder';
import { useQday } from '../../hooks/useQday';
import { QD, QD_TRIP, qdFront } from '../../lib/qday';

export default function QDay() {
  const qd = useQday();
  const [sim, setSim] = useState(false);
  const front = qdFront();
  const open = (qd.rows || []).filter((r) => !r.solved).reduce((a, r) => a + r.sats, 0);
  const tripped = sim || (qd.rows || []).some((r) => r.solved && r.bits >= QD_TRIP);
  return (
    <section className="aview" id="v-qday">
      <div className="vh"><div><h1>Q-Day <span>monitor.</span></h1><p>Real bounties, read live from Bitcoin. Back in 2015 a single transaction funded a run of addresses whose private keys get one bit harder each step. Every fifth one has its public key on-chain, so cracking it is exactly the elliptic-curve problem a quantum computer would solve. The highest key ever cracked marks how far anyone has got. Click a rung to see its address.</p></div><button className="btn btn-ghost" onClick={() => setSim(!sim)}>{sim ? 'Reset simulation' : 'Simulate a break'}</button></div>
      <div className="g3" style={{ marginBottom: 16 }}>
        <div className="panel stat"><small>Frontier · highest key cracked</small><b>{qd.rows ? (sim ? QD_TRIP + ' bits' : front ? front + ' bits' : 'none yet') : '…'}</b></div>
        <div className="panel stat"><small>Bounties still unclaimed</small><b>{qd.rows ? (open / 1e8).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' BTC' : '…'}</b></div>
        <div className="panel stat"><small>Vault tripwire · trips at {QD_TRIP} bits</small><b className={tripped ? 'down' : 'up'}>{tripped ? 'Tripped' : 'Armed'}</b></div>
      </div>
      <div className="panel"><div className="ph"><h4>Canary ladder</h4><small>{!qd.rows ? 'Reading Bitcoin…' : QD.live ? 'Live · Bitcoin · ' + new Date(QD.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Snapshot · Bitcoin unreachable from here'}</small></div>
        <Ladder id="qLadder" />
        <p className="qnote">The bar shows how close each open puzzle is, measured in work: every 5 bits costs about 2<sup>2.5</sup> ≈ 5.7× more effort than the last with the best classical method (Pollard's kangaroo). A key past the tripwire falling would point to something beyond classical computing, and vaults should switch to PQ-only.</p>
        {sim && <p className="qnote" style={{ color: 'var(--down)' }}>Simulation: a {QD_TRIP}-bit key just fell. Every AFTERQ vault would now reject Ed25519-only withdrawals.</p>}
      </div>
    </section>
  );
}
