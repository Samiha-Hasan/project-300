import React from 'react';
import './Hero.css';
import FeaturedSpecimen from '../FeaturedSpecimen/FeaturedSpecimen';

export default function Hero({
  categories,
  featuredItem,
  isSaved,
  onToggleFavorite,
  onScrollToSection
}) {
  return (
    <section className="hero-slide" id="hero">
      <div className="hero-meta-bar">
        <span>SYS_VER // 2.6.4</span>
        <span>|</span>
        <span>EDITION // MONOCHROME</span>
        <span>|</span>
        <span>REGION // TYO_STUDIO</span>
      </div>

      <div className="hero-center-group">
        <h1 className="hero-title">
          CAPSULE <span className="highlight-champagne">STUDIO</span>
        </h1>
        <p className="hero-subtitle">
          An architectural wardrobe index exploring proportion, monochrome tones, and brutalist tailoring aesthetics.
        </p>

        <div className="category-jump-nav">
          {categories.map((cat) => (
            <button
              key={cat}
              className="jump-btn"
              onClick={() => onScrollToSection(cat.toLowerCase())}
            >
              EXPLORE {cat.toUpperCase()} ↓
            </button>
          ))}
        </div>
      </div>

      {/* FeaturedSpecimen with Editorial Portrait */}
      <FeaturedSpecimen
        item={featuredItem}
        isSaved={isSaved}
        onToggleFavorite={onToggleFavorite}
      />
    </section>
  );
}