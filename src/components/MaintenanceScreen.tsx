import React from 'react';
import { MessageCircle, Phone, Wrench } from 'lucide-react';
import { ARTIST_PROFILE } from '../data/artistData';
import { AcousticWaveCanvas } from './AcousticWaveCanvas';

interface MaintenanceScreenProps {
  message?: string;
}

export const MaintenanceScreen: React.FC<MaintenanceScreenProps> = ({ message }) => {
  return (
    <div
      style={{
        minHeight: '100svh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        padding: 'clamp(1.5rem, 4vw, 3rem)',
        zIndex: 2,
      }}
    >
      <AcousticWaveCanvas />

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <span
            className="font-display"
            style={{
              fontWeight: 700,
              fontSize: '1rem',
              letterSpacing: '0.08em',
              color: 'var(--ink-primary)',
            }}
          >
            SGJ<span style={{ color: 'var(--accent-gold)' }}>.</span>
          </span>
          <div
            className="font-mono-tech"
            style={{
              fontSize: '0.62rem',
              letterSpacing: '0.15em',
              color: 'var(--ink-secondary)',
            }}
          >
            PRAYAGRAJ · LIVE
          </div>
        </div>

        <span
          className="font-mono-tech"
          style={{
            fontSize: '0.68rem',
            letterSpacing: '0.14em',
            padding: '0.4rem 0.85rem',
            borderRadius: '999px',
            border: '1px solid rgba(217, 155, 78, 0.4)',
            background: 'rgba(217, 155, 78, 0.1)',
            color: 'var(--accent-gold-bright)',
          }}
        >
          MAINTENANCE MODE
        </span>
      </div>

      <main
        style={{
          position: 'relative',
          zIndex: 2,
          maxWidth: '680px',
          margin: 'auto',
          textAlign: 'center',
          background: 'rgba(16, 14, 12, 0.82)',
          backdropFilter: 'blur(18px)',
          border: '1px solid rgba(217, 155, 78, 0.28)',
          borderRadius: '26px',
          padding: 'clamp(2rem, 5vw, 3.5rem)',
          boxShadow: '0 40px 100px rgba(0, 0, 0, 0.75)',
        }}
      >
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'rgba(217, 155, 78, 0.14)',
            border: '1px solid rgba(217, 155, 78, 0.4)',
            color: 'var(--accent-gold)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1.5rem',
          }}
        >
          <Wrench size={24} />
        </div>

        <div
          className="font-mono-tech"
          style={{
            fontSize: '0.7rem',
            letterSpacing: '0.18em',
            color: 'var(--accent-gold)',
            marginBottom: '0.75rem',
          }}
        >
          SINGER GURMEET · {ARTIST_PROFILE.fullName.toUpperCase()}
        </div>

        <h1
          className="font-display"
          style={{
            fontSize: 'clamp(1.85rem, 4.5vw, 3rem)',
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
            marginBottom: '1rem',
            color: 'var(--ink-primary)',
          }}
        >
          Website is currently under{' '}
          <span
            className="font-serif-editorial"
            style={{ fontStyle: 'italic', color: 'var(--accent-gold)', fontWeight: 500 }}
          >
            maintenance.
          </span>
        </h1>

        <p
          style={{
            fontSize: 'clamp(0.98rem, 1.4vw, 1.12rem)',
            color: 'var(--ink-secondary)',
            lineHeight: 1.65,
            marginBottom: '2rem',
          }}
        >
          {message?.trim() || 'Please come back after sometime.'}
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '0.85rem',
          }}
        >
          <a
            href={ARTIST_PROFILE.whatsappBase}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-magnetic btn-primary-gold"
          >
            <MessageCircle size={16} />
            <span>Book on WhatsApp</span>
          </a>
          <a href={`tel:+91${ARTIST_PROFILE.phoneRaw}`} className="btn-magnetic">
            <Phone size={15} style={{ color: 'var(--accent-gold)' }} />
            <span>{ARTIST_PROFILE.phoneDisplay}</span>
          </a>
        </div>
      </main>

      <footer
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.68rem',
          letterSpacing: '0.12em',
          color: 'var(--ink-dim)',
        }}
      >
        <span>© {new Date().getFullYear()} SINGER GURMEET · PRAYAGRAJ</span>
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
      </footer>
    </div>
  );
};
