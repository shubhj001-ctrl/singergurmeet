import React, { useState } from 'react';
import { ArrowDownRight, ChevronDown, Music, Sparkles } from 'lucide-react';

interface StageGuideSectionProps {
  onSelectMoodNote: (note: string) => void;
}

const SETLIST_CHAPTERS = [
  {
    code: 'SET // 01',
    title: 'Sufi & Soulful Ghazals',
    timing: 'Evening Welcome · 60–90 Mins',
    tracks: ['Kun Faya Kun', 'Afreen Afreen', 'Teri Deewani', 'Chhap Tilak', 'Hoshwalon Ko Khabar Kya'],
    note: 'Warm, meditative acoustic openers that settle the room and draw guests closer to the stage.',
  },
  {
    code: 'SET // 02',
    title: 'Bollywood Romantic & Unplugged',
    timing: 'Dinner & Couple Moments',
    tracks: ['Kesariya', 'Channa Mereya', 'Raataan Lambiyan', 'Tum Hi Ho', 'Pehla Nasha'],
    note: 'Velvet vocal arrangements crafted for bridal entries, ring ceremonies, and candlelit toasts.',
  },
  {
    code: 'SET // 03',
    title: '90s Nostalgia & Evergreen Hits',
    timing: 'Family Sing-Along',
    tracks: ['Tujhe Dekha To', 'Kajra Mohabbat Wala', 'Gulabi Aankhen', 'Mere Sapno Ki Rani'],
    note: 'Timeless sing-along classics that bring every generation onto the floor together.',
  },
  {
    code: 'SET // 04',
    title: 'Punjabi & High-Energy Finale',
    timing: 'Peak Dance Floor',
    tracks: ['Lover', 'Dilliwali Girlfriend', 'Gallan Goodiyaan', 'Mundian To Bach Ke', 'Kala Chashma'],
    note: 'High-tempo live medleys with crowd interaction to take the night to an unforgettable peak.',
  },
];

const BOOKING_FAQS = [
  {
    q: 'How long is a typical live performance by Singer Gurmeet?',
    a: 'Most shows run 90 to 180 minutes, paced across warm acoustic openers, mid-evening romantic Bollywood hits, and a high-energy finale. Set timings adapt smoothly to your ceremony or event schedule.',
  },
  {
    q: 'What is the difference between booking Live Band vs With Karaoke?',
    a: 'With Live Band, Gurmeet performs alongside live musicians (Keys, Guitar, Percussion/Dholak) for organic concert energy. With Karaoke uses studio-mastered backing tracks with Gurmeet singing live—ideal for compact venues, house gatherings, and rapid setups.',
  },
  {
    q: 'Can we request custom songs for couple entries or special moments?',
    a: 'Yes. Mention your preferred entry tracks or family favorites in the booking console below—Gurmeet prepares and rehearses custom requests well ahead of your event date.',
  },
  {
    q: 'Do you handle sound equipment, or coordinate with our venue sound team?',
    a: 'We coordinate directly with your venue’s DJ or sound vendor in Prayagraj with a clear stage rider, or can assist in arranging complete PA, monitors, and stage audio upon request.',
  },
  {
    q: 'How early should we lock our date in Prayagraj?',
    a: 'Peak wedding dates (Nov–Feb & Apr–Jun) book out weeks in advance. Send your tentative date via the WhatsApp console below to check real-time availability and block your slot.',
  },
];

export const StageGuideSection: React.FC<StageGuideSectionProps> = ({
  onSelectMoodNote,
}) => {
  const [selectedSetIdx, setSelectedSetIdx] = useState<number>(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const activeSet = SETLIST_CHAPTERS[selectedSetIdx];

  return (
    <section
      id="repertoire"
      style={{
        paddingBlock: 'clamp(4.5rem, 10vh, 8rem)',
        position: 'relative',
        overflow: 'hidden',
        zIndex: 2,
      }}
    >
      {/* Subtle Genre & Craft Marquee */}
      <div
        className="marquee-wrapper"
        style={{
          borderTop: '1px solid var(--border-hairline)',
          borderBottom: '1px solid var(--border-hairline)',
          paddingBlock: '1.1rem',
          marginBottom: 'clamp(3.5rem, 7vh, 5.5rem)',
          overflow: 'hidden',
          background: 'rgba(217, 155, 78, 0.03)',
        }}
      >
        <div className="animate-marquee-left">
          {Array.from({ length: 6 }).map((_, idx) => (
            <span
              key={idx}
              className="font-display"
              style={{
                fontSize: 'clamp(1.15rem, 2.3vw, 1.85rem)',
                fontWeight: 700,
                letterSpacing: '0.06em',
                color: idx % 2 === 0 ? 'var(--ink-primary)' : 'var(--accent-gold)',
                whiteSpace: 'nowrap',
                marginRight: '2.5rem',
              }}
            >
              SINGER GURMEET • SUFI MEHFIL • BOLLYWOOD LIVE • PUNJABI ANTHEMS • PRAYAGRAJ •
            </span>
          ))}
        </div>
      </div>

      <div className="container-editorial">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '1.5rem',
            marginBottom: 'clamp(2.25rem, 4.5vh, 3.5rem)',
          }}
        >
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.85rem' }}>
              Musical Range & Booking Guide
            </span>
            <h2
              className="font-display"
              style={{
                fontSize: 'clamp(2.1rem, 4.3vw, 3.6rem)',
                fontWeight: 700,
                lineHeight: 1.05,
                letterSpacing: '-0.025em',
              }}
            >
              Tailored Setlists &{' '}
              <span
                className="font-serif-editorial"
                style={{ fontStyle: 'italic', color: 'var(--accent-gold)', fontWeight: 500 }}
              >
                Practical Clarity.
              </span>
            </h2>
          </div>

          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.95rem', maxWidth: '44ch' }}>
            Explore how Gurmeet paces a live evening across genres—and get quick answers to every
            booking and sound question before locking your date.
          </p>
        </div>

        <div className="guide-grid">
          {/* Left: Interactive 4-Chapter Setlist Explorer */}
          <div
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-hairline)',
              borderRadius: '22px',
              padding: 'clamp(1.35rem, 3vw, 2.25rem)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <span
                className="font-mono-tech"
                style={{
                  fontSize: '0.68rem',
                  letterSpacing: '0.14em',
                  color: 'var(--accent-gold)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <Music size={13} />
                <span>LIVE SETLIST CHAPTERS</span>
              </span>
              <span
                className="font-mono-tech"
                style={{ fontSize: '0.68rem', color: 'var(--ink-dim)' }}
              >
                {activeSet.code}
              </span>
            </div>

            {/* Chapter Selector Buttons */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '0.6rem',
              }}
              className="set-tabs-grid"
            >
              {SETLIST_CHAPTERS.map((item, idx) => {
                const active = selectedSetIdx === idx;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setSelectedSetIdx(idx)}
                    style={{
                      textAlign: 'left',
                      padding: '0.85rem 1rem',
                      borderRadius: '12px',
                      border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--border-hairline)'}`,
                      background: active ? 'rgba(217, 155, 78, 0.14)' : 'var(--bg-card)',
                      color: active ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                      cursor: 'pointer',
                      transition: 'all 0.25s ease',
                    }}
                  >
                    <div
                      className="font-mono-tech"
                      style={{
                        fontSize: '0.62rem',
                        color: active ? 'var(--accent-gold)' : 'var(--ink-dim)',
                        marginBottom: '3px',
                      }}
                    >
                      {item.code}
                    </div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, lineHeight: 1.25 }}>
                      {item.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Chapter Details */}
            <div
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-hairline)',
                borderRadius: '16px',
                padding: '1.25rem 1.35rem',
              }}
            >
              <div
                className="font-mono-tech"
                style={{
                  fontSize: '0.66rem',
                  letterSpacing: '0.12em',
                  color: 'var(--accent-gold)',
                  marginBottom: '0.4rem',
                  textTransform: 'uppercase',
                }}
              >
                {activeSet.timing}
              </div>
              <h3
                className="font-display"
                style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.45rem' }}
              >
                {activeSet.title}
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginBottom: '1rem' }}>
                {activeSet.note}
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.45rem',
                  marginBottom: '1.2rem',
                }}
              >
                {activeSet.tracks.map((track) => (
                  <span
                    key={track}
                    style={{
                      padding: '0.32rem 0.72rem',
                      borderRadius: '999px',
                      background: 'rgba(243, 237, 226, 0.04)',
                      border: '1px solid var(--border-hairline)',
                      fontSize: '0.78rem',
                      color: 'var(--ink-primary)',
                    }}
                  >
                    {track}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  onSelectMoodNote(
                    `Interested in "${activeSet.title}" vibes (${activeSet.tracks.slice(0, 3).join(', ')})`
                  )
                }
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: 'none',
                  border: 'none',
                  color: 'var(--accent-gold-bright)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <Sparkles size={13} />
                <span>REQUEST THIS SET VIBE IN BOOKING</span>
                <ArrowDownRight size={14} />
              </button>
            </div>
          </div>

          {/* Right: Practical Client FAQ Accordion */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              className="font-mono-tech"
              style={{
                fontSize: '0.68rem',
                letterSpacing: '0.14em',
                color: 'var(--accent-gold)',
                marginBottom: '1rem',
              }}
            >
              BOOKING & STAGE ESSENTIALS
            </div>

            {BOOKING_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.q}
                  style={{
                    borderTop: '1px solid var(--border-hairline)',
                    borderBottom:
                      idx === BOOKING_FAQS.length - 1 ? '1px solid var(--border-hairline)' : 'none',
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    style={{
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      paddingBlock: '1.2rem',
                      textAlign: 'left',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                      cursor: 'pointer',
                      color: isOpen ? 'var(--accent-gold-bright)' : 'var(--ink-primary)',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '1.02rem',
                        fontWeight: 600,
                        lineHeight: 1.35,
                      }}
                    >
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={18}
                      style={{
                        color: 'var(--accent-gold)',
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.3s var(--ease-expo)',
                      }}
                    />
                  </button>
                  {isOpen && (
                    <div
                      style={{
                        paddingBottom: '1.25rem',
                        fontSize: '0.9rem',
                        color: 'var(--ink-secondary)',
                        lineHeight: 1.62,
                      }}
                    >
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        .guide-grid {
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          gap: clamp(2rem, 4vw, 3.5rem);
          align-items: start;
        }
        @media (max-width: 960px) {
          .guide-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 480px) {
          .set-tabs-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};
