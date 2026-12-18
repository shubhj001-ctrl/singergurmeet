import React, { useEffect, useState } from 'react';
import { Menu, MessageCircle, Phone, X } from 'lucide-react';
import { ARTIST_PROFILE } from '../data/artistData';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'formats', label: 'Videos', sub: 'Live Stage Reels' },
  { id: 'gallery', label: 'Gallery', sub: 'Stage Photography' },
  { id: 'repertoire', label: 'Setlists & FAQ', sub: 'Genres & Stage Info' },
  { id: 'booking', label: 'Reserve Date', sub: 'WhatsApp Concierge' },
];

export const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleMobileNav = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 120,
          padding: scrolled ? '0.8rem 0' : '1.25rem 0',
          backgroundColor:
            scrolled || mobileMenuOpen ? 'rgba(7, 6, 5, 0.9)' : 'transparent',
          backdropFilter: scrolled || mobileMenuOpen ? 'blur(16px)' : 'none',
          borderBottom:
            scrolled || mobileMenuOpen
              ? '1px solid rgba(243, 237, 226, 0.08)'
              : '1px solid transparent',
          transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div
          className="container-editorial"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          {/* Left Brand Signature */}
          <button
            onClick={() => handleMobileNav('hero')}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--ink-primary)',
              textAlign: 'left',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
              padding: '0.25rem 0',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.95rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              SGJ<span style={{ color: 'var(--accent-gold)' }}>.</span>
            </span>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.6rem',
                letterSpacing: '0.15em',
                color: 'var(--ink-secondary)',
              }}
            >
              PRAYAGRAJ · LIVE
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav
            className="nav-links-desktop"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '2.25rem',
            }}
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--ink-secondary)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.82rem',
                  fontWeight: 500,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  transition: 'color 0.25s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--ink-primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--ink-secondary)')}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Direct Phone + Mobile Menu Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>

            <a
              href={`tel:+91${ARTIST_PROFILE.phoneRaw}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.5rem 0.9rem',
                minHeight: '38px',
                borderRadius: '999px',
                border: '1px solid var(--border-hairline)',
                background: 'rgba(243, 237, 226, 0.04)',
                color: 'var(--ink-primary)',
                textDecoration: 'none',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                letterSpacing: '0.05em',
                transition: 'border-color 0.3s ease, background 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-gold)';
                e.currentTarget.style.background = 'rgba(217, 155, 78, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-hairline)';
                e.currentTarget.style.background = 'rgba(243, 237, 226, 0.04)';
              }}
            >
              <Phone size={13} style={{ color: 'var(--accent-gold)' }} />
              <span className="phone-full">{ARTIST_PROFILE.phoneRaw}</span>
              <span className="phone-short">Call</span>
            </a>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="mobile-menu-btn"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '999px',
                border: '1px solid var(--border-hairline)',
                background: mobileMenuOpen ? 'var(--accent-gold)' : 'rgba(243, 237, 226, 0.04)',
                color: mobileMenuOpen ? 'var(--bg-void)' : 'var(--ink-primary)',
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fullscreen Editorial Drawer */}
      {mobileMenuOpen && (
        <div
          className="mobile-nav-drawer"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 110,
            background: 'rgba(7, 6, 5, 0.97)',
            backdropFilter: 'blur(20px)',
            paddingTop: '5.5rem',
            paddingBottom: '2rem',
            paddingInline: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflowY: 'auto',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {NAV_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => handleMobileNav(item.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: '1px solid var(--border-hairline)',
                  paddingBlock: '1.25rem',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.85rem' }}>
                  <span
                    className="font-mono-tech"
                    style={{ fontSize: '0.72rem', color: 'var(--accent-gold)' }}
                  >
                    0{idx + 1}
                  </span>
                  <span
                    className="font-display"
                    style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--ink-primary)' }}
                  >
                    {item.label}
                  </span>
                </div>
                <span
                  className="font-serif-editorial"
                  style={{ fontStyle: 'italic', fontSize: '1.05rem', color: 'var(--ink-secondary)' }}
                >
                  {item.sub}
                </span>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '2rem' }}>
            <a
              href={ARTIST_PROFILE.whatsappBase}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-magnetic btn-primary-gold"
              style={{ width: '100%' }}
            >
              <MessageCircle size={17} />
              <span>WhatsApp {ARTIST_PROFILE.phoneDisplay}</span>
            </a>
            <div
              className="font-mono-tech"
              style={{
                textAlign: 'center',
                fontSize: '0.68rem',
                letterSpacing: '0.14em',
                color: 'var(--ink-dim)',
                marginTop: '0.25rem',
              }}
            >
              {ARTIST_PROFILE.fullName.toUpperCase()} · PRAYAGRAJ
            </div>
          </div>
        </div>
      )}

      <style>{`
        .phone-short { display: none; }
        @media (max-width: 820px) {
          .nav-links-desktop { display: none !important; }
          .mobile-menu-btn { display: inline-flex !important; }
        }
        @media (max-width: 480px) {
          .hide-sm { display: none !important; }
          .phone-full { display: none; }
          .phone-short { display: inline; }
        }
      `}</style>
    </>
  );
};
