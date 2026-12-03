import React from 'react';
import './ArchiveSection.css';

export default function ArchiveSection({
  category,
  badgeText = 'ARCHIVE COLLECTION',
  items,
  savedIds = [],
  onToggleFavorite,
  emptyMessage,
  onBackToTop
}) {
  return (
    <section className="category-slide" id={category.toLowerCase().replace(/\s+/g, '-')}>
      <div className="slide-header">
        <div className="slide-category-title">
          <h2>{category.toUpperCase()}</h2>
          <span className="cat-badge">{badgeText}</span>
        </div>
        <button className="back-to-top" onClick={onBackToTop}>
          ↑ BACK TO TOP
        </button>
      </div>

      {items.length === 0 && emptyMessage ? (
        <div className="empty-archive-state">{emptyMessage}</div>
      ) : (
        <div className="wardrobe-grid">
          {items.map((item, index) => {
            const isSaved = savedIds.includes(item.id);
            return (
              <article key={item.id || index} className="garment-card">
                <div className="garment-media">
                  <img
                    src={item.image || `/images/index-0${(index % 4) + 1}.jpg`}
                    alt={item.name}
                    className="garment-photo"
                    loading="lazy"
                  />
                  <div className="media-overlay-top">
                    <span className="card-index-badge">
                      0{index + 1} // PLATE_{item.id}
                    </span>
                    <button
                      className={`save-favorite-btn ${isSaved ? 'saved' : ''}`}
                      onClick={() => onToggleFavorite && onToggleFavorite(item.id)}
                      aria-label={isSaved ? 'Remove from favorites' : 'Save to favorites'}
                    >
                      {isSaved ? '★ SAVED' : '+ SAVE LOOK'}
                    </button>
                  </div>
                </div>

                <div className="garment-body">
                  <div className="card-header">
                    <span className="category-pill">{item.category}</span>
                    <span className="season-pill">{item.season || 'SS_26'}</span>
                  </div>

                  <h3 className="garment-name">{item.name}</h3>
                  <p className="garment-silhouette">
                    {item.silhouette || 'Tailored Structural Silhouette'}
                  </p>

                  {item.specs && (
                    <div className="garment-fabric-note">
                      <span>{item.specs.weight}</span>
                      <span>•</span>
                      <span>{item.specs.structure}</span>
                    </div>
                  )}

                  <div className="card-specs">
                    <div className="spec-label">
                      <span>TONE SPECTRUM</span>
                      <span className="spec-value">{item.tone || 'Monochrome'}</span>
                    </div>
                    <div className="spec-label" style={{ textAlign: 'right' }}>
                      <span>ITEM CODE</span>
                      <span className="spec-value">CS-2026-#{item.id}</span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}