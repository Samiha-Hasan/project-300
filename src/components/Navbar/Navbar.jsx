import React from 'react';
import './Navbar.css';

export default function Navbar({
  connected,
  savedCount = 0,
  showSavedOnly = false,
  onToggleSavedView
}) {
  return (
    <header className="top-nav">
      <div className="brand-mark">
        <span className={`dot-indicator ${connected ? 'live' : 'standby'}`}></span>
        <span>ONLINE ARCHIVE</span>
      </div>

      <div className="nav-right-group">
        <button
          className={`nav-saved-btn ${showSavedOnly ? 'active' : ''}`}
          onClick={onToggleSavedView}
        >
          {showSavedOnly ? '← ALL ARCHIVE' : `★ SAVED LOOKS [${savedCount}]`}
        </button>

        <div className="nav-metric">
          STATUS: {connected ? 'SERVER_SYNCED [PORT 5000]' : 'OFFLINE_CACHE [STANDBY]'}
        </div>
      </div>
    </header>
  );
}