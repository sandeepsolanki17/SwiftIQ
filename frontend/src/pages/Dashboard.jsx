// SwiftIQ — Dashboard (Overview) page
import React, { useMemo } from 'react';
import { Kpi, BarRow, Eyebrow } from '../components/common/UI.jsx';
import {
  IconDatabase, IconClock, IconShield, IconRoute,
  IconBolt, IconSliders, IconArrow, IconMapPin, IconRain,
} from '../components/common/Icons.jsx';

function FlowStep({ num, title, body }) {
  return (
    <div className="flow-step">
      <div className="flow-num">{num}</div>
      <div>
        <strong>{title}</strong>
        <p>{body}</p>
      </div>
    </div>
  );
}

export default function Dashboard({ analytics, meta, health, go }) {
  const cityStats    = useMemo(() => analytics?.cities    ?? [], [analytics]);
  const weatherStats = useMemo(() => analytics?.weather   ?? [], [analytics]);

  return (
    <section className="page-content fade-in">
      {/* Hero */}
      <div className="hero">
        <div className="hero-text">
          <Eyebrow>AI-POWERED DECISION INTELLIGENCE</Eyebrow>
          <h2>Predict the delivery.<br /><em>Act before it slips.</em></h2>
          <p>
            SwiftIQ connects ETA forecasting, surge signals, and rider allocation
            into one real-time operations intelligence platform — built on a trained
            XGBoost model over 124,013 synthetic delivery records.
          </p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => go('ETA Engine')}>
              Open ETA Engine <IconArrow s={16} />
            </button>
            <button className="btn-secondary" onClick={() => go('About')}>
              Learn more
            </button>
          </div>
        </div>
        <div className="hero-orb" aria-hidden="true">
          <div className="orb-ring">
            <div className="orb-core">
              <IconClock s={30} />
              <b>LIVE</b>
              <span>ETA CORE</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI strip */}
      <div className="kpi-grid">
        <Kpi icon={IconDatabase} label="Orders modelled"   value={analytics ? analytics.orders.toLocaleString() : '—'} sub="synthetic delivery records" />
        <Kpi icon={IconClock}    label="Average ETA"       value={analytics ? analytics.avg_eta + ' min' : '—'}        sub="historical baseline"         />
        <Kpi icon={IconShield}   label="Late delivery rate" value={analytics ? analytics.late_rate + '%' : '—'}        sub=">25 min SLA" tone="warn"     />
        <Kpi icon={IconRoute}    label="Average distance"  value={analytics ? analytics.avg_distance + ' km' : '—'}    sub="per delivery"                />
        <Kpi icon={IconBolt}     label="Surge signal"      value={analytics ? '1.00 – 2.50×' : '—'}                   sub="bounded range"               />
        <Kpi icon={IconSliders}  label="Model features"    value={meta?.features?.length ?? 24}                        sub="production inputs"           />
      </div>

      {/* Charts row */}
      <div className="two-col">
        <div className="panel">
          <div className="panel-head">
            <div>
              <Eyebrow>NETWORK PULSE</Eyebrow>
              <h3>City ETA comparison</h3>
            </div>
            <IconMapPin s={17} />
          </div>
          {cityStats.length > 0
            ? cityStats.map(c => <BarRow key={c.city} label={c.city} value={c.avg_eta} maxValue={35} suffix=" min" />)
            : <div className="loading-rows"><div /><div /><div /><div /></div>
          }
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <Eyebrow>WEATHER IMPACT</Eyebrow>
              <h3>ETA by weather condition</h3>
            </div>
            <IconRain s={17} />
          </div>
          {weatherStats.length > 0
            ? weatherStats.map(w => <BarRow key={w.weather} label={w.weather} value={w.avg_eta} maxValue={35} suffix=" min" />)
            : <div className="loading-rows"><div /><div /><div /><div /></div>
          }
        </div>
      </div>

      {/* System flow */}
      <div className="panel narrative-panel">
        <Eyebrow>HOW SWIFTIQ WORKS</Eyebrow>
        <h3>From signal to action</h3>
        <div className="flow-steps">
          <FlowStep num="01" title="Forecast" body="XGBoost predicts delivery time from 24 engineered features including distance, demand density, weather, and historical zone baselines." />
          <FlowStep num="02" title="Sense pressure" body="Supply/demand imbalance and predicted delay are combined into a bounded surge signal (1.00× – 2.50×)." />
          <FlowStep num="03" title="Rebalance" body="Linear assignment (SciPy) allocates available riders to pending orders to minimise total dispatch time." />
          <FlowStep num="04" title="Visualise" body="The React dashboard exposes real-time scenario simulation, historical analytics, and model transparency." />
        </div>
      </div>
    </section>
  );
}
