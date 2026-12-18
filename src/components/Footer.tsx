import React from 'react';
import { ArrowUp, MessageCircle, Phone } from 'lucide-react';
import { ARTIST_PROFILE } from '../data/artistData';

interface FooterProps {
  onBackToTop: () => void;
  showAdminLink?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ onBackToTop, showAdminLink = false }) => {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-hairline)',
        paddingTop: 'clamp(3.5rem, 7vh, 5.5rem)',
        paddingBottom: '2.25rem',
        position: 'relative',
        zIndex: 2,
        overflow: 'hidden',
      }}
    >
      <div className="container-editorial">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '2.5rem',
            marginBottom: 'clamp(3rem, 6vh, 4.5rem)',
          }}
        >
          <div>
            <div
              className="font-mono-tech"
              style={{
                fontSize: '0.72rem',
                letterSpacing: '0.18em',
                color: 'var(--accent-gold)',
                marginBottom: '0.75rem',
              }}
            >
              BOOKING & STAGE INQUIRIES
            </div>
            <div
              className="font-serif-editorial"
              style={{
                fontSize: 'clamp(1.6rem, 3vw, 2.4rem)',
                fontStyle: 'italic',
                color: 'var(--ink-primary)',
                marginBottom: '1.25rem',
              }}
            >
              {ARTIST_PROFILE.fullName} — Prayagraj, UP
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
              <a
                href={`tel:+91${ARTIST_PROFILE.phoneRaw}`}
                className="btn-magnetic"
                style={{ padding: '0.75rem 1.35rem' }}
                data-cursor="CALL"
              >
                <Phone size={15} style={{ color: 'var(--accent-gold)' }} />
                <span>{ARTIST_PROFILE.phoneDisplay}</span>
              </a>
              <a
                href={ARTIST_PROFILE.whatsappBase}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-magnetic"
                style={{ padding: '0.75rem 1.35rem' }}
                data-cursor="CHAT"
              >
                <MessageCircle size={15} style={{ color: 'var(--accent-gold)' }} />
                <span>WhatsApp Direct</span>
              </a>
            </div>
          </div>

          <button
            onClick={onBackToTop}
            data-cursor="TOP"
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '50%',
              border: '1px solid var(--border-hairline)',
              background: 'var(--bg-card)',
              color: 'var(--ink-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'border-color 0.3s ease, transform 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent-gold)';
              e.currentTarget.style.transform = 'translateY(-4px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-hairline)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <ArrowUp size={20} />
          </button>
        </div>

        {/* Monumental Typographic Mark */}
        <div
          className="font-display"
          style={{
            fontSize: 'clamp(3.8rem, 15.8vw, 15rem)',
            fontWeight: 800,
            lineHeight: 0.82,
            letterSpacing: '-0.045em',
            color: 'rgba(243, 237, 226, 0.08)',
            textAlign: 'center',
            userSelect: 'none',
            marginBottom: '2rem',
          }}
        >
          GURMEET
        </div>

        <div className="hairline" style={{ marginBottom: '1.25rem' }} />

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '1rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.68rem',
            letterSpacing: '0.12em',
            color: 'var(--ink-dim)',
          }}
        >
          <span>© {new Date().getFullYear()} SINGER GURMEET · {ARTIST_PROFILE.fullName.toUpperCase()}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <span>PRAYAGRAJ, INDIA</span>
            {showAdminLink && (
              <a
                href="/admin"
                style={{
                  color: 'var(--ink-secondary)',
                  textDecoration: 'none',
                  borderBottom: '1px solid rgba(243, 237, 226, 0.2)',
                  paddingBottom: '1px',
                }}
              >
                Admin Studio
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
