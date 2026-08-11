// SwiftIQ — Analytics page
import React, { useMemo } from 'react';
import { Kpi, BarRow, SectionIntro } from '../components/common/UI.jsx';
import { IconDatabase, IconClock, IconGauge, IconShield, IconMapPin, IconRain } from '../components/common/Icons.jsx';

// Inline bar chart for hourly ETA
function HourlyChart({ hourly }) {
  if (!hourly || hourly.length === 0) return null;
  const maxEta = Math.max(...hourly.map(h => h.avg_eta), 1);
  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <div className="panel-head">
        <div>
          <div className="eyebrow">HOURLY PATTERN</div>
          <h3>Average ETA by hour of day</h3>
        </div>
        <IconClock s={16} />
      </div>
      <div className="hourly-chart" role="img" aria-label="Hourly ETA distribution bar chart">
        {hourly.map(h => (
          <div key={h.hour_of_day} className="hour-col"
            title={`${String(h.hour_of_day).padStart(2,'0')}:00 — ${h.avg_eta} min avg, ${h.orders.toLocaleString()} orders`}>
            <div className="hour-fill" style={{ height: `${(h.avg_eta / maxEta) * 100}%` }} />
            <span className="hour-label">{h.hour_of_day}</span>
          </div>
        ))}
      </div>
      <div className="chart-hint">Hover bars for details · Taller = higher average ETA</div>
    </div>
  );
}

// Table-style stats
function StatsTable({ title, eyebrow, icon: Icon, rows, labelKey, valueKey, suffix }) {
  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <div className="eyebrow">{eyebrow}</div>
          <h3>{title}</h3>
        </div>
        {Icon && <Icon s={16} />}
      </div>
      {rows.map(r => (
        <BarRow key={r[labelKey]} label={r[labelKey]} value={r[valueKey]} maxValue={35} suffix={suffix} />
      ))}
    </div>
  );
}

export default function Analytics({ data }) {
  const cities  = useMemo(() => data?.cities   ?? [], [data]);
  const weather = useMemo(() => data?.weather  ?? [], [data]);
  const hourly  = useMemo(() => data?.hourly   ?? [], [data]);

  return (
    <section className="page-content fade-in">
      <SectionIntro
        eyebrow="HISTORICAL DATA"
        title="Network analytics"
        subtitle={`Aggregates computed live from the ${data?.orders?.toLocaleString() ?? '124,013'}-order synthetic operations dataset via the FastAPI analytics endpoint.`}
      />

      {/* KPI strip */}
      <div className="kpi-grid">
        <Kpi icon={IconDatabase} label="Total orders"  value={data?.orders?.toLocaleString() ?? '—'} sub="dataset records"   />
        <Kpi icon={IconClock}    label="Mean ETA"      value={data ? data.avg_eta + ' min' : '—'}    sub="all-time baseline" />
        <Kpi icon={IconGauge}    label="Median ETA"    value={data ? data.median_eta + ' min' : '—'} sub="50th percentile"   />
        <Kpi icon={IconShield}   label="Late rate"     value={data ? data.late_rate + '%' : '—'}     sub=">25 min" tone="warn" />
      </div>

      {/* City and weather comparison */}
      {(cities.length > 0 || weather.length > 0) && (
        <div className="two-col">
          {cities.length  > 0 && <StatsTable eyebrow="CITY COMPARISON"  title="Average ETA by city"    icon={IconMapPin} rows={cities}  labelKey="city"    valueKey="avg_eta" suffix=" min" />}
          {weather.length > 0 && <StatsTable eyebrow="WEATHER ANALYSIS" title="ETA impact of weather"  icon={IconRain}   rows={weather} labelKey="weather" valueKey="avg_eta" suffix=" min" />}
        </div>
      )}

      {/* Hourly chart */}
      <HourlyChart hourly={hourly} />

      {/* Offline state */}
      {!data && (
        <div className="panel empty-panel">
          <IconDatabase s={32} />
          <h3>Backend not connected</h3>
          <p>Start the FastAPI backend to load analytics from the live dataset.</p>
        </div>
      )}
    </section>
  );
}
