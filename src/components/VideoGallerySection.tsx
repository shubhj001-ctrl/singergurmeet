import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Film,
  MapPin,
  Play,
  X,
} from 'lucide-react';
import {
  ARTIST_PROFILE,
  PerformanceVideo,
  VIDEO_CATEGORIES,
  VIDEO_GALLERY,
  VideoCategory,
} from '../data/artistData';

gsap.registerPlugin(ScrollTrigger);

interface VideoGallerySectionProps {
  videos?: PerformanceVideo[];
  onBookSimilar: (video: PerformanceVideo) => void;
}

export const VideoGallerySection: React.FC<VideoGallerySectionProps> = ({
  videos = VIDEO_GALLERY,
  onBookSimilar,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState<VideoCategory>('all');
  const [hoveredVideoId, setHoveredVideoId] = useState<string | null>(null);
  const [activeModalVideo, setActiveModalVideo] = useState<PerformanceVideo | null>(null);
  const videoPreviewRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const filteredVideos = useMemo(() => {
    if (activeCategory === 'all') return videos;
    return videos.filter((v) => v.category === activeCategory);
  }, [activeCategory, videos]);

  // GSAP Pinned Horizontal Rail on Desktop when viewing All Reels
  useEffect(() => {
    if (activeCategory !== 'all' || videos.length <= 1) {
      ScrollTrigger.refresh();
      return;
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 960px)', () => {
      const track = trackRef.current;
      const section = sectionRef.current;
      if (!track || !section) return;

      const getScrollAmount = () => -(track.scrollWidth - window.innerWidth + 120);

      const tween = gsap.to(track, {
        x: getScrollAmount,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.abs(getScrollAmount())}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [activeCategory, videos.length]);

  // Keyboard navigation in Cinema Video Lightbox
  useEffect(() => {
    if (!activeModalVideo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModalVideo(null);
      } else if (e.key === 'ArrowRight') {
        const idx = videos.findIndex((v) => v.id === activeModalVideo.id);
        if (idx >= 0) setActiveModalVideo(videos[(idx + 1) % videos.length]);
      } else if (e.key === 'ArrowLeft') {
        const idx = videos.findIndex((v) => v.id === activeModalVideo.id);
        if (idx >= 0) {
          setActiveModalVideo(videos[(idx - 1 + videos.length) % videos.length]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModalVideo, videos]);

  const handleCardMouseEnter = (videoId: string) => {
    setHoveredVideoId(videoId);
    const vidEl = videoPreviewRefs.current[videoId];
    if (vidEl) {
      vidEl.currentTime = 0;
      void vidEl.play().catch(() => {
        // ignore autoplay policy block
      });
    }
  };

  const handleCardMouseLeave = (videoId: string) => {
    setHoveredVideoId((prev) => (prev === videoId ? null : prev));
    const vidEl = videoPreviewRefs.current[videoId];
    if (vidEl) {
      vidEl.pause();
    }
  };

  const activeModalIndex = activeModalVideo
    ? videos.findIndex((v) => v.id === activeModalVideo.id)
    : -1;

  const stepModalVideo = (dir: 1 | -1) => {
    if (activeModalIndex < 0 || videos.length === 0) return;
    const nextIdx = (activeModalIndex + dir + videos.length) % videos.length;
    setActiveModalVideo(videos[nextIdx]);
  };

  return (
    <section
      id="formats"
      ref={sectionRef}
      style={{
        position: 'relative',
        background: 'linear-gradient(180deg, var(--bg-void) 0%, #0d0b09 50%, var(--bg-void) 100%)',
        paddingTop: 'clamp(4.5rem, 8vh, 6rem)',
        paddingBottom: 'clamp(4.5rem, 8vh, 6rem)',
        overflow: 'hidden',
      }}
    >
      <div className="container-editorial" style={{ marginBottom: '2.25rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '1.5rem',
            marginBottom: '1.75rem',
          }}
        >
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.85rem' }}>
              Live Performance Video Gallery
            </span>
            <h2
              className="font-display"
              style={{
                fontSize: 'clamp(2.1rem, 4.5vw, 3.8rem)',
                fontWeight: 700,
                lineHeight: 1.02,
                letterSpacing: '-0.025em',
              }}
            >
              Watch How the Stage{' '}
              <span
                className="font-serif-editorial"
                style={{ fontStyle: 'italic', color: 'var(--accent-gold)', fontWeight: 500 }}
              >
                Comes Alive.
              </span>
            </h2>
          </div>

          <div
            className="gallery-hint-desktop"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              letterSpacing: '0.14em',
              color: 'var(--ink-secondary)',
            }}
          >
            {activeCategory === 'all'
              ? 'HOVER TO PREVIEW · CLICK TO WATCH FULL REEL →'
              : `SHOWING ${filteredVideos.length} REEL · CLICK TO PLAY`}
          </div>
          <div
            className="gallery-hint-mobile"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem',
              letterSpacing: '0.12em',
              color: 'var(--accent-gold)',
            }}
          >
            TAP ANY REEL TO WATCH LIVE FOOTAGE
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.55rem',
          }}
        >
          {VIDEO_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                style={{
                  padding: '0.52rem 1.05rem',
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
      </div>

      {/* Video Reel Track / Grid */}
      {filteredVideos.length === 0 ? (
        <div className="container-editorial">
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-hairline)',
              borderRadius: '20px',
              padding: 'clamp(2rem, 4vw, 3rem)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1.5rem',
            }}
          >
            <div>
              <div
                className="font-mono-tech"
                style={{
                  fontSize: '0.68rem',
                  letterSpacing: '0.14em',
                  color: 'var(--accent-gold)',
                  marginBottom: '0.4rem',
                }}
              >
                LIVE STAGE ARCHIVE
              </div>
              <h3 className="font-display" style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                {videos.length === 0
                  ? 'New Live Performance Reels Coming Soon'
                  : 'No reels in this category yet'}
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', maxWidth: '52ch' }}>
                {videos.length === 0
                  ? 'Want to see recent Prayagraj wedding or Sufi live clips right away? Message Gurmeet directly on WhatsApp.'
                  : 'Switch back to All Reels to browse available stage footage.'}
              </p>
            </div>

            {videos.length === 0 ? (
              <a
                href={ARTIST_PROFILE.whatsappBase}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-magnetic btn-primary-gold"
              >
                <span>Request Live Clips on WhatsApp</span>
                <ArrowUpRight size={15} />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="btn-magnetic"
              >
                <span>Show All Reels</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          ref={trackRef}
          className={activeCategory === 'all' ? 'video-gallery-track' : 'video-gallery-filtered'}
        >
        {filteredVideos.map((video, index) => {
          const isHovered = hoveredVideoId === video.id;
          return (
            <article
              key={video.id}
              className="video-reel-card"
              onMouseEnter={() => handleCardMouseEnter(video.id)}
              onMouseLeave={() => handleCardMouseLeave(video.id)}
            >
              {/* Video Preview Stage */}
              <div
                className="video-reel-media"
                onClick={() => setActiveModalVideo(video)}
                role="button"
                tabIndex={0}
                aria-label={`Play video: ${video.title}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveModalVideo(video);
                  }
                }}
              >
                <video
                  ref={(el) => {
                    videoPreviewRefs.current[video.id] = el;
                  }}
                  src={video.videoUrl}
                  poster={video.poster}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                <div className="video-reel-overlay" />

                <span className="reel-index">0{index + 1}</span>
                <span className="reel-code">
                  <Film size={11} style={{ display: 'inline', marginRight: '4px' }} />
                  {video.code}
                </span>

                {/* Centered Play Button */}
                <div className={`reel-play-btn ${isHovered ? 'is-hovered' : ''}`}>
                  <Play size={22} fill="currentColor" style={{ marginLeft: '3px' }} />
                </div>

                {/* Duration & Category Bottom Overlay */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '0.9rem',
                    left: '1.15rem',
                    right: '1.15rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    zIndex: 2,
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.64rem',
                      letterSpacing: '0.12em',
                      color: 'var(--accent-gold-bright)',
                      textTransform: 'uppercase',
                    }}
                  >
                    {video.categoryLabel}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.64rem',
                      padding: '0.2rem 0.55rem',
                      borderRadius: '999px',
                      background: 'rgba(7, 6, 5, 0.72)',
                      border: '1px solid rgba(243, 237, 226, 0.16)',
                      color: 'var(--ink-primary)',
                    }}
                  >
                    {video.duration}
                  </span>
                </div>
              </div>

              {/* Video Card Details */}
              <div className="video-reel-body">
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.66rem',
                    letterSpacing: '0.1em',
                    color: 'var(--accent-gold)',
                    marginBottom: '0.5rem',
                  }}
                >
                  <MapPin size={12} />
                  <span>{video.venue}</span>
                </div>

                <h3
                  className="font-display"
                  onClick={() => setActiveModalVideo(video)}
                  style={{
                    fontSize: '1.45rem',
                    fontWeight: 700,
                    lineHeight: 1.18,
                    marginBottom: '0.55rem',
                    color: 'var(--ink-primary)',
                    cursor: 'pointer',
                  }}
                >
                  {video.title}
                </h3>

                <p
                  style={{
                    fontSize: '0.88rem',
                    color: 'var(--ink-secondary)',
                    lineHeight: 1.58,
                    marginBottom: '1.35rem',
                  }}
                >
                  {video.caption}
                </p>

                <div className="hairline" style={{ marginBottom: '1rem' }} />

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveModalVideo(video)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      padding: '0.5rem 0.95rem',
                      borderRadius: '999px',
                      border: '1px solid rgba(217, 155, 78, 0.4)',
                      background: 'rgba(217, 155, 78, 0.1)',
                      color: 'var(--accent-gold-bright)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      letterSpacing: '0.08em',
                      cursor: 'pointer',
                    }}
                  >
                    <Play size={12} fill="currentColor" />
                    <span>WATCH VIDEO</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onBookSimilar(video)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      background: 'none',
                      border: 'none',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      color: 'var(--ink-secondary)',
                      letterSpacing: '0.08em',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--ink-primary)')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--ink-secondary)')}
                  >
                    <span>BOOK THIS VIBE</span>
                    <ArrowUpRight size={14} style={{ color: 'var(--accent-gold)' }} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
        </div>
      )}

      {/* Cinema Video Lightbox Modal */}
      {activeModalVideo &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeModalVideo.title}
            onClick={() => setActiveModalVideo(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 900,
              background: 'rgba(5, 4, 3, 0.92)',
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
              maxWidth: '940px',
              background: '#110e0b',
              border: '1px solid rgba(217, 155, 78, 0.32)',
              borderRadius: '22px',
              overflow: 'hidden',
              boxShadow: '0 40px 100px rgba(0,0,0,0.85)',
            }}
          >
            {/* Modal Top Bar */}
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
                  {activeModalVideo.code} · {activeModalVideo.categoryLabel.toUpperCase()}
                </div>
                <div
                  className="font-display"
                  style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink-primary)' }}
                >
                  {activeModalVideo.title}
                </div>
              </div>

              <button
                type="button"
                aria-label="Close video player"
                onClick={() => setActiveModalVideo(null)}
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

            {/* HTML5 Video Player */}
            <div style={{ background: '#050403', position: 'relative' }}>
              <video
                key={activeModalVideo.id}
                src={activeModalVideo.videoUrl}
                poster={activeModalVideo.poster}
                controls
                autoPlay
                playsInline
                style={{
                  width: '100%',
                  maxHeight: '58vh',
                  aspectRatio: '16 / 9',
                  display: 'block',
                  background: '#050403',
                }}
              />
            </div>

            {/* Modal Footer */}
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
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.84rem',
                    color: 'var(--ink-primary)',
                  }}
                >
                  <MapPin size={14} style={{ color: 'var(--accent-gold)' }} />
                  <span>{activeModalVideo.venue}</span>
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.7rem',
                    color: 'var(--ink-secondary)',
                    marginTop: '3px',
                  }}
                >
                  Lineup: {activeModalVideo.ensemble}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  aria-label="Previous reel"
                  onClick={() => stepModalVideo(-1)}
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
                  aria-label="Next reel"
                  onClick={() => stepModalVideo(1)}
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
                    const chosen = activeModalVideo;
                    setActiveModalVideo(null);
                    onBookSimilar(chosen);
                  }}
                  className="btn-magnetic btn-primary-gold"
                  style={{ padding: '0.7rem 1.35rem' }}
                >
                  <span>Book This Vibe</span>
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>,
          document.body
        )}

      <style>{`
        .video-gallery-track {
          display: flex;
          gap: 2rem;
          padding-left: clamp(1.25rem, 4vw, 4rem);
          padding-right: 4rem;
          width: max-content;
        }
        .video-gallery-filtered {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 440px));
          gap: 2rem;
          padding-inline: clamp(1.25rem, 4vw, 4rem);
        }
        .video-reel-card {
          width: clamp(320px, 34vw, 460px);
          background: var(--bg-card);
          border: 1px solid var(--border-hairline);
          border-radius: 20px;
          overflow: hidden;
          transition: border-color 0.4s var(--ease-expo), transform 0.5s var(--ease-expo);
          flex-shrink: 0;
        }
        .video-gallery-filtered .video-reel-card {
          width: 100%;
        }
        .video-reel-card:hover {
          border-color: var(--border-active);
          transform: translateY(-6px);
        }
        .video-reel-media {
          position: relative;
          height: 255px;
          overflow: hidden;
          cursor: pointer;
          background: #080706;
        }
        .video-reel-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to top,
            rgba(22, 19, 16, 0.94) 0%,
            rgba(22, 19, 16, 0.25) 55%,
            rgba(7, 6, 5, 0.28) 100%
          );
          pointer-events: none;
        }
        .reel-index {
          position: absolute;
          top: 1rem;
          left: 1.2rem;
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 1.2rem;
          color: var(--ink-primary);
          opacity: 0.9;
          z-index: 2;
        }
        .reel-code {
          position: absolute;
          top: 1.1rem;
          right: 1.2rem;
          font-family: var(--font-mono);
          font-size: 0.64rem;
          letter-spacing: 0.12em;
          padding: 0.3rem 0.65rem;
          border-radius: 999px;
          background: rgba(7, 6, 5, 0.68);
          border: 1px solid var(--border-hairline);
          color: var(--accent-gold);
          backdrop-filter: blur(8px);
          z-index: 2;
          display: inline-flex;
          align-items: center;
        }
        .reel-play-btn {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) scale(1);
          width: 62px;
          height: 62px;
          border-radius: 50%;
          background: rgba(7, 6, 5, 0.68);
          border: 1px solid rgba(217, 155, 78, 0.7);
          color: var(--accent-gold-bright);
          backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2;
          transition: transform 0.35s var(--ease-expo), background 0.35s ease, color 0.35s ease;
        }
        .reel-play-btn.is-hovered,
        .video-reel-media:hover .reel-play-btn {
          transform: translate(-50%, -50%) scale(1.12);
          background: var(--accent-gold);
          color: var(--bg-void);
        }
        .video-reel-body {
          padding: 1.4rem 1.65rem 1.65rem;
        }
        .gallery-hint-mobile {
          display: none;
        }
        @media (max-width: 959px) {
          .gallery-hint-desktop {
            display: none;
          }
          .gallery-hint-mobile {
            display: block;
          }
          .video-gallery-track,
          .video-gallery-filtered {
            display: grid;
            grid-template-columns: 1fr;
            width: 100%;
            gap: 1.35rem;
            padding-inline: clamp(1.25rem, 4vw, 2.5rem);
          }
          .video-reel-card {
            width: 100%;
          }
          .video-reel-media {
            height: 215px;
          }
          .video-reel-body {
            padding: 1.25rem;
          }
        }
      `}</style>
    </section>
  );
};
