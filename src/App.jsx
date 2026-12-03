import React, { useState, useEffect } from 'react';
import './App.css';
import { INITIAL_ARCHIVE, CATEGORIES } from './data/archiveData';
import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import ArchiveSection from './components/ArchiveSection/ArchiveSection';

export default function App() {
  const [items, setItems] = useState(INITIAL_ARCHIVE);
  const [connected, setConnected] = useState(false);
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const local = localStorage.getItem('capsule_saved_ids');
      return local ? JSON.parse(local) : [];
    } catch {
      return [];
    }
  });
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  // Sync catalog and saved favorites from Express backend
  useEffect(() => {
    fetch('http://localhost:5000/api/items')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setItems(data);
          setConnected(true);
        }
      })
      .catch((err) => {
        console.error('Backend fetch error:', err);
        setConnected(false);
      });

    fetch('http://localhost:5000/api/favorites')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.favorites)) {
          const ids = data.favorites.map((f) => f.garmentId);
          setSavedIds(ids);
          localStorage.setItem('capsule_saved_ids', JSON.stringify(ids));
        }
      })
      .catch(() => {});
  }, []);

  // Toggle favorite on server (with optimistic UI & localStorage persistence)
  const handleToggleFavorite = async (garmentId) => {
    const isAlreadySaved = savedIds.includes(garmentId);
    const optimisticIds = isAlreadySaved
      ? savedIds.filter((id) => id !== garmentId)
      : [...savedIds, garmentId];

    setSavedIds(optimisticIds);
    localStorage.setItem('capsule_saved_ids', JSON.stringify(optimisticIds));

    try {
      const res = await fetch('http://localhost:5000/api/favorites/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ garmentId })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.savedIds)) {
          setSavedIds(data.savedIds);
          localStorage.setItem('capsule_saved_ids', JSON.stringify(data.savedIds));
        }
      }
    } catch (err) {
      console.warn('Offline mode: favorite saved locally.', err);
    }
  };

  const scrollToSection = (id) => {
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const savedItems = items.filter((item) => savedIds.includes(item.id));

  return (
    <div className="slide-container">
      <Navbar
        connected={connected}
        savedCount={savedIds.length}
        showSavedOnly={showSavedOnly}
        onToggleSavedView={() => {
          setShowSavedOnly((prev) => !prev);
          setTimeout(() => scrollToSection('archive-start'), 60);
        }}
      />

      <Hero
        categories={CATEGORIES}
        featuredItem={items[0]}
        isSaved={savedIds.includes(items[0]?.id)}
        onToggleFavorite={handleToggleFavorite}
        onScrollToSection={(id) => {
          setShowSavedOnly(false);
          setTimeout(() => scrollToSection(id), 50);
        }}
      />

      <div id="archive-start">
        {showSavedOnly ? (
          <ArchiveSection
            category="SAVED LOOKBOOK"
            badgeText={`BOOKMARKED SPECIMENS (${savedItems.length})`}
            items={savedItems}
            savedIds={savedIds}
            onToggleFavorite={handleToggleFavorite}
            emptyMessage="No pieces bookmarked yet. Click '+ SAVE LOOK' on any garment card to curate your personal capsule."
            onBackToTop={() => scrollToSection('hero')}
          />
        ) : (
          CATEGORIES.map((category) => {
            const categoryItems = items.filter(
              (item) => item.category.toLowerCase() === category.toLowerCase()
            );

            return (
              <ArchiveSection
                key={category}
                category={category}
                items={categoryItems}
                savedIds={savedIds}
                onToggleFavorite={handleToggleFavorite}
                onBackToTop={() => scrollToSection('hero')}
              />
            );
          })
        )}
      </div>
    </div>
  );
}