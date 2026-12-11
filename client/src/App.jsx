import React, { useState, useEffect } from 'react';
import './App.css';
import { INITIAL_ARCHIVE, CATEGORIES } from './data/archiveData';
import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import ArchiveSection from './components/ArchiveSection/ArchiveSection';
import StudioModules from './components/StudioModules';

const API = 'http://localhost:5000';

export default function App() {
  const [items, setItems] = useState(INITIAL_ARCHIVE);
  const [connected, setConnected] = useState(false);
  const [token, setToken] = useState(() => localStorage.getItem('capsule_token') || '');
  const [user, setUser] = useState(null);
  const [savedIds, setSavedIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('capsule_saved_ids')) || []; } catch { return []; }
  });
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/items`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (Array.isArray(d) && d.length) {
          const merged = d.map((item, idx) => {
            const local = INITIAL_ARCHIVE.find((x) => x.id === item.id || x.name === item.name) || INITIAL_ARCHIVE[idx];
            return { ...local, ...item, image: item.image || local?.image };
          });
          setItems(merged);
          setConnected(true);
        }
      })
      .catch(() => setConnected(false));

    if (!token) {
      fetch(`${API}/api/favorites`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.favorites) {
            const ids = d.favorites.map((f) => f.garmentId);
            setSavedIds(ids);
            localStorage.setItem('capsule_saved_ids', JSON.stringify(ids));
          }
        })
        .catch(() => {});
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setUser(d.user);
        if (Array.isArray(d.user.savedLooks)) setSavedIds(d.user.savedLooks);
      })
      .catch(() => { localStorage.removeItem('capsule_token'); setToken(''); setUser(null); });
  }, [token]);

  const handleAuthSuccess = (newToken, nextUser) => {
    localStorage.setItem('capsule_token', newToken);
    setToken(newToken);
    setUser(nextUser);
    if (Array.isArray(nextUser?.savedLooks)) setSavedIds(nextUser.savedLooks);
  };

  const handleLogout = () => {
    localStorage.removeItem('capsule_token');
    setToken('');
    setUser(null);
  };

  const handleToggleFavorite = async (garmentId) => {
    const next = savedIds.includes(garmentId) ? savedIds.filter((id) => id !== garmentId) : [...savedIds, garmentId];
    setSavedIds(next);
    localStorage.setItem('capsule_saved_ids', JSON.stringify(next));

    try {
      if (token) {
        const r = await fetch(`${API}/api/users/saved-looks/toggle`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ lookId: garmentId })
        });
        if (r.ok) { const d = await r.json(); setSavedIds(d.savedLooks); setUser(d.user); }
      } else {
        const r = await fetch(`${API}/api/favorites/toggle`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ garmentId })
        });
        if (r.ok) { const d = await r.json(); setSavedIds(d.savedIds); localStorage.setItem('capsule_saved_ids', JSON.stringify(d.savedIds)); }
      }
    } catch {}
  };

  const scrollToSection = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const savedItems = items.filter((item) => savedIds.includes(item.id));

  return (
    <div className="slide-container">
      <Navbar
        connected={connected}
        savedCount={savedIds.length}
        showSavedOnly={showSavedOnly}
        onToggleSavedView={() => { setShowSavedOnly((p) => !p); setTimeout(() => scrollToSection('archive-start'), 60); }}
      />
      <Hero
        categories={CATEGORIES}
        featuredItem={items[0]}
        isSaved={savedIds.includes(items[0]?.id)}
        onToggleFavorite={handleToggleFavorite}
        onScrollToSection={(id) => { setShowSavedOnly(false); setTimeout(() => scrollToSection(id), 50); }}
      />
      <div id="archive-start">
        {showSavedOnly ? (
          <ArchiveSection
            category="SAVED LOOKBOOK"
            badgeText={`BOOKMARKED SPECIMENS (${savedItems.length})`}
            items={savedItems}
            savedIds={savedIds}
            onToggleFavorite={handleToggleFavorite}
            emptyMessage="No pieces bookmarked yet."
            onBackToTop={() => scrollToSection('hero')}
          />
        ) : (
          CATEGORIES.map((category) => (
            <ArchiveSection
              key={category}
              category={category}
              items={items.filter((item) => item.category.toLowerCase() === category.toLowerCase())}
              savedIds={savedIds}
              onToggleFavorite={handleToggleFavorite}
              onBackToTop={() => scrollToSection('hero')}
            />
          ))
        )}
      </div>
      <StudioModules
        items={items}
        savedIds={savedIds}
        user={user}
        token={token}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
        onSaveLook={handleToggleFavorite}
      />
    </div>
  );
}