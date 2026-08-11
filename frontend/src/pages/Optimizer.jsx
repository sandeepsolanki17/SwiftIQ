// SwiftIQ — Rider Optimizer page
import React from 'react';
import { SliderField, SectionIntro, SuccessIcon, EmptyState } from '../components/common/UI.jsx';
import { IconTruck, IconRefresh, IconArrow } from '../components/common/Icons.jsx';

const OPT_DEFAULTS = {
  orders: 20, riders: 12, avg_distance_km: 2.5,
  traffic_proxy: 0.9, rider_availability: 10, order_density_2km: 8, seed: 42,
};

function OptResult({ result }) {
  if (!result) {
    return (
      <EmptyState icon={IconTruck} title="Ready for a dispatch batch"
        body="Configure a zone snapshot and run the optimizer to compare naive FCFS dispatch against the optimal one-to-one assignment." />
    );
  }
  return (
    <div className="opt-result slide-up">
      <SuccessIcon size={38} />
      <div className="eyebrow" style={{ margin: '8px 0 4px' }}>OPTIMIZATION COMPLETE</div>

      <div className="improvement-hero">
        <span className="improve-num">{result.improvement_pct}</span>
        <span className="improve-pct">%</span>
      </div>
      <h3>dispatch time improvement</h3>
      <p style={{ color: 'var(--muted)', fontSize: 12, marginTop: 6 }}>
        {result.assignments} one-to-one assignments evaluated across {result.orders} orders and {result.riders} riders.
      </p>

      {/* Comparison */}
      <div className="opt-compare">
        <div className="opt-col naive">
          <div className="eyebrow">NAIVE FCFS</div>
          <div className="opt-time">{result.naive_total_minutes}<small> min</small></div>
          <p>First-come-first-served</p>
        </div>
        <div className="opt-arrow" aria-hidden="true"><IconArrow s={22} /></div>
        <div className="opt-col optimized">
          <div className="eyebrow">OPTIMIZED</div>
          <div className="opt-time opt-time-good">{result.optimized_total_minutes}<small> min</small></div>
          <p>Linear assignment</p>
        </div>
      </div>

      <p style={{ fontSize: 11, color: '#606975', marginTop: 14 }}>{result.message}</p>
    </div>
  );
}

export default function Optimizer({ opt, setOpt, run, loading, result }) {
  const set = (k, v) => setOpt(prev => ({ ...prev, [k]: +v }));

  return (
    <section className="page-content fade-in">
      <SectionIntro
        eyebrow="DISPATCH OPTIMIZATION"
        title="Rider allocation optimizer"
        subtitle="Benchmark the Hungarian algorithm (scipy.optimize.linear_sum_assignment) against naive FCFS dispatch using the same operational framing as the original notebook."
      />

      <div className="engine-grid">
        <div className="panel form-panel">
          <SliderField id="sl-orders"  label="Pending orders"   value={opt.orders}           min="2"   max="100" step="1"    unit="orders" onChange={v => set('orders', v)} />
          <SliderField id="sl-o-riders" label="Available riders" value={opt.riders}          min="1"   max="100" step="1"    unit="riders" onChange={v => set('riders', v)} />
          <SliderField id="sl-o-dist"  label="Average distance" value={opt.avg_distance_km}  min="0.2" max="8"   step="0.1"  unit="km"     onChange={v => set('avg_distance_km', v)} />
          <SliderField id="sl-o-traf"  label="Traffic index"    value={opt.traffic_proxy}    min="0.2" max="2.2" step="0.05" unit="index"  onChange={v => set('traffic_proxy', v)} />
          <SliderField id="sl-o-dem"   label="Zone demand"      value={opt.order_density_2km} min="0"  max="60"  step="1"    unit="orders" onChange={v => set('order_density_2km', v)} />

          <button id="optimize-btn" className="btn-primary wide" onClick={run} disabled={loading}
            aria-busy={loading} aria-label="Run optimization">
            {loading
              ? <><IconRefresh s={14} className="spin" /> Optimizing…</>
              : <><IconTruck s={16} /> Run allocation</>
            }
          </button>

          <button className="btn-ghost" style={{ marginTop: 10 }} onClick={() => setOpt(OPT_DEFAULTS)}>Reset defaults</button>
        </div>

        <div className="panel empty-panel"><OptResult result={result} /></div>
      </div>
    </section>
  );
}
