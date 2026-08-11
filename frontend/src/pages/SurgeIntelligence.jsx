// SwiftIQ — Surge Intelligence page
import React from 'react';
import { Kpi, SectionIntro } from '../components/common/UI.jsx';
import { IconBolt, IconUsers, IconArrow } from '../components/common/Icons.jsx';

function SurgeRing({ value }) {
  const val = value ?? 1.0;
  const pct = Math.min(100, ((val - 1.0) / 1.5) * 100);
  return (
    <div className="surge-ring-wrap" aria-label={`Surge multiplier: ${val}x`}>
      <svg className="surge-svg" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="80" fill="none" stroke="var(--line)" strokeWidth="8" />
        <circle cx="100" cy="100" r="80" fill="none" stroke="var(--accent)" strokeWidth="8"
          strokeDasharray={`${pct * 5.03} 503`} strokeDashoffset="126" strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.6s ease' }} />
      </svg>
      <div className="surge-ring-text">
        <span className="surge-big">{val.toFixed(2)}</span>
        <span className="surge-unit">×</span>
      </div>
    </div>
  );
}

export default function SurgeIntelligence({ result, setPage }) {
  return (
    <section className="page-content fade-in">
      <SectionIntro
        eyebrow="DEMAND-SUPPLY CONTROL"
        title="Surge intelligence"
        subtitle="The multiplier is deterministic, bounded (1.00× – 2.50×) and dampened — designed as an operational pressure signal, not an uncontrolled price spike."
      />

      <div className="surge-grid">
        {/* Ring visualisation */}
        <div className="panel surge-signal-panel">
          <SurgeRing value={result?.surge_multiplier} />
          <div className={`surge-state-badge${result ? ` surge-${result.risk?.toLowerCase()}` : ''}`}>
            {result?.risk ?? 'Normal'} pressure
          </div>
          <p className="surge-rec">{result?.recommendation ?? 'Run an ETA scenario on the ETA Engine tab to calculate the current demand-supply state.'}</p>
          <button className="btn-primary" onClick={() => setPage(result ? 'ETA Engine' : 'ETA Engine')}>
            {result ? 'Tune scenario' : 'Go to ETA Engine'} <IconArrow s={15} />
          </button>
        </div>

        {/* Right column */}
        <div className="surge-right">
          {/* Formula */}
          <div className="panel surge-formula-panel">
            <div className="eyebrow">SIGNAL FORMULA</div>
            <h3>How the multiplier is calculated</h3>
            <div className="formula-list">
              <div className="formula-row">
                <b>Demand pressure</b>
                <code>sqrt(max(ratio − 3, 0)) × 0.28</code>
                <small>Activates when orders/rider exceeds 3.0</small>
              </div>
              <div className="formula-row">
                <b>Delay pressure</b>
                <code>max((ETA − 15) / 15, 0) × 0.35</code>
                <small>Activates when predicted ETA exceeds 15 min base</small>
              </div>
              <div className="formula-row">
                <b>Final signal</b>
                <code>clip(1.0 + demand + delay, 1.0, 2.5)</code>
                <small>Hard upper and lower bounds prevent runaway surge</small>
              </div>
            </div>
          </div>

          {/* Live metrics (shown only after prediction) */}
          {result && (
            <div className="panel slide-up">
              <div className="eyebrow" style={{ marginBottom: 14 }}>LIVE SCENARIO</div>
              <div className="two-kpi">
                <Kpi icon={IconBolt}  label="Surge"       value={result.surge_multiplier + '×'} sub="current signal"  />
                <Kpi icon={IconUsers} label="Demand ratio" value={result.supply_demand_ratio}    sub="orders per rider" />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
