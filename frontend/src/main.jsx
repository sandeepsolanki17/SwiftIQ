// SwiftIQ — Application root
// Wires together layout, API service, and all pages.
import React, { useEffect, useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './services/api.js';
import { Sidebar } from './components/layout/Sidebar.jsx';
import { Header }  from './components/layout/Header.jsx';
import Dashboard       from './pages/Dashboard.jsx';
import ETAEngine       from './pages/ETAEngine.jsx';
import SurgeIntelligence from './pages/SurgeIntelligence.jsx';
import Optimizer       from './pages/Optimizer.jsx';
import Analytics       from './pages/Analytics.jsx';
import ModelInsights   from './pages/ModelInsights.jsx';
import About           from './pages/About.jsx';
import './styles/index.css';

// ── Default ETA form state ────────────────────────────────────────────────────
const ETA_DEFAULTS = {
  city: 'Ahmedabad', weather: 'Clear', dow: 'Friday',
  distance_km: 2.5, hour_of_day: 13, is_weekend: false, festival_flag: false,
  traffic_proxy: 0.9, order_density_2km: 8, rider_availability: 10,
  hist_avg_delivery_time_zone: 18,
};
const OPT_DEFAULTS = {
  orders: 20, riders: 12, avg_distance_km: 2.5,
  traffic_proxy: 0.9, rider_availability: 10, order_density_2km: 8, seed: 42,
};

function App() {
  // ── App-level state ─────────────────────────────────────────────────────────
  const [page,      setPage]      = useState('Dashboard');
  const [mobile,    setMobile]    = useState(false);
  const [health,    setHealth]    = useState(null);
  const [meta,      setMeta]      = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [form,      setForm]      = useState(ETA_DEFAULTS);
  const [result,    setResult]    = useState(null);
  const [opt,       setOpt]       = useState(OPT_DEFAULTS);
  const [optResult, setOptResult] = useState(null);
  const [loading,   setLoading]   = useState(false);

  // ── Bootstrap: load metadata, health, analytics once ──────────────────────
  useEffect(() => {
    Promise.all([api.metadata(), api.health(), api.analytics()])
      .then(([m, h, a]) => { setMeta(m); setHealth(h); setAnalytics(a); })
      .catch(() => {
        setHealth({ status: 'error', model_loaded: false, dataset_loaded: false });
      });
  }, []);

  // ── ETA prediction ─────────────────────────────────────────────────────────
  const predict = useCallback(async () => {
    setLoading(true);
    try {
      const body = { ...form, is_weekend: form.dow === 'Saturday' || form.dow === 'Sunday' };
      const res  = await api.predict(body);
      setResult(res);
    } catch (err) {
      alert('Prediction failed: ' + err.message + '\n\nMake sure the FastAPI backend is running on port 8000.');
    } finally {
      setLoading(false);
    }
  }, [form]);

  // ── Rider optimization ─────────────────────────────────────────────────────
  const optimize = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.optimize(opt);
      setOptResult(res);
    } catch (err) {
      alert('Optimization failed: ' + err.message + '\n\nMake sure the FastAPI backend is running on port 8000.');
    } finally {
      setLoading(false);
    }
  }, [opt]);

  // ── Page title sync ────────────────────────────────────────────────────────
  useEffect(() => {
    document.title = `${page} — SwiftIQ`;
  }, [page]);

  // ── Page renderer ──────────────────────────────────────────────────────────
  function renderPage() {
    switch (page) {
      case 'Dashboard':  return <Dashboard analytics={analytics} meta={meta} health={health} go={setPage} />;
      case 'ETA Engine': return <ETAEngine form={form} setForm={setForm} meta={meta} predict={predict} loading={loading} result={result} />;
      case 'Surge':      return <SurgeIntelligence result={result} setPage={setPage} />;
      case 'Optimizer':  return <Optimizer opt={opt} setOpt={setOpt} run={optimize} loading={loading} result={optResult} />;
      case 'Analytics':  return <Analytics data={analytics} />;
      case 'Model':      return <ModelInsights meta={meta} health={health} />;
      case 'About':      return <About />;
      default:           return <Dashboard analytics={analytics} meta={meta} health={health} go={setPage} />;
    }
  }

  return (
    <div className="app-shell">
      <Sidebar page={page} setPage={setPage} health={health} meta={meta} mobile={mobile} setMobile={setMobile} />
      <div className="main-area">
        <Header page={page} health={health} setMobile={setMobile} />
        <div className="page-container" key={page}>
          {renderPage()}
        </div>
      </div>
      {/* Mobile overlay */}
      {mobile && <div className="overlay" onClick={() => setMobile(false)} aria-hidden="true" />}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
