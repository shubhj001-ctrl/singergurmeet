import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDownRight, Play, Sparkles } from 'lucide-react';
import { ARTIST_PROFILE, DEFAULT_HERO_IMAGE } from '../data/artistData';
import { AcousticWaveCanvas } from './AcousticWaveCanvas';

interface HeroSectionProps {
  heroImage?: string;
  onNavigate: (id: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  heroImage = DEFAULT_HERO_IMAGE,
  onNavigate,
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const portraitImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      tl.fromTo(
        '.hero-line-inner',
        { yPercent: 115, opacity: 0, rotateZ: 1.5 },
        {
          yPercent: 0,
          opacity: 1,
          rotateZ: 0,
          duration: 1.15,
          stagger: 0.1,
        }
      )
        .fromTo(
          '.hero-fade-up',
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, stagger: 0.08 },
          '-=0.75'
        )
        .fromTo(
          portraitWrapRef.current,
          { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.4 },
          { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1.25, ease: 'expo.inOut' },
          '-=1.1'
        )
        .fromTo(
          portraitImgRef.current,
          { scale: 1.22 },
          { scale: 1.04, duration: 1.5, ease: 'power3.out' },
          '<'
        );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  // Subtle magnetic 3D tilt on portrait card
  const handlePortraitMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = portraitWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(el, {
      rotateY: x * 8,
      rotateX: -y * 8,
      transformPerspective: 1000,
      duration: 0.6,
      ease: 'power2.out',
    });
    if (portraitImgRef.current) {
      gsap.to(portraitImgRef.current, {
        x: x * -14,
        y: y * -14,
        duration: 0.6,
        ease: 'power2.out',
      });
    }
  };

  const handlePortraitLeave = () => {
    if (!portraitWrapRef.current) return;
    gsap.to(portraitWrapRef.current, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.8,
      ease: 'expo.out',
    });
    if (portraitImgRef.current) {
      gsap.to(portraitImgRef.current, {
        x: 0,
        y: 0,
        duration: 0.8,
        ease: 'expo.out',
      });
    }
  };

  return (
    <section
      id="hero"
      ref={heroRef}
      style={{
        position: 'relative',
        minHeight: '100svh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        paddingTop: 'clamp(6.5rem, 11vh, 8.5rem)',
        paddingBottom: 'clamp(2.5rem, 5vh, 4rem)',
        overflow: 'hidden',
      }}
    >
      <AcousticWaveCanvas />

      <div
        className="container-editorial"
        style={{ position: 'relative', zIndex: 2, marginBlock: 'auto' }}
      >
        <div className="hero-grid">
          {/* Left Editorial Column */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div className="hero-fade-up" style={{ marginBottom: '1.5rem' }}>
              <span className="eyebrow">
                {ARTIST_PROFILE.fullName} · {ARTIST_PROFILE.city}
              </span>
            </div>

            <h1
              className="hero-title"
              style={{
                fontSize: 'clamp(2.7rem, 8.5vw, 7.8rem)',
                lineHeight: 0.9,
                letterSpacing: '-0.035em',
                marginBottom: '1.65rem',
              }}
            >
              <span className="line-mask">
                <span
                  className="line-inner hero-line-inner font-display"
                  style={{ fontWeight: 800, color: 'var(--ink-primary)' }}
                >
                  SINGER
                </span>
              </span>
              <span className="line-mask">
                <span
                  className="line-inner hero-line-inner font-serif-editorial"
                  style={{
                    fontStyle: 'italic',
                    fontWeight: 500,
                    color: 'var(--accent-gold)',
                    fontSize: 'clamp(3.25rem, 9.6vw, 8.8rem)',
                    lineHeight: 0.9,
                    paddingRight: '0.15em',
                  }}
                >
                  Gurmeet
                </span>
              </span>
              <span className="line-mask">
                <span
                  className="line-inner hero-line-inner font-display"
                  style={{
                    fontWeight: 700,
                    fontSize: 'clamp(1.45rem, 4.4vw, 4.1rem)',
                    letterSpacing: '0.02em',
                    color: 'rgba(243, 237, 226, 0.72)',
                    marginTop: '0.35rem',
                  }}
                >
                  LIVE IN PRAYAGRAJ.
                </span>
              </span>
            </h1>

            <p
              className="hero-fade-up"
              style={{
                maxWidth: '520px',
                fontSize: 'clamp(1rem, 1.3vw, 1.15rem)',
                color: 'var(--ink-secondary)',
                lineHeight: 1.65,
                marginBottom: '2.5rem',
              }}
            >
              Sufi soul, timeless Bollywood ballads, and electrifying live band concerts.{' '}
              <strong style={{ color: 'var(--ink-primary)', fontWeight: 500 }}>
                Gurmeet Singh Jaggi
              </strong>{' '}
              commands the stage for Prayagraj’s finest weddings, mehfils, and cultural nights.
            </p>

            <div
              className="hero-fade-up hero-cta-group"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '0.85rem',
              }}
            >
              <button
                onClick={() => onNavigate('booking')}
                className="btn-magnetic btn-primary-gold"
                data-cursor="BOOK"
              >
                <span>Reserve Your Date</span>
                <ArrowDownRight size={16} />
              </button>

              <button
                onClick={() => onNavigate('formats')}
                className="btn-magnetic"
              >
                <Play size={15} style={{ color: 'var(--accent-gold)' }} />
                <span>Watch Live Reels</span>
              </button>
            </div>
          </div>

          {/* Right Editorial Stage Portrait */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              position: 'relative',
            }}
          >
            <div
              ref={portraitWrapRef}
              onMouseMove={handlePortraitMove}
              onMouseLeave={handlePortraitLeave}
              data-cursor="STAGE"
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '450px',
                aspectRatio: '3 / 4',
                borderRadius: '18px',
                overflow: 'hidden',
                border: '1px solid rgba(217, 155, 78, 0.25)',
                boxShadow: '0 40px 100px rgba(0,0,0,0.75)',
                background: '#110e0b',
              }}
            >
              <img
                ref={portraitImgRef}
                src={heroImage}
                alt="Singer Gurmeet Singh Jaggi performing live on stage"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center top',
                  display: 'block',
                }}
              />

              {/* Subtle tungsten bottom gradient */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(to top, rgba(7,6,5,0.92) 0%, rgba(7,6,5,0.18) 45%, transparent 100%)',
                  pointerEvents: 'none',
                }}
              />

              {/* Floating Telemetry Stamp inside frame */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '1.25rem',
                  left: '1.25rem',
                  right: '1.25rem',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  gap: '1rem',
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.64rem',
                      letterSpacing: '0.16em',
                      color: 'var(--accent-gold)',
                      marginBottom: '0.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    <Sparkles size={11} />
                    <span>SIGNATURE VOCALIST</span>
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontStyle: 'italic',
                      fontSize: '1.35rem',
                      color: 'var(--ink-primary)',
                    }}
                  >
                    Gurmeet Singh Jaggi
                  </div>
                </div>

                {/* Live Equalizer Bars */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: '3px',
                    height: '22px',
                    paddingBottom: '4px',
                  }}
                >
                  {[0.6, 1, 0.45, 0.85, 0.55].map((h, i) => (
                    <span
                      key={i}
                      className="eq-bar"
                      style={{
                        width: '3px',
                        height: `${h * 100}%`,
                        background: 'var(--accent-gold)',
                        borderRadius: '99px',
                        animation: `eqPulse ${0.8 + i * 0.14}s ease-in-out infinite alternate`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .hero-grid {
          display: grid;
          grid-template-columns: 1.2fr 0.85fr;
          gap: clamp(2.25rem, 5vw, 5rem);
          align-items: center;
        }
        @media (max-width: 960px) {
          .hero-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 520px) {
          .hero-cta-group .btn-magnetic {
            width: 100%;
          }
        }
        @keyframes eqPulse {
          0% { transform: scaleY(0.35); opacity: 0.55; }
          100% { transform: scaleY(1); opacity: 1; }
        }
      `}</style>
    </section>
  );
};
