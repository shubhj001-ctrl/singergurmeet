import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ManifestoSection } from './components/ManifestoSection';
import { VideoGallerySection } from './components/VideoGallerySection';
import { ImageGallerySection } from './components/ImageGallerySection';
import { StageGuideSection } from './components/StageGuideSection';
import { BookingState, WhatsAppBookingConsole } from './components/WhatsAppBookingConsole';
import { Footer } from './components/Footer';
import { MaintenanceScreen } from './components/MaintenanceScreen';

const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((mod) => ({ default: mod.AdminPage }))
);
import {
  DEFAULT_HERO_IMAGE,
  GALLERY_PHOTOS,
  GalleryPhoto,
  PerformanceVideo,
  VIDEO_GALLERY,
} from './data/artistData';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const isAdminRoute = window.location.pathname.startsWith('/admin');
  const lenisRef = useRef<Lenis | null>(null);

  const [mediaLoaded, setMediaLoaded] = useState<boolean>(isAdminRoute);
  const [maintenanceMode, setMaintenanceMode] = useState<boolean>(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState<string>(
    'Please come back after sometime.'
  );
  const [hasAdminApi, setHasAdminApi] = useState<boolean>(false);
  const [heroImage, setHeroImage] = useState<string>(DEFAULT_HERO_IMAGE);
  const [videos, setVideos] = useState<PerformanceVideo[]>(VIDEO_GALLERY);
  const [photos, setPhotos] = useState<GalleryPhoto[]>(GALLERY_PHOTOS);

  const [booking, setBooking] = useState<BookingState>({
    occasionId: '',
    showTypeId: '',
    instruments: '',
    venueQuery: '',
    selectedVenue: '',
    eventDate: '',
    hostName: '',
    hostPhone: '',
    additionalComments: '',
  });

  useEffect(() => {
    const fetchLiveGallery = async () => {
      try {
        const res = await fetch('/api/media');
        if (!res.ok) return;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return;
        setHasAdminApi(true);
        const data = (await res.json()) as {
          maintenanceMode?: boolean;
          maintenanceMessage?: string;
          heroImage?: string;
          videos?: PerformanceVideo[];
          photos?: GalleryPhoto[];
        };
        if (typeof data.maintenanceMode === 'boolean') {
          setMaintenanceMode(data.maintenanceMode);
        }
        if (typeof data.maintenanceMessage === 'string' && data.maintenanceMessage.trim()) {
          setMaintenanceMessage(data.maintenanceMessage);
        }
        if (typeof data.heroImage === 'string' && data.heroImage.trim()) {
          setHeroImage(data.heroImage);
        }
        if (Array.isArray(data.videos)) setVideos(data.videos);
        if (Array.isArray(data.photos)) setPhotos(data.photos);
      } catch {
        // Fallback silently to default static gallery data
      } finally {
        setMediaLoaded(true);
      }
    };
    void fetchLiveGallery();
  }, []);

  useEffect(() => {
    if (isAdminRoute || maintenanceMode) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [isAdminRoute, maintenanceMode]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -24, duration: 1.35 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleBookFromVideo = useCallback(
    (video: PerformanceVideo) => {
      setBooking((prev) => ({
        ...prev,
        occasionId: video.occasionId || prev.occasionId,
        showTypeId: video.bandId === 'solo' ? 'karaoke' : 'live-band',
      }));
      scrollToSection('booking');
    },
    [scrollToSection]
  );

  const handleSelectMoodNote = useCallback(
    (note: string) => {
      setBooking((prev) => ({
        ...prev,
        additionalComments: prev.additionalComments.trim()
          ? `${prev.additionalComments.trim()}\n${note}`
          : note,
      }));
      scrollToSection('booking');
    },
    [scrollToSection]
  );

  const handleMediaUpdated = useCallback(
    (nextVideos: PerformanceVideo[], nextPhotos: GalleryPhoto[], nextHero?: string) => {
      setVideos(nextVideos);
      setPhotos(nextPhotos);
      if (nextHero) setHeroImage(nextHero);
    },
    []
  );

  if (isAdminRoute) {
    return (
      <>
        <div className="film-grain" />
        <div className="stage-ambient-glow" />
        <Suspense fallback={<div style={{ minHeight: '100svh', background: 'var(--bg-void)' }} />}>
          <AdminPage onMediaUpdated={handleMediaUpdated} />
        </Suspense>
      </>
    );
  }

  if (!mediaLoaded) {
    return (
      <>
        <div className="film-grain" />
        <div className="stage-ambient-glow" />
        <div style={{ minHeight: '100svh', background: 'var(--bg-void)' }} />
      </>
    );
  }

  if (maintenanceMode) {
    return (
      <>
        <div className="film-grain" />
        <div className="stage-ambient-glow" />
        <MaintenanceScreen message={maintenanceMessage} />
      </>
    );
  }

  return (
    <>
      <div className="film-grain" />
      <div className="stage-ambient-glow" />

      <Navbar onNavigate={scrollToSection} />

      <main>
        <HeroSection heroImage={heroImage} onNavigate={scrollToSection} />
        <ManifestoSection />
        <VideoGallerySection videos={videos} onBookSimilar={handleBookFromVideo} />
        <ImageGallerySection photos={photos} onBookClick={() => scrollToSection('booking')} />
        <StageGuideSection onSelectMoodNote={handleSelectMoodNote} />
        <WhatsAppBookingConsole booking={booking} onChange={setBooking} />
      </main>

      <Footer onBackToTop={() => scrollToSection('hero')} showAdminLink={hasAdminApi} />
    </>
  );
}

export default App;
