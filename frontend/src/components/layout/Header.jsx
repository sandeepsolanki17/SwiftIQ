// SwiftIQ — Page Header component
import React from 'react';
import { IconMenu, IconWifi } from '../common/Icons.jsx';

export function Header({ page, health, setMobile }) {
  const connected = health?.status === 'ok';
  return (
    <header className="topbar" role="banner">
      <button className="hamb-btn" onClick={() => setMobile(true)} aria-label="Open navigation menu">
        <IconMenu s={20} />
      </button>

      <div className="topbar-title">
        <div className="eyebrow">SWIFTIQ / OPERATIONS</div>
        <h1>{page}</h1>
      </div>

      <div className={`api-badge ${connected ? 'connected' : 'offline'}`} role="status" aria-label={connected ? 'API connected' : 'API offline'}>
        <IconWifi s={13} />
        <span>{connected ? 'API CONNECTED' : 'API OFFLINE'}</span>
      </div>
    </header>
  );
}
