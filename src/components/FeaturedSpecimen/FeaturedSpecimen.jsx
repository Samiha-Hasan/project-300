import React from 'react';
import './FeaturedSpecimen.css';

export default function FeaturedSpecimen({ item, isSaved, onToggleFavorite }) {
  const imageSrc = item?.image || '/images/index-01.jpg';
  const title = item?.name || 'OVERSIZED CHARCOAL OVERCOAT';
  const itemId = item?.id || '01';

  return (
    <div className="hero-featured-panel">
      <div className="featured-thumbnail-wrap">
        <img
          src={imageSrc}
          alt={title}
          className="featured-thumbnail-img"
        />
        <span className="featured-plate-tag">PLATE 01</span>
      </div>

      <div className="featured-details-col">
        <div className="featured-meta">
          <div className="featured-title-row">
            <span className="featured-badge">FEATURED SPECIMEN</span>
            <span className="featured-code">
              INDEX {itemId} // {title.toUpperCase()}
            </span>
          </div>

          {onToggleFavorite && (
            <button
              className={`featured-save-btn ${isSaved ? 'saved' : ''}`}
              onClick={() => onToggleFavorite(itemId)}
            >
              {isSaved ? '★ SAVED TO FAVORITES' : '+ SAVE TO FAVORITES'}
            </button>
          )}
        </div>

        <div className="featured-metrics">
          <div className="metric-box">
            <span className="metric-lbl">FABRIC WEIGHT</span>
            <span className="metric-val">
              {item?.specs?.weight?.toUpperCase() || '820 GSM HEAVY WOOL'}
            </span>
          </div>
          <div className="metric-box">
            <span className="metric-lbl">STRUCTURE</span>
            <span className="metric-val">
              {item?.specs?.structure?.toUpperCase() || 'UNSTRUCTURED SHOULDER'}
            </span>
          </div>
          <div className="metric-box">
            <span className="metric-lbl">RELEASE</span>
            <span className="metric-val">
              {item?.specs?.release?.toUpperCase() || 'LIMITED ARCHIVE RUN'}
            </span>
          </div>
        </div>

        <div className="scroll-indicator">[ SCROLL DOWN TO EXPLORE BY CATEGORY ]</div>
      </div>
    </div>
  );
}