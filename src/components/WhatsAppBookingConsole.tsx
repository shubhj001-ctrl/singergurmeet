import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  ARTIST_PROFILE,
  BOOKING_OCCASIONS,
  OPTIONAL_INSTRUMENTS,
  PRAYAGRAJ_POPULAR_VENUES,
  SHOW_TYPES,
  VenueSuggestion,
} from '../data/artistData';

export interface BookingState {
  occasionId: string;
  showTypeId: string;
  instruments: string;
  venueQuery: string;
  selectedVenue: string;
  eventDate: string;
  hostName: string;
  hostPhone: string;
  additionalComments: string;
}

interface WhatsAppBookingConsoleProps {
  booking: BookingState;
  onChange: React.Dispatch<React.SetStateAction<BookingState>>;
}

const STEPS = [
  { num: 1, title: 'Occasion' },
  { num: 2, title: 'Show Type' },
  { num: 3, title: 'Venue & Date' },
  { num: 4, title: 'Host & Notes' },
];

export const WhatsAppBookingConsole: React.FC<WhatsAppBookingConsoleProps> = ({
  booking,
  onChange,
}) => {
  const [step, setStep] = useState<number>(1);
  const [copied, setCopied] = useState(false);
  const [dispatched, setDispatched] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Live Venue Map Search state
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearchingVenue, setIsSearchingVenue] = useState(false);
  const [remoteVenues, setRemoteVenues] = useState<VenueSuggestion[]>([]);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Debounced live Nominatim search for Prayagraj & Indian venues
  useEffect(() => {
    const q = booking.venueQuery.trim();
    if (q.length < 2) {
      setRemoteVenues([]);
      setIsSearchingVenue(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearchingVenue(true);
      try {
        const searchTerms = q.toLowerCase().includes('prayagraj') || q.toLowerCase().includes('allahabad')
          ? q
          : `${q}, Prayagraj`;
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchTerms
        )}&countrycodes=in&limit=5&addressdetails=1`;

        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error('Search failed');
        const data = (await res.json()) as Array<{
          display_name: string;
          lat: string;
          lon: string;
          name?: string;
        }>;

        const mapped: VenueSuggestion[] = data.map((item) => {
          const parts = item.display_name.split(',').map((p) => p.trim());
          const title = item.name || parts[0] || q;
          const rest = parts[0]?.toLowerCase() === title.toLowerCase() ? parts.slice(1) : parts;
          return {
            name: title,
            address: rest.slice(0, 4).join(', '),
            lat: item.lat,
            lon: item.lon,
          };
        });
        setRemoteVenues(mapped);
      } catch {
        setRemoteVenues([]);
      } finally {
        setIsSearchingVenue(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [booking.venueQuery]);

  const localVenueMatches = useMemo(() => {
    const q = booking.venueQuery.trim().toLowerCase();
    if (!q) return PRAYAGRAJ_POPULAR_VENUES;
    return PRAYAGRAJ_POPULAR_VENUES.filter(
      (v) => v.name.toLowerCase().includes(q) || v.address.toLowerCase().includes(q)
    );
  }, [booking.venueQuery]);

  const mergedVenues = useMemo(() => {
    const seen = new Set<string>();
    const out: VenueSuggestion[] = [];
    [...remoteVenues, ...localVenueMatches].forEach((v) => {
      const key = v.address.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(v);
      }
    });
    return out.slice(0, 6);
  }, [remoteVenues, localVenueMatches]);

  // Step completion checks (strict gating)
  const isStep1Complete = Boolean(booking.occasionId);
  const isStep2Complete = Boolean(booking.showTypeId);
  const isStep3Complete = Boolean(booking.selectedVenue.trim()) && Boolean(booking.eventDate);
  const phoneDigits = booking.hostPhone.replace(/\D/g, '');
  const isStep4Complete = Boolean(booking.hostName.trim()) && phoneDigits.length >= 10;

  const isTabUnlocked = (targetStep: number) => {
    if (targetStep === 1) return true;
    if (targetStep === 2) return isStep1Complete;
    if (targetStep === 3) return isStep1Complete && isStep2Complete;
    if (targetStep === 4) return isStep1Complete && isStep2Complete && isStep3Complete;
    return false;
  };

  const getStepRequirementError = (currentStep: number): string | null => {
    if (currentStep === 1 && !isStep1Complete) {
      return 'Please select an occasion in Step 1 before continuing.';
    }
    if (currentStep === 2 && !isStep2Complete) {
      return 'Please choose whether the show should be Live Band or With Karaoke.';
    }
    if (currentStep === 3) {
      if (!booking.selectedVenue.trim()) {
        return 'Please search and select a venue on the map before continuing.';
      }
      if (!booking.eventDate) {
        return 'Please choose your event date before continuing.';
      }
    }
    if (currentStep === 4) {
      if (!booking.hostName.trim()) {
        return 'Please enter your name.';
      }
      if (phoneDigits.length < 10) {
        return 'Please enter a valid mandatory phone number (at least 10 digits).';
      }
    }
    return null;
  };

  const handleTabClick = (targetStep: number) => {
    if (targetStep <= step) {
      setValidationError(null);
      setStep(targetStep);
      return;
    }

    if (!isTabUnlocked(targetStep)) {
      const firstIncomplete = !isStep1Complete ? 1 : !isStep2Complete ? 2 : 3;
      setValidationError(
        getStepRequirementError(firstIncomplete) || `Please complete Step ${firstIncomplete} first.`
      );
      setStep(firstIncomplete);
      return;
    }

    setValidationError(null);
    setStep(targetStep);
  };

  const handleNextStep = () => {
    const err = getStepRequirementError(step);
    if (err) {
      setValidationError(err);
      return;
    }
    setValidationError(null);
    setStep((s) => Math.min(4, s + 1));
  };

  const selectedOccasion = BOOKING_OCCASIONS.find((o) => o.id === booking.occasionId) || null;
  const selectedShowType = SHOW_TYPES.find((s) => s.id === booking.showTypeId) || null;

  const passCode = useMemo(() => {
    const cleanDate = booking.eventDate ? booking.eventDate.replace(/-/g, '').slice(2) : '26LIVE';
    const occCode = selectedOccasion ? selectedOccasion.code : 'SHOW';
    return `PRJ-${occCode}-${cleanDate}`;
  }, [booking.eventDate, selectedOccasion]);

  const formattedDate = useMemo(() => {
    if (!booking.eventDate) return 'Not selected yet';
    const d = new Date(booking.eventDate + 'T00:00:00');
    return d.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }, [booking.eventDate]);

  const compiledWhatsAppMessage = useMemo(() => {
    const lines = [
      `Namaste Gurmeet Ji! 🎶`,
      `I'd love to check your availability & book a live show.`,
      ``,
      `*BOOKING BRIEF // ${passCode}*`,
      `• *Occasion:* ${selectedOccasion ? selectedOccasion.label : 'Pending selection'}`,
      `• *Show Type:* ${selectedShowType ? selectedShowType.label : 'Pending selection'}`,
      booking.instruments.trim()
        ? `• *Specific Instruments:* ${booking.instruments.trim()}`
        : null,
      `• *Venue:* ${booking.selectedVenue.trim() || 'Pending venue selection'}`,
      `• *Event Date:* ${formattedDate}`,
      booking.additionalComments.trim()
        ? `• *Additional Comments:* ${booking.additionalComments.trim()}`
        : null,
      ``,
      `*Host Name:* ${booking.hostName.trim() || 'Pending'}`,
      `*Phone Number:* ${booking.hostPhone.trim() || 'Pending'}`,
      ``,
      `Please share your quote & available slots. Looking forward!`,
    ].filter((l) => l !== null);

    return lines.join('\n');
  }, [
    booking,
    formattedDate,
    passCode,
    selectedOccasion,
    selectedShowType,
  ]);

  const whatsappUrl = `${ARTIST_PROFILE.whatsappBase}?text=${encodeURIComponent(
    compiledWhatsAppMessage
  )}`;

  const handleLaunchWhatsApp = () => {
    for (const s of [1, 2, 3, 4]) {
      const err = getStepRequirementError(s);
      if (err) {
        setValidationError(err);
        setStep(s);
        return;
      }
    }
    setValidationError(null);
    setDispatched(true);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(compiledWhatsAppMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleAddInstrument = (inst: string) => {
    onChange((prev) => {
      const current = prev.instruments.trim();
      if (!current) return { ...prev, instruments: inst };
      if (current.toLowerCase().includes(inst.toLowerCase())) return prev;
      return { ...prev, instruments: `${current}, ${inst}` };
    });
  };

  const handleSelectVenueSuggestion = (v: VenueSuggestion) => {
    const fullLabel = `${v.name}, ${v.address}`;
    setValidationError(null);
    setShowDropdown(false);
    onChange((prev) => ({
      ...prev,
      venueQuery: fullLabel,
      selectedVenue: fullLabel,
    }));
  };

  return (
    <section
      id="booking"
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
            marginBottom: 'clamp(2.5rem, 5vh, 4rem)',
          }}
        >
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.85rem' }}>
              Interactive Stage Concierge
            </span>
            <h2
              className="font-display"
              style={{
                fontSize: 'clamp(2.2rem, 4.8vw, 4rem)',
                fontWeight: 700,
                lineHeight: 1.02,
                letterSpacing: '-0.025em',
              }}
            >
              Build Your Night.{' '}
              <span
                className="font-serif-editorial"
                style={{ fontStyle: 'italic', color: 'var(--accent-gold)', fontWeight: 500 }}
              >
                Send Directly to Gurmeet.
              </span>
            </h2>
          </div>

          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              letterSpacing: '0.12em',
              color: 'var(--ink-secondary)',
            }}
          >
            INSTANT WHATSAPP DISPATCH · {ARTIST_PROFILE.phoneDisplay}
          </div>
        </div>

        {/* Main 2-Column Console */}
        <div className="console-grid">
          {/* Left: 4-Stage Gated Configurator */}
          <div
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-hairline)',
              borderRadius: '24px',
              padding: 'clamp(1.5rem, 3.2vw, 2.75rem)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '2rem',
            }}
          >
            {/* Interactive Gated Step Tabs */}
            <div>
              <div className="booking-steps-grid">
                {STEPS.map((s) => {
                  const active = step === s.num;
                  const unlocked = isTabUnlocked(s.num);
                  const completed =
                    (s.num === 1 && isStep1Complete) ||
                    (s.num === 2 && isStep2Complete) ||
                    (s.num === 3 && isStep3Complete) ||
                    (s.num === 4 && isStep4Complete);

                  return (
                    <button
                      key={s.num}
                      type="button"
                      aria-disabled={!unlocked}
                      onClick={() => handleTabClick(s.num)}
                      style={{
                        textAlign: 'left',
                        background: active
                          ? 'rgba(217, 155, 78, 0.14)'
                          : 'rgba(243, 237, 226, 0.02)',
                        border: `1px solid ${
                          active
                            ? 'var(--accent-gold)'
                            : completed
                            ? 'rgba(217, 155, 78, 0.35)'
                            : 'var(--border-hairline)'
                        }`,
                        borderRadius: '12px',
                        padding: '0.7rem 0.8rem',
                        cursor: unlocked ? 'pointer' : 'not-allowed',
                        opacity: unlocked || active ? 1 : 0.48,
                        transition: 'all 0.3s ease',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.62rem',
                          letterSpacing: '0.12em',
                          color: active || completed ? 'var(--accent-gold)' : 'var(--ink-dim)',
                        }}
                      >
                        <span>0{s.num}</span>
                        {!unlocked ? (
                          <Lock size={11} />
                        ) : completed && !active ? (
                          <Check size={11} />
                        ) : null}
                      </div>
                      <div
                        className="step-tab-label"
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          color: active ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                          marginTop: '2px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {s.title}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Progress Rail */}
              <div
                style={{
                  width: '100%',
                  height: '2px',
                  background: 'rgba(243, 237, 226, 0.08)',
                  borderRadius: '999px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${(step / 4) * 100}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, var(--accent-ember), var(--accent-gold))',
                    transition: 'width 0.45s var(--ease-expo)',
                  }}
                />
              </div>
            </div>

            {validationError && (
              <div
                role="alert"
                style={{
                  padding: '0.78rem 1rem',
                  borderRadius: '10px',
                  background: 'rgba(184, 74, 57, 0.16)',
                  border: '1px solid rgba(184, 74, 57, 0.55)',
                  color: '#ffb4a6',
                  fontSize: '0.84rem',
                }}
              >
                {validationError}
              </div>
            )}

            {/* Step Body */}
            <div style={{ minHeight: '320px' }}>
              {step === 1 && (
                <div className="step-fade-in">
                  <h3
                    className="font-display"
                    style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.4rem' }}
                  >
                    What kind of evening are we crafting?
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginBottom: '1.5rem' }}>
                    Choose your event format first to unlock the next step.
                  </p>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                      gap: '0.85rem',
                    }}
                  >
                    {BOOKING_OCCASIONS.map((occ) => {
                      const active = booking.occasionId === occ.id;
                      return (
                        <button
                          key={occ.id}
                          type="button"
                          onClick={() => {
                            setValidationError(null);
                            onChange((prev) => ({ ...prev, occasionId: occ.id }));
                            setStep(2);
                          }}
                          style={{
                            textAlign: 'left',
                            padding: '1.15rem 1.2rem',
                            borderRadius: '14px',
                            border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--border-hairline)'}`,
                            background: active ? 'rgba(217, 155, 78, 0.14)' : 'var(--bg-card)',
                            color: 'var(--ink-primary)',
                            cursor: 'pointer',
                            transition: 'all 0.3s var(--ease-expo)',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: '0.45rem',
                            }}
                          >
                            <span
                              className="font-mono-tech"
                              style={{
                                fontSize: '0.65rem',
                                color: 'var(--accent-gold)',
                                letterSpacing: '0.12em',
                              }}
                            >
                              {occ.code}
                            </span>
                            {active && <Check size={14} style={{ color: 'var(--accent-gold)' }} />}
                          </div>
                          <div style={{ fontWeight: 600, fontSize: '0.98rem', marginBottom: '0.2rem' }}>
                            {occ.label}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                            {occ.tag}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="step-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
                  <div>
                    <h3
                      className="font-display"
                      style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.35rem' }}
                    >
                      Which kind of show should it be?
                    </h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                      Select Live Band or With Karaoke, plus any specific instruments you’d love.
                    </p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.95rem' }}>
                    {SHOW_TYPES.map((st) => {
                      const active = booking.showTypeId === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            setValidationError(null);
                            onChange((prev) => ({ ...prev, showTypeId: st.id }));
                          }}
                          style={{
                            textAlign: 'left',
                            padding: '1.2rem 1.25rem',
                            borderRadius: '16px',
                            border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--border-hairline)'}`,
                            background: active ? 'rgba(217, 155, 78, 0.14)' : 'var(--bg-card)',
                            color: 'var(--ink-primary)',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            gap: '0.6rem',
                            transition: 'all 0.3s var(--ease-expo)',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              width: '100%',
                            }}
                          >
                            <span
                              className="font-mono-tech"
                              style={{
                                fontSize: '0.66rem',
                                letterSpacing: '0.12em',
                                color: 'var(--accent-gold)',
                              }}
                            >
                              {st.code}
                            </span>
                            <div
                              style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--border-hairline)'}`,
                                background: active ? 'var(--accent-gold)' : 'transparent',
                                color: '#070605',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {active && <Check size={13} />}
                            </div>
                          </div>

                          <div>
                            <div style={{ fontWeight: 700, fontSize: '1.12rem', marginBottom: '0.25rem' }}>
                              {st.label}
                            </div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--accent-gold-bright)', marginBottom: '0.35rem' }}>
                              {st.subtitle}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
                              {st.vibe}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Optional Specific Instruments Textarea */}
                  <div>
                    <label className="field-label" htmlFor="instrumentsInput">
                      <Music2 size={13} /> Specific Instruments (Optional)
                    </label>
                    <textarea
                      id="instrumentsInput"
                      rows={2}
                      placeholder="Would you like any specific instrument in the show? (e.g., Live Violin, Saxophone, Dholak, Tabla, Flute...)"
                      value={booking.instruments}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, instruments: e.target.value }))
                      }
                      className="studio-input"
                      style={{ resize: 'vertical', minHeight: '72px' }}
                    />
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.6rem' }}>
                      {OPTIONAL_INSTRUMENTS.map((inst) => (
                        <button
                          key={inst}
                          type="button"
                          onClick={() => handleAddInstrument(inst)}
                          style={{
                            padding: '0.32rem 0.72rem',
                            borderRadius: '999px',
                            border: '1px solid var(--border-hairline)',
                            background: booking.instruments.toLowerCase().includes(inst.toLowerCase())
                              ? 'rgba(217, 155, 78, 0.2)'
                              : 'transparent',
                            color: booking.instruments.toLowerCase().includes(inst.toLowerCase())
                              ? 'var(--accent-gold-bright)'
                              : 'var(--ink-secondary)',
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                          }}
                        >
                          + {inst}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="step-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <h3
                      className="font-display"
                      style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.35rem' }}
                    >
                      Venue & Event Date
                    </h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                      Search and select your venue, then pick your event date.
                    </p>
                  </div>

                  {/* Live Venue Search Field */}
                  <div ref={searchBoxRef} style={{ position: 'relative' }}>
                    <label className="field-label" htmlFor="venueMapSearch">
                      <MapPin size={13} /> Search & Select Venue *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Search
                        size={16}
                        style={{
                          position: 'absolute',
                          left: '0.95rem',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: 'var(--accent-gold)',
                          pointerEvents: 'none',
                        }}
                      />
                      <input
                        id="venueMapSearch"
                        type="text"
                        autoComplete="off"
                        placeholder="Search hotel, lawn, auditorium, or area in Prayagraj..."
                        value={booking.venueQuery}
                        onFocus={() => setShowDropdown(true)}
                        onChange={(e) => {
                          const val = e.target.value;
                          setValidationError(null);
                          setShowDropdown(true);
                          onChange((prev) => ({
                            ...prev,
                            venueQuery: val,
                            selectedVenue: '',
                          }));
                        }}
                        className="studio-input"
                        style={{ paddingLeft: '2.6rem', paddingRight: '2.5rem' }}
                      />
                      {isSearchingVenue ? (
                        <Loader2
                          size={16}
                          className="spin-loader"
                          style={{
                            position: 'absolute',
                            right: '0.95rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'var(--accent-gold)',
                          }}
                        />
                      ) : booking.selectedVenue ? (
                        <Check
                          size={16}
                          style={{
                            position: 'absolute',
                            right: '0.95rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'var(--accent-gold)',
                          }}
                        />
                      ) : null}
                    </div>

                    {/* Live Search Results Dropdown */}
                    {showDropdown && (
                      <div
                        role="listbox"
                        aria-label="Venue search suggestions"
                        style={{
                          position: 'absolute',
                          top: 'calc(100% + 6px)',
                          left: 0,
                          right: 0,
                          zIndex: 40,
                          background: '#14110e',
                          border: '1px solid rgba(217, 155, 78, 0.4)',
                          borderRadius: '14px',
                          boxShadow: '0 22px 50px rgba(0,0,0,0.85)',
                          maxHeight: '240px',
                          overflowY: 'auto',
                        }}
                      >
                        <div
                          style={{
                            padding: '0.55rem 0.9rem',
                            borderBottom: '1px solid var(--border-hairline)',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.62rem',
                            letterSpacing: '0.12em',
                            color: 'var(--accent-gold)',
                          }}
                        >
                          {remoteVenues.length > 0
                            ? 'LIVE MAP RESULTS · SELECT VENUE'
                            : 'PRAYAGRAJ VENUES · TYPE TO SEARCH LIVE'}
                        </div>

                        {mergedVenues.map((v, i) => (
                          <button
                            key={`${v.name}-${i}`}
                            type="button"
                            onClick={() => handleSelectVenueSuggestion(v)}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              background: 'transparent',
                              border: 'none',
                              borderBottom: '1px solid rgba(243, 237, 226, 0.06)',
                              padding: '0.75rem 0.95rem',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '0.65rem',
                              color: 'var(--ink-primary)',
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.background = 'rgba(217, 155, 78, 0.1)')
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.background = 'transparent')
                            }
                          >
                            <MapPin
                              size={15}
                              style={{ color: 'var(--accent-gold)', marginTop: '3px', flexShrink: 0 }}
                            />
                            <div>
                              <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{v.name}</div>
                              <div style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                                {v.address}
                              </div>
                            </div>
                          </button>
                        ))}
                        {booking.venueQuery.trim().length >= 2 && (
                          <button
                            type="button"
                            onClick={() =>
                              handleSelectVenueSuggestion({
                                name: booking.venueQuery.trim(),
                                address: 'Prayagraj, Uttar Pradesh',
                              })
                            }
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              background: 'rgba(217, 155, 78, 0.08)',
                              border: 'none',
                              padding: '0.75rem 0.95rem',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.6rem',
                              color: 'var(--accent-gold-bright)',
                              fontSize: '0.84rem',
                              fontWeight: 500,
                            }}
                          >
                            <MapPin size={14} />
                            <span>Pin & select “{booking.venueQuery.trim()}”</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Event Date */}
                  <div>
                    <label className="field-label" htmlFor="eventDate">
                      <Calendar size={13} /> Event Date *
                    </label>
                    <input
                      id="eventDate"
                      type="date"
                      value={booking.eventDate}
                      onChange={(e) => {
                        setValidationError(null);
                        onChange((prev) => ({ ...prev, eventDate: e.target.value }));
                      }}
                      className="studio-input"
                    />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="step-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <h3
                      className="font-display"
                      style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.35rem' }}
                    >
                      Host Details & Additional Comments
                    </h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                      Your details compile into a direct WhatsApp message for Gurmeet Singh Jaggi.
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: '1rem',
                    }}
                  >
                    <div>
                      <label className="field-label" htmlFor="hostName">
                        Your Name *
                      </label>
                      <input
                        id="hostName"
                        type="text"
                        required
                        placeholder="e.g., Aarav Mishra"
                        value={booking.hostName}
                        onChange={(e) => {
                          setValidationError(null);
                          onChange((prev) => ({ ...prev, hostName: e.target.value }));
                        }}
                        className="studio-input"
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="hostPhone">
                        <Phone size={12} /> Phone Number * (Mandatory)
                      </label>
                      <input
                        id="hostPhone"
                        type="tel"
                        required
                        placeholder="+91 98XXX XXXXX"
                        value={booking.hostPhone}
                        onChange={(e) => {
                          setValidationError(null);
                          onChange((prev) => ({ ...prev, hostPhone: e.target.value }));
                        }}
                        className="studio-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="field-label" htmlFor="additionalComments">
                      Additional Comments (Optional)
                    </label>
                    <textarea
                      id="additionalComments"
                      rows={4}
                      placeholder="Any additional comments to share with Gurmeet Ji (song preferences, event timing, special moments, or sound notes)..."
                      value={booking.additionalComments}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, additionalComments: e.target.value }))
                      }
                      className="studio-input"
                      style={{ resize: 'vertical', minHeight: '104px' }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Footer Navigation Controls inside Configurator */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border-hairline)',
              }}
            >
              <button
                type="button"
                disabled={step === 1}
                onClick={() => {
                  setValidationError(null);
                  setStep((s) => Math.max(1, s - 1));
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: 'none',
                  border: 'none',
                  color: step === 1 ? 'var(--ink-dim)' : 'var(--ink-secondary)',
                  cursor: step === 1 ? 'not-allowed' : 'pointer',
                  fontSize: '0.85rem',
                }}
              >
                <ArrowLeft size={15} /> Back
              </button>

              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="btn-magnetic"
                  style={{ padding: '0.7rem 1.45rem' }}
                >
                  <span>Next Step</span>
                  <ArrowRight size={15} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleLaunchWhatsApp}
                  className="btn-magnetic btn-primary-gold"
                  style={{ padding: '0.78rem 1.65rem' }}
                >
                  <MessageCircle size={16} />
                  <span>Send via WhatsApp</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Live Perforated Stage Pass & WhatsApp Message Preview */}
          <div className="ticket-pass">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.68rem',
                  letterSpacing: '0.14em',
                  color: 'var(--accent-gold)',
                }}
              >
                <Sparkles size={13} />
                <span>LIVE WHATSAPP PASS</span>
              </div>
              <span
                className="font-mono-tech"
                style={{ fontSize: '0.68rem', color: 'var(--ink-secondary)' }}
              >
                {passCode}
              </span>
            </div>

            <div style={{ marginBottom: '0.75rem' }}>
              <div
                className="font-display"
                style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--ink-primary)' }}
              >
                {selectedOccasion ? selectedOccasion.label : 'Select Your Occasion'}
              </div>
              <div
                className="font-serif-editorial"
                style={{ fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--accent-gold)' }}
              >
                {selectedShowType ? selectedShowType.label : 'Choose Live Band or Karaoke'}
                {booking.selectedVenue.trim() ? ` · ${booking.selectedVenue}` : ''}
              </div>
            </div>

            <div className="ticket-divider" />

            {/* Live Compiled WhatsApp Message Bubble */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.64rem',
                  letterSpacing: '0.12em',
                  color: 'var(--ink-secondary)',
                  marginBottom: '0.55rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>MESSAGE PREVIEW</span>
                <span>TO: {ARTIST_PROFILE.phoneDisplay}</span>
              </div>

              <pre
                style={{
                  background: '#090807',
                  border: '1px solid rgba(243, 237, 226, 0.09)',
                  borderRadius: '14px',
                  padding: '1rem 1.1rem',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.82rem',
                  lineHeight: 1.55,
                  color: 'rgba(243, 237, 226, 0.88)',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  maxHeight: '260px',
                  overflowY: 'auto',
                }}
              >
                {compiledWhatsAppMessage}
              </pre>
            </div>

            {/* Primary WhatsApp Launch Button */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={handleLaunchWhatsApp}
                className="btn-magnetic btn-primary-gold"
                style={{ width: '100%', padding: '1.05rem 1.5rem' }}
              >
                <MessageCircle size={18} />
                <span>Open & Send on WhatsApp</span>
              </button>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <button
                  type="button"
                  onClick={handleCopy}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    padding: '0.68rem',
                    borderRadius: '999px',
                    border: '1px solid var(--border-hairline)',
                    background: 'transparent',
                    color: copied ? 'var(--accent-gold-bright)' : 'var(--ink-secondary)',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                  }}
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? 'Copied Brief!' : 'Copy Message'}</span>
                </button>

                <a
                  href={`tel:+91${ARTIST_PROFILE.phoneRaw}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    padding: '0.68rem',
                    borderRadius: '999px',
                    border: '1px solid var(--border-hairline)',
                    color: 'var(--ink-secondary)',
                    textDecoration: 'none',
                    fontSize: '0.78rem',
                  }}
                >
                  <Phone size={14} style={{ color: 'var(--accent-gold)' }} />
                  <span>Call Direct</span>
                </a>
              </div>

              {dispatched && (
                <div
                  style={{
                    marginTop: '0.25rem',
                    padding: '0.7rem 0.9rem',
                    borderRadius: '10px',
                    background: 'rgba(217, 155, 78, 0.12)',
                    border: '1px solid rgba(217, 155, 78, 0.35)',
                    fontSize: '0.78rem',
                    color: 'var(--accent-gold-bright)',
                    textAlign: 'center',
                  }}
                >
                  WhatsApp window opened for Gurmeet Singh Jaggi ({ARTIST_PROFILE.phoneDisplay}).
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .console-grid {
          display: grid;
          grid-template-columns: 1.25fr 0.85fr;
          gap: clamp(1.5rem, 3vw, 2.5rem);
          align-items: start;
        }
        .booking-steps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0.5rem;
          margin-bottom: 1.25rem;
        }
        .field-label {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-family: var(--font-mono);
          font-size: 0.68rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--ink-secondary);
          margin-bottom: 0.45rem;
        }
        .studio-input {
          width: 100%;
          padding: 0.85rem 1rem;
          border-radius: 12px;
          border: 1px solid var(--border-hairline);
          background: var(--bg-card);
          color: var(--ink-primary);
          font-family: var(--font-sans);
          font-size: 1rem;
          outline: none;
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
          color-scheme: dark;
        }
        .studio-input:focus {
          border-color: var(--accent-gold);
          box-shadow: 0 0 0 3px rgba(217, 155, 78, 0.14);
        }
        .step-fade-in {
          animation: stepFade 0.38s var(--ease-expo);
        }
        .spin-loader {
          animation: spinRot 0.9s linear infinite;
        }
        @keyframes spinRot {
          from { transform: translateY(-50%) rotate(0deg); }
          to { transform: translateY(-50%) rotate(360deg); }
        }
        @keyframes stepFade {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 980px) {
          .console-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 640px) {
          .booking-steps-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </section>
  );
};
