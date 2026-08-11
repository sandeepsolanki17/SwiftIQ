// SwiftIQ — Model Insights page
import React from 'react';
import { Chip, Kpi, SectionIntro } from '../components/common/UI.jsx';
import { IconBrain, IconSliders, IconDatabase, IconCheck, IconBarChart, IconArrow } from '../components/common/Icons.jsx';

const EVAL_METRICS = [
  { name: 'Mean Absolute Error',    value: '2.213 min', note: 'MAE on held-out test split'              },
  { name: '±3 min accuracy',        value: '85.9%',     note: 'Predictions within ±3 min of actual'    },
  { name: 'Late rate (>25 min)',     value: '28.86%',    note: 'Original project training report'       },
  { name: 'Dispatcher improvement', value: '~9.9%',     note: 'Vs naive FCFS baseline (original run)' },
];

const XGBOOST_PARAMS = [
  { k: 'n_estimators',    v: '400'  },
  { k: 'max_depth',       v: '6'    },
  { k: 'learning_rate',   v: '0.05' },
  { k: 'subsample',       v: '0.85' },
  { k: 'colsample_bytree',v: '0.85' },
  { k: 'reg_lambda',      v: '1.5'  },
];

export default function ModelInsights({ meta, health }) {
  const features = meta?.features ?? [];

  return (
    <section className="page-content fade-in">
      <SectionIntro
        eyebrow="MODEL GOVERNANCE"
        title="ML model & system"
        subtitle="Transparent view of the XGBoost artifact, feature contract, and evaluation results powering SwiftIQ."
      />

      {/* Status strip */}
      <div className="kpi-grid">
        <Kpi icon={IconBrain}    label="Model type"    value="XGBoost"                              sub="gradient boosted regressor" />
        <Kpi icon={IconSliders}  label="Features"      value={features.length || 24}                sub="production inputs"          />
        <Kpi icon={IconDatabase} label="Training data" value={meta?.dataset_rows?.toLocaleString() ?? '—'} sub="delivery records"   />
        <Kpi icon={IconCheck}    label="API status"    value={health?.status === 'ok' ? 'Healthy' : 'Offline'} sub="FastAPI backend" />
      </div>

      {/* Evaluation metrics */}
      <div className="panel" style={{ marginBottom: 12 }}>
        <div className="panel-head">
          <div>
            <div className="eyebrow">MODEL EVALUATION</div>
            <h3>Performance on held-out test split</h3>
          </div>
          <IconBarChart s={16} />
        </div>
        <div className="metrics-grid">
          {EVAL_METRICS.map(m => (
            <div key={m.name} className="metric-card">
              <div className="metric-val">{m.value}</div>
              <div className="metric-name">{m.name}</div>
              <div className="metric-note">{m.note}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Hyperparameters */}
      <div className="panel" style={{ marginBottom: 12 }}>
        <div className="eyebrow" style={{ marginBottom: 14 }}>HYPERPARAMETERS</div>
        <div className="param-grid">
          {XGBOOST_PARAMS.map(p => (
            <div key={p.k} className="param-row">
              <span className="param-key">{p.k}</span>
              <span className="param-val">{p.v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Feature contract */}
      <div className="panel" style={{ marginBottom: 12 }}>
        <div className="panel-head">
          <div>
            <div className="eyebrow">FEATURE CONTRACT</div>
            <h3>Production feature vector ({features.length || 24} features)</h3>
          </div>
        </div>
        <div className="chips-wrap">
          {features.map(f => <Chip key={f} label={f} />)}
        </div>
      </div>

      {/* Architecture */}
      <div className="panel">
        <div className="eyebrow" style={{ marginBottom: 12 }}>DATA FLOW ARCHITECTURE</div>
        <div className="arch-flow">
          {['React Dashboard', 'FastAPI Service', 'Feature Engineering', 'XGBoost Artifact', 'JSON Response'].map((step, i, arr) => (
            <React.Fragment key={step}>
              <span className="arch-step">{step}</span>
              {i < arr.length - 1 && <IconArrow s={14} />}
            </React.Fragment>
          ))}
        </div>

        <div style={{ marginTop: 24 }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>WHY XGBOOST?</div>
          <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.7, margin: 0 }}>
            XGBoost handles mixed numeric/categorical features efficiently, is robust to outliers and
            non-linear feature interactions (e.g. traffic × distance), requires no feature scaling, and
            achieves excellent accuracy on tabular data with minimal tuning — making it the natural
            choice for real-time ETA prediction in quick-commerce logistics.
          </p>
        </div>
      </div>
    </section>
  );
}
