import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const MANIFESTO_TEXT =
  'More than a melody. Every evening breathes with the room—from intimate acoustic gatherings to grand Prayagraj celebrations.';

export const ManifestoSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.manifesto-word',
        { color: 'rgba(243, 237, 226, 0.16)' },
        {
          color: 'rgba(243, 237, 226, 0.96)',
          stagger: 0.06,
          ease: 'none',
          scrollTrigger: {
            trigger: '.manifesto-paragraph',
            start: 'top 78%',
            end: 'bottom 45%',
            scrub: 0.7,
          },
        }
      );

      gsap.fromTo(
        '.metric-card',
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.14,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: '.metrics-row',
            start: 'top 82%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const words = MANIFESTO_TEXT.split(' ');
  const highlightWords = new Set(['melody', 'breathes', 'intimate', 'Prayagraj', 'celebrations']);

  return (
    <section
      ref={sectionRef}
      style={{
        paddingBlock: 'clamp(5rem, 11vh, 9rem)',
        position: 'relative',
        zIndex: 2,
      }}
    >
      <div className="container-editorial">
        <div style={{ marginBottom: '2rem' }}>
          <span className="eyebrow">The Live Philosophy</span>
        </div>

        <p
          className="manifesto-paragraph font-serif-editorial"
          style={{
            fontSize: 'clamp(1.7rem, 4.8vw, 4.4rem)',
            lineHeight: 1.16,
            fontWeight: 400,
            letterSpacing: '-0.015em',
            maxWidth: '1160px',
            marginBottom: 'clamp(3.5rem, 7vh, 5.5rem)',
          }}
        >
          {words.map((word, idx) => {
            const clean = word.replace(/[^a-zA-Z]/g, '');
            const isGold = highlightWords.has(clean);
            return (
              <span
                key={idx}
                className="manifesto-word"
                style={{
                  display: 'inline-block',
                  marginRight: '0.26em',
                  fontStyle: isGold ? 'italic' : 'normal',
                  textDecoration: isGold ? 'underline' : 'none',
                  textDecorationColor: isGold ? 'rgba(217, 155, 78, 0.45)' : 'transparent',
                  textUnderlineOffset: '6px',
                  textDecorationThickness: '1px',
                }}
              >
                {word}
              </span>
            );
          })}
        </p>

        <div className="hairline" style={{ marginBottom: '2.75rem' }} />

        <div className="metrics-row">
          {[
            {
              value: '30+ YRS',
              label: 'Stage Experience',
              note: 'Three decades of live vocal mastery across weddings, Sufi mehfils & cultural concerts',
            },
            {
              value: '#1 CHOICE',
              label: 'Best in Prayagraj',
              note: 'Trusted by Prayagraj’s finest families, clubs, corporate galas & wedding planners',
            },
            {
              value: '1,000+',
              label: 'Shows Delivered',
              note: 'Custom Live Band & Karaoke performances crafted to match every celebration',
            },
          ].map((stat, i) => (
            <div
              key={i}
              className="metric-card"
              style={{
                paddingRight: '1.5rem',
              }}
            >
              <div
                className="font-display"
                style={{
                  fontSize: 'clamp(2.4rem, 4.2vw, 3.6rem)',
                  fontWeight: 800,
                  color: 'var(--accent-gold)',
                  lineHeight: 1,
                  marginBottom: '0.65rem',
                }}
              >
                {stat.value}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: 'var(--ink-primary)',
                  marginBottom: '0.45rem',
                }}
              >
                {stat.label}
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', maxWidth: '30ch' }}>
                {stat.note}
              </p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .metrics-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2.5rem;
        }
        @media (max-width: 768px) {
          .metrics-row {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
        }
      `}</style>
    </section>
  );
};
