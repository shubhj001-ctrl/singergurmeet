import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Maximize2,
  X,
} from 'lucide-react';
import {
  GALLERY_CATEGORIES,
  GALLERY_PHOTOS,
  GalleryCategory,
  GalleryPhoto,
} from '../data/artistData';

interface ImageGallerySectionProps {
  photos?: GalleryPhoto[];
  onBookClick: () => void;
}

export const ImageGallerySection: React.FC<ImageGallerySectionProps> = ({
  photos = GALLERY_PHOTOS,
  onBookClick,
}) => {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('all');
  const [activePhoto, setActivePhoto] = useState<GalleryPhoto | null>(null);

  const filteredPhotos = useMemo(() => {
    if (activeCategory === 'all') return photos;
    return photos.filter((p) => p.category === activeCategory);
  }, [activeCategory, photos]);

  useEffect(() => {
    if (!activePhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivePhoto(null);
      } else if (e.key === 'ArrowRight') {
        const idx = photos.findIndex((p) => p.id === activePhoto.id);
        if (idx >= 0) setActivePhoto(photos[(idx + 1) % photos.length]);
      } else if (e.key === 'ArrowLeft') {
        const idx = photos.findIndex((p) => p.id === activePhoto.id);
        if (idx >= 0) setActivePhoto(photos[(idx - 1 + photos.length) % photos.length]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePhoto, photos]);

  const activeIndex = activePhoto
    ? photos.findIndex((p) => p.id === activePhoto.id)
    : -1;

  const stepPhoto = (dir: 1 | -1) => {
    if (activeIndex < 0 || photos.length === 0) return;
    const nextIdx = (activeIndex + dir + photos.length) % photos.length;
    setActivePhoto(photos[nextIdx]);
  };

  return (
    <section
      id="gallery"
      style={{
        paddingBlock: 'clamp(5rem, 11vh, 9rem)',
        position: 'relative',
        zIndex: 2,
      }}
    >
      <div className="container-editorial">
        {/* Section Header */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '1.5rem',
            marginBottom: '2rem',
          }}
        >
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.85rem' }}>
              Stage & Moment Archive
            </span>
            <h2
              className="font-display"
              style={{
                fontSize: 'clamp(2.1rem, 4.4vw, 3.6rem)',
                fontWeight: 700,
                lineHeight: 1.04,
                letterSpacing: '-0.025em',
              }}
            >
              Captured Under{' '}
              <span
                className="font-serif-editorial"
                style={{ fontStyle: 'italic', color: 'var(--accent-gold)', fontWeight: 500 }}
              >
                Tungsten & Twilight.
              </span>
            </h2>
          </div>

          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem',
              letterSpacing: '0.14em',
              color: 'var(--ink-secondary)',
            }}
          >
            {String(filteredPhotos.length).padStart(2, '0')} FRAMES · TAP ANY PHOTO TO EXPAND
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.55rem',
            marginBottom: '2.5rem',
          }}
        >
          {GALLERY_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                style={{
                  padding: '0.5rem 1rem',
                  minHeight: '40px',
                  borderRadius: '999px',
                  border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--border-hairline)'}`,
                  background: active ? 'var(--accent-gold)' : 'rgba(243, 237, 226, 0.03)',
                  color: active ? 'var(--bg-void)' : 'var(--ink-secondary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.7rem',
                  fontWeight: active ? 600 : 400,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Editorial Bento / Masonry Photo Grid */}
        <div className="editorial-photo-grid">
          {filteredPhotos.map((photo) => (
            <figure
              key={photo.id}
              onClick={() => setActivePhoto(photo)}
              role="button"
              tabIndex={0}
              aria-label={`View photo: ${photo.title}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActivePhoto(photo);
                }
              }}
              className={`photo-card photo-span-${photo.layoutSpan}`}
            >
              <img
                src={photo.image}
                alt={`${photo.title} — ${photo.venue}`}
                loading="lazy"
                className="photo-card-img"
              />
              <div className="photo-card-gradient" />

              {/* Top Frame Metadata */}
              <div className="photo-card-top">
                <span className="photo-code-pill">{photo.code}</span>
                <span className="photo-expand-btn" aria-hidden="true">
                  <Maximize2 size={14} />
                </span>
              </div>

              {/* Bottom Caption Overlay */}
              <figcaption className="photo-card-caption">
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.64rem',
                    letterSpacing: '0.12em',
                    color: 'var(--accent-gold-bright)',
                    marginBottom: '0.35rem',
                  }}
                >
                  <MapPin size={11} />
                  <span>{photo.venue}</span>
                </div>
                {photo.showTitle !== false && (
                  <div
                    className="font-display"
                    style={{
                      fontSize: 'clamp(1.1rem, 1.8vw, 1.4rem)',
                      fontWeight: 700,
                      color: 'var(--ink-primary)',
                      lineHeight: 1.2,
                    }}
                  >
                    {photo.title}
                  </div>
                )}
                <p
                  className="photo-caption-sub"
                  style={{
                    fontSize: '0.84rem',
                    color: 'rgba(243, 237, 226, 0.78)',
                    marginTop: '0.35rem',
                    lineHeight: 1.45,
                  }}
                >
                  {photo.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Fullscreen Photo Lightbox Modal */}
      {activePhoto &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            onClick={() => setActivePhoto(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 900,
              background: 'rgba(5, 4, 3, 0.94)',
              backdropFilter: 'blur(18px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 'clamp(1rem, 3vw, 2.5rem)',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '960px',
                background: '#110e0b',
                border: '1px solid rgba(217, 155, 78, 0.32)',
                borderRadius: '22px',
                overflow: 'hidden',
                boxShadow: '0 40px 100px rgba(0,0,0,0.85)',
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem 1.35rem',
                  borderBottom: '1px solid var(--border-hairline)',
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.66rem',
                      letterSpacing: '0.14em',
                      color: 'var(--accent-gold)',
                    }}
                  >
                    {activePhoto.code} · {activePhoto.categoryLabel.toUpperCase()}
                  </div>
                  {activePhoto.showTitle !== false && (
                    <div
                      className="font-display"
                      style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink-primary)' }}
                    >
                      {activePhoto.title}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  aria-label="Close photo lightbox"
                  onClick={() => setActivePhoto(null)}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    border: '1px solid var(--border-hairline)',
                    background: 'rgba(243, 237, 226, 0.05)',
                    color: 'var(--ink-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Image Stage */}
              <div
                style={{
                  background: '#050403',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  maxHeight: '62vh',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={activePhoto.image}
                  alt={activePhoto.title}
                  style={{
                    width: '100%',
                    maxHeight: '62vh',
                    objectFit: 'contain',
                    display: 'block',
                  }}
                />
              </div>

              {/* Footer */}
              <div
                style={{
                  padding: '1.15rem 1.35rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                }}
              >
                <div style={{ maxWidth: '520px' }}>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontSize: '0.84rem',
                      color: 'var(--accent-gold)',
                      marginBottom: '0.2rem',
                    }}
                  >
                    <MapPin size={14} />
                    <span>{activePhoto.venue}</span>
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                    {activePhoto.caption}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => stepPhoto(-1)}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: '1px solid var(--border-hairline)',
                      background: 'transparent',
                      color: 'var(--ink-primary)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <ChevronLeft size={17} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => stepPhoto(1)}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: '1px solid var(--border-hairline)',
                      background: 'transparent',
                      color: 'var(--ink-primary)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <ChevronRight size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePhoto(null);
                      onBookClick();
                    }}
                    className="btn-magnetic btn-primary-gold"
                    style={{ padding: '0.7rem 1.35rem' }}
                  >
                    <span>Reserve a Night</span>
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      <style>{`
        .editorial-photo-grid {
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          gap: 1.35rem;
        }
        .photo-card {
          position: relative;
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid var(--border-hairline);
          background: var(--bg-card);
          cursor: pointer;
          min-height: 320px;
          transition: border-color 0.4s var(--ease-expo), transform 0.5s var(--ease-expo);
        }
        .photo-span-wide {
          grid-column: span 7;
          min-height: 370px;
        }
        .photo-span-tall {
          grid-column: span 5;
          min-height: 370px;
        }
        .photo-span-standard {
          grid-column: span 5;
          min-height: 340px;
        }
        .photo-card:hover {
          border-color: var(--border-active);
          transform: translateY(-4px);
        }
        .photo-card-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.85s var(--ease-expo);
        }
        .photo-card:hover .photo-card-img {
          transform: scale(1.06);
        }
        .photo-card-gradient {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to top,
            rgba(7, 6, 5, 0.94) 0%,
            rgba(7, 6, 5, 0.42) 48%,
            rgba(7, 6, 5, 0.15) 100%
          );
          pointer-events: none;
        }
        .photo-card-top {
          position: absolute;
          top: 1rem;
          left: 1rem;
          right: 1rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          z-index: 2;
        }
        .photo-code-pill {
          font-family: var(--font-mono);
          font-size: 0.64rem;
          letter-spacing: 0.12em;
          padding: 0.3rem 0.65rem;
          border-radius: 999px;
          background: rgba(7, 6, 5, 0.65);
          border: 1px solid var(--border-hairline);
          color: var(--accent-gold);
          backdrop-filter: blur(8px);
        }
        .photo-expand-btn {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: rgba(7, 6, 5, 0.65);
          border: 1px solid var(--border-hairline);
          color: var(--ink-primary);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(8px);
          transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease;
        }
        .photo-card:hover .photo-expand-btn {
          background: var(--accent-gold);
          border-color: var(--accent-gold);
          color: var(--bg-void);
        }
        .photo-card-caption {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 1.35rem 1.45rem;
          z-index: 2;
        }
        @media (max-width: 960px) {
          .editorial-photo-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .photo-span-wide,
          .photo-span-tall,
          .photo-span-standard {
            grid-column: span 1;
            min-height: 290px;
          }
        }
        @media (max-width: 640px) {
          .editorial-photo-grid {
            grid-template-columns: 1fr;
          }
          .photo-span-wide,
          .photo-span-tall,
          .photo-span-standard {
            min-height: 260px;
          }
          .photo-card-caption {
            padding: 1.15rem;
          }
        }
      `}</style>
    </section>
  );
};
