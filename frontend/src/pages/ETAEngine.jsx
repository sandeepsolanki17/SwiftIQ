// SwiftIQ — ETA Engine page
import React from 'react';
import { Field, SliderField, RiskBadge, Kpi, SectionIntro, EmptyState } from '../components/common/UI.jsx';
import { IconPlay, IconRefresh, IconBolt, IconUsers, IconSliders, IconBrain } from '../components/common/Icons.jsx';

const DEFAULTS = {
  city: 'Ahmedabad', weather: 'Clear', dow: 'Friday',
  distance_km: 2.5, hour_of_day: 13, is_weekend: false, festival_flag: false,
  traffic_proxy: 0.9, order_density_2km: 8, rider_availability: 10,
  hist_avg_delivery_time_zone: 18,
};

function PredictionResult({ result }) {
  if (!result) {
    return (
      <EmptyState icon={IconBrain} title="Awaiting prediction"
        body="Configure a delivery scenario and click Predict ETA & Surge to run the XGBoost model through the FastAPI backend." />
    );
  }

  return (
    <div className="result-card slide-up">
      {/* Hero row */}
      <div className="result-hero">
        <div>
          <div className="eyebrow">MODEL OUTPUT</div>
          <div className="result-eta">
            {result.eta_minutes}
            <span className="eta-unit"> min</span>
          </div>
          <p className="result-label">Predicted delivery time</p>
        </div>
        <RiskBadge risk={result.risk} />
      </div>

      {/* Metrics */}
      <div className="result-metrics">
        <Kpi icon={IconBolt}  label="Surge multiplier" value={result.surge_multiplier + '×'} sub="bounded 1.0×–2.5×" />
        <Kpi icon={IconUsers} label="Supply / demand"  value={result.supply_demand_ratio}     sub="orders per rider"  />
      </div>

      {/* Recommendation */}
      <div className="panel recommendation-panel">
        <div className="eyebrow">OPERATIONAL RECOMMENDATION</div>
        <p>{result.recommendation}</p>
      </div>

      {/* Drivers */}
      <div className="panel">
        <div className="panel-head">
          <h3>Prediction drivers</h3>
          <IconSliders s={16} />
        </div>
        {result.drivers.map(d => (
          <div className="driver-row" key={d.name}>
            <span className="driver-name">{d.name}</span>
            <b className="driver-val">{d.value}</b>
            <div className="driver-bar">
              <div className="driver-fill" style={{ width: d.score + '%' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ETAEngine({ form, setForm, meta, predict, loading, result }) {
  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <section className="page-content fade-in">
      <SectionIntro
        eyebrow="SCENARIO BUILDER"
        title="ETA prediction engine"
        subtitle="Configure delivery conditions and run the XGBoost model through the FastAPI backend in real time."
        action={
          <button className="btn-secondary" onClick={() => setForm(DEFAULTS)} aria-label="Reset form to defaults">
            <IconRefresh s={14} /> Reset
          </button>
        }
      />

      <div className="engine-grid">
        {/* Form panel */}
        <div className="panel form-panel">
          <div className="form-grid">
            <Field label="City" htmlFor="sel-city">
              <select id="sel-city" value={form.city} onChange={e => set('city', e.target.value)}>
                {meta?.cities?.map(x => <option key={x}>{x}</option>)}
              </select>
            </Field>
            <Field label="Weather" htmlFor="sel-weather">
              <select id="sel-weather" value={form.weather} onChange={e => set('weather', e.target.value)}>
                {meta?.weather?.map(x => <option key={x}>{x}</option>)}
              </select>
            </Field>
            <Field label="Day of week" htmlFor="sel-day">
              <select id="sel-day" value={form.dow} onChange={e => set('dow', e.target.value)}>
                {meta?.days?.map(x => <option key={x}>{x}</option>)}
              </select>
            </Field>
            <Field label="Hour (0–23)" htmlFor="inp-hour">
              <input id="inp-hour" type="number" min="0" max="23" value={form.hour_of_day}
                onChange={e => set('hour_of_day', Math.max(0, Math.min(23, +e.target.value)))} />
            </Field>

            <SliderField id="sl-dist"    label="Distance"        value={form.distance_km}                 min="0.2" max="8"    step="0.1"  unit="km"     onChange={v => set('distance_km', +v)} />
            <SliderField id="sl-traffic" label="Traffic index"   value={form.traffic_proxy}               min="0.2" max="2.2"  step="0.05" unit="index"  onChange={v => set('traffic_proxy', +v)} />
            <SliderField id="sl-demand"  label="Demand / 2 km"  value={form.order_density_2km}           min="0"   max="60"   step="1"    unit="orders" onChange={v => set('order_density_2km', +v)} />
            <SliderField id="sl-riders"  label="Riders available" value={form.rider_availability}        min="1"   max="40"   step="1"    unit="riders" onChange={v => set('rider_availability', +v)} />
            <SliderField id="sl-hist"    label="Zone history"   value={form.hist_avg_delivery_time_zone} min="8"   max="45"   step="0.5"  unit="min"    onChange={v => set('hist_avg_delivery_time_zone', +v)} />
          </div>

          <label className="checkbox-row">
            <input id="chk-festival" type="checkbox" checked={form.festival_flag}
              onChange={e => set('festival_flag', e.target.checked)} />
            <span>Festival / high-demand day</span>
          </label>

          <button id="predict-btn" className="btn-primary wide" onClick={predict} disabled={loading}
            aria-busy={loading} aria-label="Predict ETA and surge">
            {loading
              ? <><IconRefresh s={15} className="spin" /> Running model…</>
              : <><IconPlay s={16} /> Predict ETA &amp; Surge</>
            }
          </button>
        </div>

        {/* Result panel */}
        <PredictionResult result={result} />
      </div>
    </section>
  );
}
