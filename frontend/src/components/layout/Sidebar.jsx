// SwiftIQ — Sidebar navigation component
import React from 'react';
import { StatusDot } from '../common/UI.jsx';
import {
  IconGauge, IconClock, IconBolt, IconTruck,
  IconBarChart, IconBrain, IconInfo, IconX,
} from '../common/Icons.jsx';

const NAV_ITEMS = [
  { page: 'Dashboard',        Icon: IconGauge,    id: 'nav-dashboard'   },
  { page: 'ETA Engine',       Icon: IconClock,    id: 'nav-eta'         },
  { page: 'Surge',            Icon: IconBolt,     id: 'nav-surge'       },
  { page: 'Optimizer',        Icon: IconTruck,    id: 'nav-optimizer'   },
  { page: 'Analytics',        Icon: IconBarChart, id: 'nav-analytics'   },
  { page: 'Model',            Icon: IconBrain,    id: 'nav-model'       },
  { page: 'About',            Icon: IconInfo,     id: 'nav-about'       },
];

export function Sidebar({ page, setPage, health, meta, mobile, setMobile }) {
  const modelOk  = health?.model_loaded;
  const dataOk   = health?.dataset_loaded;
  const apiOk    = health?.status === 'ok';

  return (
    <aside className={`sidebar${mobile ? ' sidebar-open' : ''}`} aria-label="Main navigation">
      {/* Brand */}
      <div className="brand">
        <div className="logo-mark" aria-hidden="true">
          <span>SQ</span>
        </div>
        <div className="brand-text">
          <b>SwiftIQ</b>
          <span>DELIVERY INTELLIGENCE</span>
        </div>
        <button className="close-btn" onClick={() => setMobile(false)} aria-label="Close sidebar">
          <IconX s={18} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="nav-list" aria-label="Sections">
        {NAV_ITEMS.map(({ page: p, Icon, id }) => (
          <button
            key={p}
            id={id}
            className={`nav-item${page === p ? ' active' : ''}`}
            onClick={() => { setPage(p); setMobile(false); }}
            aria-current={page === p ? 'page' : undefined}
          >
            <Icon s={17} />
            <span>{p}</span>
            {page === p && <span className="nav-indicator" aria-hidden="true" />}
          </button>
        ))}
      </nav>

      {/* Status panel */}
      <div className="side-status" role="status" aria-label="System status">
        <div className="eyebrow" style={{ marginBottom: 12 }}>SYSTEM STATUS</div>
        <div className="status-row">
          <StatusDot ok={apiOk} />
          <span>API{apiOk ? '' : ' OFFLINE'}</span>
        </div>
        <div className="status-row">
          <StatusDot ok={modelOk} />
          <span>XGBoost model{modelOk ? '' : ' not loaded'}</span>
        </div>
        <div className="status-row">
          <StatusDot ok={dataOk} />
          <span>Dataset ({meta?.dataset_rows ? (meta.dataset_rows / 1000).toFixed(0) + 'K rows' : '—'})</span>
        </div>
      </div>

      <div className="side-footer">SwiftIQ · AI DELIVERY INTELLIGENCE</div>
    </aside>
  );
}
