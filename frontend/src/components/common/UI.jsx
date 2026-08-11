// SwiftIQ — Reusable common components
import React from 'react';
import { IconCheck } from './Icons.jsx';

// ── KPI Card ─────────────────────────────────────────────────────────────────
export function Kpi({ icon: Icon, label, value, sub, tone = '', animate = true }) {
  return (
    <div className={`kpi${animate ? ' kpi-animate' : ''}`}>
      <div className="kpiicon"><Icon s={18} /></div>
      <span className="kpi-label">{label}</span>
      <strong className={`kpi-value ${tone}`}>{value}</strong>
      <small className="kpi-sub">{sub}</small>
    </div>
  );
}

// ── Form Field ───────────────────────────────────────────────────────────────
export function Field({ label, htmlFor, children }) {
  return (
    <label className="field" htmlFor={htmlFor}>
      <span>{label}</span>
      {children}
    </label>
  );
}

// ── Slider Field ─────────────────────────────────────────────────────────────
export function SliderField({ label, value, min, max, step, unit, onChange, id }) {
  return (
    <label className="slider" htmlFor={id}>
      <span>{label}<b>{value} {unit}</b></span>
      <input id={id} type="range" value={value} min={min} max={max} step={step}
        onChange={e => onChange(e.target.value)} aria-label={`${label}: ${value} ${unit}`} />
    </label>
  );
}

// ── Bar Row (horizontal bar chart row) ───────────────────────────────────────
export function BarRow({ label, value, maxValue = 35, suffix = 'm' }) {
  const pct = Math.min(100, (value / maxValue) * 100);
  return (
    <div className="barrow">
      <span>{label}</span>
      <div className="bar" role="progressbar" aria-valuenow={value} aria-valuemax={maxValue}>
        <i style={{ width: `${pct}%` }} />
      </div>
      <b>{value}{suffix}</b>
    </div>
  );
}

// ── Status Dot ───────────────────────────────────────────────────────────────
export function StatusDot({ ok, loading }) {
  const color = loading ? 'var(--muted)' : ok ? 'var(--green)' : 'var(--red)';
  const glow  = loading ? 'none' : `0 0 8px ${color}`;
  return <span className="status-dot" style={{ background: color, boxShadow: glow }} aria-hidden="true" />;
}

// ── Risk Badge ───────────────────────────────────────────────────────────────
export function RiskBadge({ risk }) {
  if (!risk) return null;
  return (
    <div className={`risk-badge risk-${risk.toLowerCase()}`} role="status" aria-label={`Risk level: ${risk}`}>
      <span className="risk-label">{risk}</span>
      <span className="risk-sub">risk</span>
    </div>
  );
}

// ── Eyebrow label ─────────────────────────────────────────────────────────────
export function Eyebrow({ children }) {
  return <div className="eyebrow" aria-label={children}>{children}</div>;
}

// ── Section Intro ─────────────────────────────────────────────────────────────
export function SectionIntro({ eyebrow, title, subtitle, action }) {
  return (
    <div className="section-intro">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

// ── Empty State ───────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, body }) {
  return (
    <div className="empty" role="status">
      <Icon s={34} />
      <h3>{title}</h3>
      {body && <p>{body}</p>}
    </div>
  );
}

// ── Chip (feature tag) ────────────────────────────────────────────────────────
export function Chip({ label }) {
  return <span className="chip" title={label}>{label}</span>;
}

// ── Success Icon ──────────────────────────────────────────────────────────────
export function SuccessIcon({ size = 40 }) {
  return <div className="success-icon" aria-hidden="true"><IconCheck s={size} /></div>;
}
