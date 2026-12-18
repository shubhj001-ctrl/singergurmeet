import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Lock,
  LogOut,
  Plus,
  Power,
  RotateCcw,
  Trash2,
  UploadCloud,
  Wrench,
  X,
} from 'lucide-react';
import { upload } from '@vercel/blob/client';
import {
  BOOKING_OCCASIONS,
  DEFAULT_HERO_IMAGE,
  GALLERY_CATEGORIES,
  GalleryPhoto,
  PerformanceVideo,
  VIDEO_CATEGORIES,
} from '../data/artistData';

function sanitizeBlobName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '-').replace(/-+/g, '-').slice(0, 60);
}

interface AdminPageProps {
  onMediaUpdated: (videos: PerformanceVideo[], photos: GalleryPhoto[], heroImage?: string) => void;
}

interface QueuedMediaFile {
  id: string;
  file: File;
  previewUrl: string;
  isVideo: boolean;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onMediaUpdated }) => {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [serverMode, setServerMode] = useState<'local' | 'vercel-blob' | 'vercel-unconfigured'>('local');
  const [setupHint, setSetupHint] = useState<string | null>(null);

  // Login state
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Media & Site Status state
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [maintenanceMsgInput, setMaintenanceMsgInput] = useState(
    'Please come back after sometime.'
  );
  const [togglingMaintenance, setTogglingMaintenance] = useState(false);
  const [maintenanceFeedback, setMaintenanceFeedback] = useState<string | null>(null);
  const [heroImage, setHeroImage] = useState<string>(DEFAULT_HERO_IMAGE);
  const [updatingHero, setUpdatingHero] = useState(false);
  const [heroMsg, setHeroMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const heroInputRef = useRef<HTMLInputElement>(null);
  const [videos, setVideos] = useState<PerformanceVideo[]>([]);
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [manageTab, setManageTab] = useState<'videos' | 'photos'>('videos');

  // Upload form state (supports single or multi-select batch)
  const [uploadKind, setUploadKind] = useState<'photo' | 'video'>('photo');
  const [queuedFiles, setQueuedFiles] = useState<QueuedMediaFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('stage');
  const [venue, setVenue] = useState('Prayagraj, Uttar Pradesh');
  const [caption, setCaption] = useState('');
  const [ensemble, setEnsemble] = useState('Singer Gurmeet Live');
  const [occasionId, setOccasionId] = useState('wedding');
  const [layoutSpan, setLayoutSpan] = useState<'wide' | 'tall' | 'standard'>('standard');
  const [showTitle, setShowTitle] = useState<boolean>(true);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    title: string;
    category: string;
    venue: string;
    caption: string;
    ensemble: string;
    layoutSpan: 'wide' | 'tall' | 'standard';
    showTitle: boolean;
  }>({
    title: '',
    category: '',
    venue: '',
    caption: '',
    ensemble: '',
    layoutSpan: 'standard',
    showTitle: true,
  });
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadMedia = async () => {
    try {
      const res = await fetch('/api/media');
      if (!res.ok) return;
      const data = (await res.json()) as {
        maintenanceMode?: boolean;
        maintenanceMessage?: string;
        heroImage?: string;
        videos: PerformanceVideo[];
        photos: GalleryPhoto[];
      };
      setMaintenanceMode(Boolean(data.maintenanceMode));
      if (typeof data.maintenanceMessage === 'string' && data.maintenanceMessage.trim()) {
        setMaintenanceMsgInput(data.maintenanceMessage);
      }
      const nextHero = data.heroImage || DEFAULT_HERO_IMAGE;
      setHeroImage(nextHero);
      setVideos(data.videos || []);
      setPhotos(data.photos || []);
      onMediaUpdated(data.videos || [], data.photos || [], nextHero);
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch('/api/admin/session');
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) {
          throw new Error('Admin API unavailable');
        }
        const data = (await res.json()) as {
          authenticated: boolean;
          mode?: 'local' | 'vercel-blob' | 'vercel-unconfigured';
          configured?: { passcode?: boolean; blob?: boolean };
        };
        const mode = data.mode || 'local';
        setServerMode(mode);

        const missing: string[] = [];
        if (data.configured && !data.configured.passcode) {
          missing.push('ADMIN_PASSCODE env var');
        }
        if (mode === 'vercel-unconfigured' || (mode !== 'local' && data.configured && !data.configured.blob)) {
          missing.push('a Public Vercel Blob store (BLOB_READ_WRITE_TOKEN)');
        }
        if (missing.length > 0) {
          setSetupHint(
            `One-time Vercel setup needed: add ${missing.join(' and ')} in Vercel Project Settings, then redeploy.`
          );
        }

        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) {
          await loadMedia();
        }
      } catch {
        setAuthError('Admin API server is not running. Start with npm start.');
      } finally {
        setCheckingAuth(false);
      }
    };
    void check();
  }, []);

  useEffect(() => {
    return () => {
      queuedFiles.forEach((q) => URL.revokeObjectURL(q.previewUrl));
    };
  }, [queuedFiles]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setAuthError(data.error || 'Invalid passcode.');
        return;
      }
      setPasscode('');
      setAuthenticated(true);
      await loadMedia();
    } catch {
      setAuthError('Could not connect to server.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleToggleMaintenance = async () => {
    const nextEnabled = !maintenanceMode;
    setTogglingMaintenance(true);
    setMaintenanceFeedback(null);
    try {
      const res = await fetch('/api/admin/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: nextEnabled,
          message: maintenanceMsgInput.trim(),
        }),
      });
      const data = (await res.json()) as {
        maintenanceMode?: boolean;
        maintenanceMessage?: string;
        error?: string;
      };
      if (!res.ok) {
        setMaintenanceFeedback(data.error || 'Could not update maintenance mode.');
        return;
      }
      const enabled = Boolean(data.maintenanceMode);
      setMaintenanceMode(enabled);
      if (data.maintenanceMessage) setMaintenanceMsgInput(data.maintenanceMessage);
      setMaintenanceFeedback(
        enabled
          ? 'Maintenance mode is ON — public visitors see the maintenance notice.'
          : 'Website is LIVE again for all visitors.'
      );
    } catch {
      setMaintenanceFeedback('Network error updating maintenance mode.');
    } finally {
      setTogglingMaintenance(false);
    }
  };

  const handleHeroFileSelect = async (file: File | null) => {
    if (!file) return;
    setUpdatingHero(true);
    setHeroMsg(null);
    try {
      let res: Response;
      if (serverMode === 'vercel-blob') {
        const blob = await upload(`hero/${Date.now()}-${sanitizeBlobName(file.name)}`, file, {
          access: 'public',
          handleUploadUrl: '/api/admin/blob-upload',
        });
        res = await fetch('/api/admin/register-hero', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: blob.url }),
        });
      } else {
        const formData = new FormData();
        formData.append('file', file);
        res = await fetch('/api/admin/hero-image', {
          method: 'POST',
          body: formData,
        });
      }
      const data = (await res.json()) as {
        heroImage?: string;
        error?: string;
        gallery?: { heroImage?: string; videos: PerformanceVideo[]; photos: GalleryPhoto[] };
      };
      if (!res.ok || !data.heroImage) {
        setHeroMsg({ type: 'err', text: data.error || 'Could not update hero image.' });
        return;
      }
      setHeroImage(data.heroImage);
      if (data.gallery) {
        onMediaUpdated(data.gallery.videos, data.gallery.photos, data.heroImage);
      }
      setHeroMsg({ type: 'ok', text: 'Hero stage portrait updated on the live website!' });
    } catch (err) {
      setHeroMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Network error while updating hero image.',
      });
    } finally {
      setUpdatingHero(false);
      if (heroInputRef.current) heroInputRef.current.value = '';
    }
  };

  const handleResetHero = async () => {
    setUpdatingHero(true);
    setHeroMsg(null);
    try {
      const res = await fetch('/api/admin/hero-image', { method: 'DELETE' });
      const data = (await res.json()) as {
        heroImage?: string;
        gallery?: { videos: PerformanceVideo[]; photos: GalleryPhoto[] };
      };
      if (res.ok && data.heroImage) {
        setHeroImage(data.heroImage);
        if (data.gallery) {
          onMediaUpdated(data.gallery.videos, data.gallery.photos, data.heroImage);
        }
        setHeroMsg({ type: 'ok', text: 'Hero portrait restored to default image.' });
      }
    } catch {
      setHeroMsg({ type: 'err', text: 'Could not reset hero image.' });
    } finally {
      setUpdatingHero(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
  };

  const handlePickFiles = (fileList: FileList | File[] | null, append = false) => {
    if (!fileList || fileList.length === 0) return;
    const incoming = Array.from(fileList);
    const mapped: QueuedMediaFile[] = incoming.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      file,
      previewUrl: URL.createObjectURL(file),
      isVideo: file.type.startsWith('video/'),
    }));

    const firstIsVid = mapped[0].isVideo;
    setUploadKind(firstIsVid ? 'video' : 'photo');
    setCategory(firstIsVid ? 'sufi' : 'stage');

    setQueuedFiles((prev) => {
      if (!append) {
        prev.forEach((q) => URL.revokeObjectURL(q.previewUrl));
        return mapped;
      }
      return [...prev, ...mapped];
    });

    if (incoming.length === 1 && !append && !title.trim()) {
      setTitle(incoming[0].name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
    }
    setUploadMsg(null);
  };

  const handleRemoveQueuedFile = (id: string) => {
    setQueuedFiles((prev) => {
      const target = prev.find((q) => q.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((q) => q.id !== id);
    });
  };

  const handleClearQueue = () => {
    queuedFiles.forEach((q) => URL.revokeObjectURL(q.previewUrl));
    setQueuedFiles([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const applyUploadedGalleryResponse = (res: {
    count?: number;
    items?: Array<{ kind: 'video' | 'photo' }>;
    gallery?: { heroImage?: string; videos: PerformanceVideo[]; photos: GalleryPhoto[] };
  }) => {
    if (!res.gallery) return;
    setVideos(res.gallery.videos);
    setPhotos(res.gallery.photos);
    onMediaUpdated(res.gallery.videos, res.gallery.photos, res.gallery.heroImage);
    const uploadedVideos = (res.items || []).filter((i) => i.kind === 'video').length;
    const uploadedPhotos = (res.items || []).filter((i) => i.kind === 'photo').length;
    setManageTab(uploadedVideos > 0 && uploadedPhotos === 0 ? 'videos' : 'photos');
    handleClearQueue();
    setTitle('');
    setCaption('');
    setUploadProgress(0);
    const total = res.count || queuedFiles.length;
    setUploadMsg({
      type: 'ok',
      text: `Uploaded and published ${total} ${total === 1 ? 'item' : 'items'} to the live gallery!`,
    });
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (queuedFiles.length === 0) {
      setUploadMsg({ type: 'err', text: 'Please select one or more images/videos first.' });
      return;
    }
    setUploading(true);
    setUploadProgress(0);
    setUploadMsg(null);

    if (serverMode === 'vercel-blob') {
      try {
        const uploadedMeta: Array<{ url: string; contentType: string; originalname: string }> = [];
        const totalFiles = queuedFiles.length;

        for (let idx = 0; idx < totalFiles; idx++) {
          const item = queuedFiles[idx];
          const blob = await upload(
            `media/${Date.now()}-${idx}-${sanitizeBlobName(item.file.name)}`,
            item.file,
            {
              access: 'public',
              handleUploadUrl: '/api/admin/blob-upload',
              multipart: item.file.size > 4 * 1024 * 1024,
              onUploadProgress: ({ percentage }) => {
                const overall = Math.round(((idx + percentage / 100) / totalFiles) * 95);
                setUploadProgress(overall);
              },
            }
          );
          uploadedMeta.push({
            url: blob.url,
            contentType: item.file.type || blob.contentType || 'application/octet-stream',
            originalname: item.file.name,
          });
        }

        const regRes = await fetch('/api/admin/register-batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            files: uploadedMeta,
            title: title.trim(),
            category,
            venue: venue.trim(),
            caption: caption.trim(),
            ensemble: ensemble.trim(),
            occasionId,
            layoutSpan,
            showTitle,
          }),
        });
        const data = (await regRes.json()) as {
          count?: number;
          items?: Array<{ kind: 'video' | 'photo' }>;
          error?: string;
          gallery?: { heroImage?: string; videos: PerformanceVideo[]; photos: GalleryPhoto[] };
        };
        if (regRes.ok && data.gallery) {
          setUploadProgress(100);
          applyUploadedGalleryResponse(data);
        } else {
          setUploadMsg({ type: 'err', text: data.error || 'Could not register uploaded media.' });
        }
      } catch (err) {
        setUploadMsg({
          type: 'err',
          text: err instanceof Error ? err.message : 'Network error during Blob upload.',
        });
      } finally {
        setUploading(false);
      }
      return;
    }

    const formData = new FormData();
    queuedFiles.forEach((q) => {
      formData.append('files', q.file);
    });
    formData.append('title', title.trim());
    formData.append('category', category);
    formData.append('venue', venue.trim());
    formData.append('caption', caption.trim());
    if (uploadKind === 'video') {
      formData.append('ensemble', ensemble.trim());
      formData.append('occasionId', occasionId);
    } else {
      formData.append('layoutSpan', layoutSpan);
      formData.append('showTitle', String(showTitle));
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/upload-batch');
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setUploadProgress(Math.round((ev.loaded / ev.total) * 100));
      }
    };
    xhr.onload = () => {
      setUploading(false);
      try {
        const res = JSON.parse(xhr.responseText) as {
          count?: number;
          items?: Array<{ kind: 'video' | 'photo' }>;
          error?: string;
          gallery?: { heroImage?: string; videos: PerformanceVideo[]; photos: GalleryPhoto[] };
        };
        if (xhr.status >= 200 && xhr.status < 300 && res.gallery) {
          applyUploadedGalleryResponse(res);
        } else {
          setUploadMsg({ type: 'err', text: res.error || 'Upload failed.' });
        }
      } catch {
        setUploadMsg({ type: 'err', text: 'Unexpected server response.' });
      }
    };
    xhr.onerror = () => {
      setUploading(false);
      setUploadMsg({ type: 'err', text: 'Network error during upload.' });
    };
    xhr.send(formData);
  };

  const startEditing = (kind: 'videos' | 'photos', item: PerformanceVideo | GalleryPhoto) => {
    setEditingId(item.id);
    setConfirmDeleteId(null);
    if (kind === 'videos') {
      const v = item as PerformanceVideo;
      setEditDraft({
        title: v.title,
        category: v.category,
        venue: v.venue,
        caption: v.caption,
        ensemble: v.ensemble,
        layoutSpan: 'standard',
        showTitle: true,
      });
    } else {
      const p = item as GalleryPhoto;
      setEditDraft({
        title: p.title,
        category: p.category,
        venue: p.venue,
        caption: p.caption,
        ensemble: '',
        layoutSpan: p.layoutSpan,
        showTitle: p.showTitle !== false,
      });
    }
  };

  const saveEdit = async (kind: 'videos' | 'photos', id: string) => {
    try {
      const res = await fetch(`/api/admin/media/${kind}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editDraft),
      });
      const data = (await res.json()) as {
        gallery?: { videos: PerformanceVideo[]; photos: GalleryPhoto[] };
      };
      if (res.ok && data.gallery) {
        setVideos(data.gallery.videos);
        setPhotos(data.gallery.photos);
        onMediaUpdated(data.gallery.videos, data.gallery.photos);
        setEditingId(null);
      }
    } catch {
      // ignore
    }
  };

  const handleDelete = async (kind: 'videos' | 'photos', id: string) => {
    try {
      const res = await fetch(`/api/admin/media/${kind}/${id}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as {
        gallery?: { videos: PerformanceVideo[]; photos: GalleryPhoto[] };
      };
      if (res.ok && data.gallery) {
        setVideos(data.gallery.videos);
        setPhotos(data.gallery.photos);
        onMediaUpdated(data.gallery.videos, data.gallery.photos);
        setConfirmDeleteId(null);
      }
    } catch {
      // ignore
    }
  };

  if (checkingAuth) {
    return (
      <div
        style={{
          minHeight: '100svh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--ink-secondary)',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.8rem',
          letterSpacing: '0.14em',
        }}
      >
        VERIFYING STUDIO ACCESS...
      </div>
    );
  }

  // Passcode Gate Screen
  if (!authenticated) {
    return (
      <div
        style={{
          minHeight: '100svh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '430px',
            background: 'var(--bg-elevated)',
            border: '1px solid rgba(217, 155, 78, 0.3)',
            borderRadius: '22px',
            padding: 'clamp(1.75rem, 4vw, 2.5rem)',
            boxShadow: '0 30px 90px rgba(0,0,0,0.8)',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'rgba(217, 155, 78, 0.14)',
              border: '1px solid rgba(217, 155, 78, 0.4)',
              color: 'var(--accent-gold)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.25rem',
            }}
          >
            <Lock size={22} />
          </div>

          <div
            className="font-mono-tech"
            style={{
              fontSize: '0.68rem',
              letterSpacing: '0.16em',
              color: 'var(--accent-gold)',
              marginBottom: '0.45rem',
            }}
          >
            SINGER GURMEET // GALLERY STUDIO
          </div>
          <h1
            className="font-display"
            style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.45rem' }}
          >
            Admin Access
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginBottom: '1.5rem' }}>
            Enter your private studio passcode to upload videos, add photos, or manage the live gallery.
          </p>

          {setupHint && (
            <div
              role="status"
              style={{
                padding: '0.75rem 0.95rem',
                borderRadius: '10px',
                background: 'rgba(217, 155, 78, 0.12)',
                border: '1px solid rgba(217, 155, 78, 0.45)',
                color: 'var(--accent-gold-bright)',
                fontSize: '0.82rem',
                lineHeight: 1.5,
                marginBottom: '1rem',
              }}
            >
              {setupHint}
            </div>
          )}

          {authError && (
            <div
              role="alert"
              style={{
                padding: '0.75rem 0.95rem',
                borderRadius: '10px',
                background: 'rgba(184, 74, 57, 0.16)',
                border: '1px solid rgba(184, 74, 57, 0.55)',
                color: '#ffb4a6',
                fontSize: '0.84rem',
                marginBottom: '1rem',
              }}
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="field-label" htmlFor="adminPasscode">
                Studio Passcode
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="adminPasscode"
                  type={showPasscode ? 'text' : 'password'}
                  autoFocus
                  required
                  placeholder="Enter passcode"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="admin-input"
                  style={{ paddingRight: '2.75rem' }}
                />
                <button
                  type="button"
                  aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                  onClick={() => setShowPasscode((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--ink-secondary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {showPasscode ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="btn-magnetic btn-primary-gold"
              style={{ width: '100%' }}
            >
              <span>{loggingIn ? 'Unlocking...' : 'Unlock Gallery Studio'}</span>
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <a
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                textDecoration: 'none',
              }}
            >
              <ArrowLeft size={14} /> Back to Public Website
            </a>
          </div>
        </div>

        <style>{`
          .field-label {
            display: block;
            font-family: var(--font-mono);
            font-size: 0.68rem;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            color: var(--ink-secondary);
            margin-bottom: 0.45rem;
          }
          .admin-input {
            width: 100%;
            padding: 0.85rem 1rem;
            border-radius: 12px;
            border: 1px solid var(--border-hairline);
            background: var(--bg-card);
            color: var(--ink-primary);
            font-family: var(--font-sans);
            font-size: 1rem;
            outline: none;
          }
          .admin-input:focus {
            border-color: var(--accent-gold);
          }
        `}</style>
      </div>
    );
  }

  // Authenticated Admin Studio Dashboard
  const activeVideoCats = VIDEO_CATEGORIES.filter((c) => c.id !== 'all');
  const activePhotoCats = GALLERY_CATEGORIES.filter((c) => c.id !== 'all');

  return (
    <div style={{ minHeight: '100svh', position: 'relative', zIndex: 2, paddingBottom: '4rem' }}>
      {/* Top Admin Header */}
      <header
        style={{
          borderBottom: '1px solid var(--border-hairline)',
          background: 'rgba(7, 6, 5, 0.9)',
          backdropFilter: 'blur(16px)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          paddingBlock: '1rem',
        }}
      >
        <div
          className="container-editorial"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <div>
            <div
              className="font-mono-tech"
              style={{ fontSize: '0.66rem', letterSpacing: '0.15em', color: 'var(--accent-gold)' }}
            >
              SGJ. GALLERY STUDIO
            </div>
            <div className="font-display" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              Media Upload & Gallery Manager
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span
              className="font-mono-tech"
              style={{
                fontSize: '0.7rem',
                color: 'var(--ink-secondary)',
                padding: '0.45rem 0.85rem',
                borderRadius: '999px',
                border: '1px solid var(--border-hairline)',
              }}
            >
              {videos.length} VIDEOS · {photos.length} PHOTOS
            </span>

            <a
              href="/"
              className="btn-magnetic"
              style={{ padding: '0.55rem 1.1rem', fontSize: '0.8rem' }}
            >
              <ArrowLeft size={14} />
              <span>Live Site</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.55rem 1rem',
                borderRadius: '999px',
                border: '1px solid rgba(184, 74, 57, 0.45)',
                background: 'rgba(184, 74, 57, 0.12)',
                color: '#ffb4a6',
                fontSize: '0.8rem',
                cursor: 'pointer',
              }}
            >
              <LogOut size={14} />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </header>

      <div className="container-editorial" style={{ paddingTop: '2.25rem' }}>
        {/* Website Status & Maintenance Mode Toggle */}
        <div
          style={{
            background: maintenanceMode
              ? 'rgba(184, 74, 57, 0.1)'
              : 'var(--bg-elevated)',
            border: `1px solid ${
              maintenanceMode ? 'rgba(184, 74, 57, 0.5)' : 'var(--border-hairline)'
            }`,
            borderRadius: '22px',
            padding: 'clamp(1.2rem, 2.5vw, 1.65rem)',
            marginBottom: '1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flex: '1 1 320px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: maintenanceMode
                  ? 'rgba(184, 74, 57, 0.22)'
                  : 'rgba(217, 155, 78, 0.14)',
                border: `1px solid ${
                  maintenanceMode ? 'rgba(184, 74, 57, 0.6)' : 'rgba(217, 155, 78, 0.35)'
                }`,
                color: maintenanceMode ? '#ffb4a6' : 'var(--accent-gold)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {maintenanceMode ? <Wrench size={20} /> : <Power size={20} />}
            </div>

            <div style={{ flex: 1 }}>
              <div
                className="font-mono-tech"
                style={{
                  fontSize: '0.66rem',
                  letterSpacing: '0.14em',
                  color: maintenanceMode ? '#ffb4a6' : 'var(--accent-gold)',
                  marginBottom: '0.2rem',
                }}
              >
                {maintenanceMode
                  ? '● MAINTENANCE MODE ACTIVE — PUBLIC SITE SHUT DOWN'
                  : '● WEBSITE LIVE — PUBLIC ACCESS ENABLED'}
              </div>
              <div className="font-display" style={{ fontSize: '1.18rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Site Availability Toggle
              </div>
              <input
                type="text"
                aria-label="Maintenance mode message"
                placeholder="Please come back after sometime."
                value={maintenanceMsgInput}
                onChange={(e) => setMaintenanceMsgInput(e.target.value)}
                className="admin-input"
                style={{ maxWidth: '540px', padding: '0.55rem 0.85rem', fontSize: '0.84rem' }}
              />
              {maintenanceFeedback && (
                <div
                  style={{
                    marginTop: '0.45rem',
                    fontSize: '0.8rem',
                    color: maintenanceMode ? '#ffb4a6' : 'var(--accent-gold-bright)',
                  }}
                >
                  {maintenanceFeedback}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={maintenanceMode}
            disabled={togglingMaintenance}
            onClick={handleToggleMaintenance}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.72rem 1.25rem',
              borderRadius: '999px',
              border: `1px solid ${
                maintenanceMode ? 'rgba(217, 155, 78, 0.6)' : 'rgba(184, 74, 57, 0.55)'
              }`,
              background: maintenanceMode
                ? 'var(--accent-gold)'
                : 'rgba(184, 74, 57, 0.16)',
              color: maintenanceMode ? 'var(--bg-void)' : '#ffd0c7',
              fontWeight: 600,
              fontSize: '0.84rem',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Power size={15} />
            <span>
              {togglingMaintenance
                ? 'Updating...'
                : maintenanceMode
                ? 'Bring Website Live'
                : 'Enable Maintenance Mode'}
            </span>
          </button>
        </div>

        {/* Hero Stage Portrait Updater */}
        <div
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid rgba(217, 155, 78, 0.25)',
            borderRadius: '22px',
            padding: 'clamp(1.25rem, 2.8vw, 1.85rem)',
            marginBottom: '1.75rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <img
              src={heroImage}
              alt="Current Hero Stage Portrait"
              style={{
                width: '88px',
                height: '116px',
                objectFit: 'cover',
                objectPosition: 'center top',
                borderRadius: '12px',
                border: '1px solid rgba(217, 155, 78, 0.35)',
                background: '#080706',
                flexShrink: 0,
              }}
            />
            <div>
              <div
                className="font-mono-tech"
                style={{
                  fontSize: '0.66rem',
                  letterSpacing: '0.14em',
                  color: 'var(--accent-gold)',
                  marginBottom: '0.25rem',
                }}
              >
                MAIN HOME BANNER // HERO PORTRAIT
              </div>
              <h2 className="font-display" style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                Hero Stage Portrait
              </h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', maxWidth: '48ch' }}>
                Replace the main portrait displayed next to “SINGER Gurmeet” at the top of the home page.
              </p>
              {heroMsg && (
                <div
                  style={{
                    marginTop: '0.55rem',
                    fontSize: '0.82rem',
                    color: heroMsg.type === 'ok' ? 'var(--accent-gold-bright)' : '#ffb4a6',
                  }}
                >
                  {heroMsg.text}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              ref={heroInputRef}
              type="file"
              accept="image/*"
              aria-label="Upload new hero portrait image"
              style={{ display: 'none' }}
              onChange={(e) => void handleHeroFileSelect(e.target.files?.[0] || null)}
            />
            <button
              type="button"
              disabled={updatingHero}
              onClick={() => heroInputRef.current?.click()}
              className="btn-magnetic btn-primary-gold"
              style={{ padding: '0.72rem 1.35rem', fontSize: '0.84rem' }}
            >
              <UploadCloud size={16} />
              <span>{updatingHero ? 'Updating...' : 'Update Hero Image'}</span>
            </button>

            {heroImage !== DEFAULT_HERO_IMAGE && (
              <button
                type="button"
                disabled={updatingHero}
                onClick={handleResetHero}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.7rem 1.1rem',
                  borderRadius: '999px',
                  border: '1px solid var(--border-hairline)',
                  background: 'transparent',
                  color: 'var(--ink-secondary)',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={14} />
                <span>Reset Default</span>
              </button>
            )}
          </div>
        </div>

        <div className="admin-grid">
          {/* Left: Upload Media Form */}
          <div
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-hairline)',
              borderRadius: '22px',
              padding: 'clamp(1.35rem, 3vw, 2rem)',
            }}
          >
            <h2
              className="font-display"
              style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.35rem' }}
            >
              Upload Photos or Videos (Multi-Select)
            </h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginBottom: '1.35rem' }}>
              Select multiple photos at once or a video reel—uploads appear immediately on the live website.
            </p>

            {uploadMsg && (
              <div
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  marginBottom: '1.1rem',
                  fontSize: '0.84rem',
                  background:
                    uploadMsg.type === 'ok'
                      ? 'rgba(217, 155, 78, 0.14)'
                      : 'rgba(184, 74, 57, 0.16)',
                  border: `1px solid ${
                    uploadMsg.type === 'ok'
                      ? 'rgba(217, 155, 78, 0.45)'
                      : 'rgba(184, 74, 57, 0.55)'
                  }`,
                  color: uploadMsg.type === 'ok' ? 'var(--accent-gold-bright)' : '#ffb4a6',
                }}
              >
                {uploadMsg.text}
              </div>
            )}

            <form onSubmit={handleUploadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {/* Drag & Drop File Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  handlePickFiles(e.dataTransfer.files, queuedFiles.length > 0);
                }}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: `1.5px dashed ${
                    dragActive ? 'var(--accent-gold)' : 'rgba(217, 155, 78, 0.35)'
                  }`,
                  background: dragActive ? 'rgba(217, 155, 78, 0.08)' : 'var(--bg-card)',
                  borderRadius: '16px',
                  padding: '1.35rem 1rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,video/mp4,video/webm,video/quicktime"
                  style={{ display: 'none' }}
                  onChange={(e) => handlePickFiles(e.target.files, queuedFiles.length > 0)}
                />

                {queuedFiles.length === 1 ? (
                  <div>
                    {queuedFiles[0].isVideo ? (
                      <video
                        src={queuedFiles[0].previewUrl}
                        controls
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          width: '100%',
                          maxHeight: '200px',
                          borderRadius: '10px',
                          background: '#050403',
                          marginBottom: '0.6rem',
                        }}
                      />
                    ) : (
                      <img
                        src={queuedFiles[0].previewUrl}
                        alt="Upload preview"
                        style={{
                          width: '100%',
                          maxHeight: '200px',
                          objectFit: 'cover',
                          borderRadius: '10px',
                          marginBottom: '0.6rem',
                        }}
                      />
                    )}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        fontSize: '0.8rem',
                        color: 'var(--accent-gold-bright)',
                      }}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {queuedFiles[0].file.name} ({(queuedFiles[0].file.size / (1024 * 1024)).toFixed(2)} MB)
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClearQueue();
                        }}
                        style={{
                          background: 'rgba(184, 74, 57, 0.2)',
                          border: '1px solid rgba(184, 74, 57, 0.5)',
                          color: '#ffb4a6',
                          borderRadius: '999px',
                          padding: '0.2rem 0.65rem',
                          fontSize: '0.72rem',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                ) : queuedFiles.length > 1 ? (
                  <div onClick={(e) => e.stopPropagation()}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '0.75rem',
                        gap: '0.5rem',
                      }}
                    >
                      <span
                        className="font-mono-tech"
                        style={{ fontSize: '0.72rem', color: 'var(--accent-gold-bright)' }}
                      >
                        {queuedFiles.length} FILES SELECTED
                      </span>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          style={{
                            background: 'rgba(217, 155, 78, 0.14)',
                            border: '1px solid rgba(217, 155, 78, 0.45)',
                            color: 'var(--accent-gold-bright)',
                            borderRadius: '999px',
                            padding: '0.25rem 0.7rem',
                            fontSize: '0.72rem',
                            cursor: 'pointer',
                          }}
                        >
                          + Add More
                        </button>
                        <button
                          type="button"
                          onClick={handleClearQueue}
                          style={{
                            background: 'rgba(184, 74, 57, 0.2)',
                            border: '1px solid rgba(184, 74, 57, 0.5)',
                            color: '#ffb4a6',
                            borderRadius: '999px',
                            padding: '0.25rem 0.7rem',
                            fontSize: '0.72rem',
                            cursor: 'pointer',
                          }}
                        >
                          Clear All
                        </button>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(78px, 1fr))',
                        gap: '0.55rem',
                        maxHeight: '210px',
                        overflowY: 'auto',
                        paddingRight: '2px',
                      }}
                    >
                      {queuedFiles.map((q) => (
                        <div
                          key={q.id}
                          style={{
                            position: 'relative',
                            aspectRatio: '1 / 1',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            border: '1px solid var(--border-hairline)',
                            background: '#050403',
                          }}
                        >
                          {q.isVideo ? (
                            <video
                              src={q.previewUrl}
                              muted
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            <img
                              src={q.previewUrl}
                              alt={q.file.name}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          )}
                          <button
                            type="button"
                            aria-label={`Remove ${q.file.name}`}
                            onClick={() => handleRemoveQueuedFile(q.id)}
                            style={{
                              position: 'absolute',
                              top: '4px',
                              right: '4px',
                              width: '20px',
                              height: '20px',
                              borderRadius: '50%',
                              border: 'none',
                              background: 'rgba(7, 6, 5, 0.85)',
                              color: '#ffb4a6',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                    <UploadCloud size={28} style={{ color: 'var(--accent-gold)' }} />
                    <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>
                      Click or drag & drop multiple Photos or a Video
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                      Multi-select up to 30 files · JPG, PNG, WebP, MP4, WebM, MOV
                    </div>
                  </div>
                )}
              </div>

              {/* Media Kind Switcher */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setUploadKind('photo');
                    setCategory('stage');
                  }}
                  style={{
                    padding: '0.65rem',
                    borderRadius: '10px',
                    border: `1px solid ${
                      uploadKind === 'photo' ? 'var(--accent-gold)' : 'var(--border-hairline)'
                    }`,
                    background:
                      uploadKind === 'photo' ? 'rgba(217, 155, 78, 0.14)' : 'var(--bg-card)',
                    color: 'var(--ink-primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                  }}
                >
                  <ImageIcon size={15} /> Image Gallery
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUploadKind('video');
                    setCategory('sufi');
                  }}
                  style={{
                    padding: '0.65rem',
                    borderRadius: '10px',
                    border: `1px solid ${
                      uploadKind === 'video' ? 'var(--accent-gold)' : 'var(--border-hairline)'
                    }`,
                    background:
                      uploadKind === 'video' ? 'rgba(217, 155, 78, 0.14)' : 'var(--bg-card)',
                    color: 'var(--ink-primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                  }}
                >
                  <Film size={15} /> Video Gallery
                </button>
              </div>

              <div>
                {uploadKind === 'photo' && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.6rem 0.85rem',
                      borderRadius: '10px',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-hairline)',
                      marginBottom: '0.65rem',
                    }}
                  >
                    <span style={{ fontSize: '0.82rem', color: 'var(--ink-primary)' }}>
                      Display title on website?
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={showTitle}
                      aria-label="Display title on website"
                      onClick={() => setShowTitle((v) => !v)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        padding: '0.3rem 0.75rem',
                        borderRadius: '999px',
                        border: `1px solid ${
                          showTitle ? 'var(--accent-gold)' : 'var(--border-hairline)'
                        }`,
                        background: showTitle
                          ? 'rgba(217, 155, 78, 0.2)'
                          : 'rgba(243, 237, 226, 0.04)',
                        color: showTitle ? 'var(--accent-gold-bright)' : 'var(--ink-secondary)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.68rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <span>{showTitle ? 'SHOW' : 'HIDE'}</span>
                    </button>
                  </div>
                )}

                <label className="field-label" htmlFor="uploadTitle">
                  {queuedFiles.length > 1
                    ? 'Batch Title Prefix (Optional — defaults to filenames)'
                    : showTitle || uploadKind === 'video'
                    ? 'Title *'
                    : 'Title (Hidden on website)'}
                </label>
                <input
                  id="uploadTitle"
                  type="text"
                  required={queuedFiles.length <= 1 && (uploadKind === 'video' || showTitle)}
                  placeholder={
                    queuedFiles.length > 1
                      ? 'e.g., Sangeet Night Prayagraj (leaves blank to use filenames)'
                      : 'e.g., Sangeet Night Highlights — Prayagraj'
                  }
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="admin-input"
                  style={{ opacity: uploadKind === 'photo' && !showTitle ? 0.6 : 1 }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div>
                  <label className="field-label" htmlFor="uploadCategory">
                    Category
                  </label>
                  <select
                    id="uploadCategory"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="admin-input"
                  >
                    {(uploadKind === 'video' ? activeVideoCats : activePhotoCats).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                {uploadKind === 'photo' ? (
                  <div>
                    <label className="field-label" htmlFor="uploadSpan">
                      Grid Size
                    </label>
                    <select
                      id="uploadSpan"
                      value={layoutSpan}
                      onChange={(e) =>
                        setLayoutSpan(e.target.value as 'wide' | 'tall' | 'standard')
                      }
                      className="admin-input"
                    >
                      <option value="standard">Standard</option>
                      <option value="wide">Wide Feature</option>
                      <option value="tall">Tall Portrait</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="field-label" htmlFor="uploadOccasion">
                      Booking Occasion Tag
                    </label>
                    <select
                      id="uploadOccasion"
                      value={occasionId}
                      onChange={(e) => setOccasionId(e.target.value)}
                      className="admin-input"
                    >
                      {BOOKING_OCCASIONS.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="field-label" htmlFor="uploadVenue">
                  Venue / Location
                </label>
                <input
                  id="uploadVenue"
                  type="text"
                  placeholder="e.g., Hotel Kanha Shyam, Prayagraj"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  className="admin-input"
                />
              </div>

              {uploadKind === 'video' && (
                <div>
                  <label className="field-label" htmlFor="uploadEnsemble">
                    Ensemble / Setup
                  </label>
                  <input
                    id="uploadEnsemble"
                    type="text"
                    placeholder="e.g., Live Band"
                    value={ensemble}
                    onChange={(e) => setEnsemble(e.target.value)}
                    className="admin-input"
                  />
                </div>
              )}

              <div>
                <label className="field-label" htmlFor="uploadCaption">
                  Caption / Description
                </label>
                <textarea
                  id="uploadCaption"
                  rows={2}
                  placeholder="Short description of this show moment..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="admin-input"
                  style={{ resize: 'vertical' }}
                />
              </div>

              {uploading && (
                <div style={{ width: '100%' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.75rem',
                      color: 'var(--accent-gold)',
                      marginBottom: '0.35rem',
                    }}
                  >
                    <span>Uploading to gallery...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div
                    style={{
                      height: '4px',
                      borderRadius: '999px',
                      background: 'rgba(243, 237, 226, 0.1)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${uploadProgress}%`,
                        height: '100%',
                        background: 'var(--accent-gold)',
                      }}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={uploading}
                className="btn-magnetic btn-primary-gold"
                style={{ width: '100%' }}
              >
                <Plus size={16} />
                <span>
                  {uploading
                    ? 'Uploading...'
                    : queuedFiles.length > 1
                    ? `Publish ${queuedFiles.length} Files to ${
                        uploadKind === 'video' ? 'Video' : 'Image'
                      } Gallery`
                    : `Publish to ${uploadKind === 'video' ? 'Video' : 'Image'} Gallery`}
                </span>
              </button>
            </form>
          </div>

          {/* Right: Manage Existing Gallery */}
          <div
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-hairline)',
              borderRadius: '22px',
              padding: 'clamp(1.35rem, 3vw, 2rem)',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
                marginBottom: '1.5rem',
              }}
            >
              <h2 className="font-display" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                Manage Live Gallery
              </h2>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setManageTab('videos')}
                  style={{
                    padding: '0.48rem 0.95rem',
                    borderRadius: '999px',
                    border: `1px solid ${
                      manageTab === 'videos' ? 'var(--accent-gold)' : 'var(--border-hairline)'
                    }`,
                    background:
                      manageTab === 'videos' ? 'var(--accent-gold)' : 'transparent',
                    color: manageTab === 'videos' ? 'var(--bg-void)' : 'var(--ink-secondary)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  VIDEOS ({videos.length})
                </button>
                <button
                  type="button"
                  onClick={() => setManageTab('photos')}
                  style={{
                    padding: '0.48rem 0.95rem',
                    borderRadius: '999px',
                    border: `1px solid ${
                      manageTab === 'photos' ? 'var(--accent-gold)' : 'var(--border-hairline)'
                    }`,
                    background:
                      manageTab === 'photos' ? 'var(--accent-gold)' : 'transparent',
                    color: manageTab === 'photos' ? 'var(--bg-void)' : 'var(--ink-secondary)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  IMAGES ({photos.length})
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              {(manageTab === 'videos' ? videos : photos).map((item) => {
                const isEditing = editingId === item.id;
                const isConfirmDelete = confirmDeleteId === item.id;
                const thumbSrc =
                  manageTab === 'videos'
                    ? (item as PerformanceVideo).poster
                    : (item as GalleryPhoto).image;

                return (
                  <div
                    key={item.id}
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-hairline)',
                      borderRadius: '14px',
                      padding: '1rem',
                    }}
                  >
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '92px 1fr auto',
                        gap: '1rem',
                        alignItems: 'center',
                      }}
                      className="manage-item-row"
                    >
                      {manageTab === 'videos' ? (
                        <video
                          src={(item as PerformanceVideo).videoUrl}
                          poster={thumbSrc}
                          muted
                          playsInline
                          style={{
                            width: '92px',
                            height: '66px',
                            objectFit: 'cover',
                            borderRadius: '8px',
                            background: '#050403',
                          }}
                        />
                      ) : (
                        <img
                          src={thumbSrc}
                          alt={item.title}
                          style={{
                            width: '92px',
                            height: '66px',
                            objectFit: 'cover',
                            borderRadius: '8px',
                          }}
                        />
                      )}

                      <div style={{ minWidth: 0 }}>
                        <div
                          className="font-mono-tech"
                          style={{
                            fontSize: '0.62rem',
                            color: 'var(--accent-gold)',
                            letterSpacing: '0.1em',
                          }}
                        >
                          {item.code} · {item.categoryLabel.toUpperCase()}
                          {manageTab === 'photos' &&
                            (item as GalleryPhoto).showTitle === false && (
                              <span style={{ color: 'var(--ink-secondary)' }}> · TITLE HIDDEN</span>
                            )}
                        </div>
                        <div
                          style={{
                            fontWeight: 600,
                            fontSize: '0.98rem',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {item.title}
                        </div>
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--ink-secondary)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {item.venue}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <button
                          type="button"
                          aria-label={`Edit ${item.title}`}
                          onClick={() =>
                            isEditing ? setEditingId(null) : startEditing(manageTab, item)
                          }
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            border: '1px solid var(--border-hairline)',
                            background: isEditing ? 'var(--accent-gold)' : 'transparent',
                            color: isEditing ? 'var(--bg-void)' : 'var(--ink-primary)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          {isEditing ? <X size={15} /> : <Edit3 size={15} />}
                        </button>

                        {isConfirmDelete ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(manageTab, item.id)}
                            style={{
                              padding: '0.4rem 0.75rem',
                              borderRadius: '999px',
                              border: '1px solid rgba(184, 74, 57, 0.7)',
                              background: 'rgba(184, 74, 57, 0.28)',
                              color: '#ffd0c7',
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Confirm?
                          </button>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Delete ${item.title}`}
                            onClick={() => setConfirmDeleteId(item.id)}
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '50%',
                              border: '1px solid var(--border-hairline)',
                              background: 'transparent',
                              color: '#e58d7c',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Inline Edit Panel */}
                    {isEditing && (
                      <div
                        style={{
                          marginTop: '1rem',
                          paddingTop: '1rem',
                          borderTop: '1px solid var(--border-hairline)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.75rem',
                        }}
                      >
                        {manageTab === 'photos' && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '0.75rem',
                              padding: '0.58rem 0.85rem',
                              borderRadius: '10px',
                              background: 'var(--bg-elevated)',
                              border: '1px solid var(--border-hairline)',
                            }}
                          >
                            <span style={{ fontSize: '0.82rem', color: 'var(--ink-primary)' }}>
                              Display title on website?
                            </span>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={editDraft.showTitle}
                              aria-label="Display title on website for this photo"
                              onClick={() =>
                                setEditDraft((d) => ({ ...d, showTitle: !d.showTitle }))
                              }
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.45rem',
                                padding: '0.3rem 0.75rem',
                                borderRadius: '999px',
                                border: `1px solid ${
                                  editDraft.showTitle
                                    ? 'var(--accent-gold)'
                                    : 'var(--border-hairline)'
                                }`,
                                background: editDraft.showTitle
                                  ? 'rgba(217, 155, 78, 0.2)'
                                  : 'rgba(243, 237, 226, 0.04)',
                                color: editDraft.showTitle
                                  ? 'var(--accent-gold-bright)'
                                  : 'var(--ink-secondary)',
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.68rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              <span>{editDraft.showTitle ? 'SHOW' : 'HIDE'}</span>
                            </button>
                          </div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                          <div>
                            <label className="field-label">Title</label>
                            <input
                              type="text"
                              value={editDraft.title}
                              onChange={(e) =>
                                setEditDraft((d) => ({ ...d, title: e.target.value }))
                              }
                              className="admin-input"
                              style={{
                                opacity: manageTab === 'photos' && !editDraft.showTitle ? 0.6 : 1,
                              }}
                            />
                          </div>
                          <div>
                            <label className="field-label">Category</label>
                            <select
                              value={editDraft.category}
                              onChange={(e) =>
                                setEditDraft((d) => ({ ...d, category: e.target.value }))
                              }
                              className="admin-input"
                            >
                              {(manageTab === 'videos' ? activeVideoCats : activePhotoCats).map(
                                (c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.label}
                                  </option>
                                )
                              )}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="field-label">Venue</label>
                          <input
                            type="text"
                            value={editDraft.venue}
                            onChange={(e) =>
                              setEditDraft((d) => ({ ...d, venue: e.target.value }))
                            }
                            className="admin-input"
                          />
                        </div>

                        <div>
                          <label className="field-label">Caption</label>
                          <textarea
                            rows={2}
                            value={editDraft.caption}
                            onChange={(e) =>
                              setEditDraft((d) => ({ ...d, caption: e.target.value }))
                            }
                            className="admin-input"
                          />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            style={{
                              padding: '0.5rem 1rem',
                              borderRadius: '999px',
                              border: '1px solid var(--border-hairline)',
                              background: 'transparent',
                              color: 'var(--ink-secondary)',
                              fontSize: '0.8rem',
                              cursor: 'pointer',
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => saveEdit(manageTab, item.id)}
                            className="btn-magnetic btn-primary-gold"
                            style={{ padding: '0.5rem 1.15rem', fontSize: '0.8rem' }}
                          >
                            <Check size={14} />
                            <span>Save Changes</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .admin-grid {
          display: grid;
          grid-template-columns: 0.92fr 1.08fr;
          gap: 1.75rem;
          align-items: start;
        }
        .field-label {
          display: block;
          font-family: var(--font-mono);
          font-size: 0.66rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--ink-secondary);
          margin-bottom: 0.4rem;
        }
        .admin-input {
          width: 100%;
          padding: 0.72rem 0.9rem;
          border-radius: 10px;
          border: 1px solid var(--border-hairline);
          background: var(--bg-card);
          color: var(--ink-primary);
          font-family: var(--font-sans);
          font-size: 0.92rem;
          outline: none;
          color-scheme: dark;
        }
        .admin-input:focus {
          border-color: var(--accent-gold);
        }
        @media (max-width: 960px) {
          .admin-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 520px) {
          .manage-item-row {
            grid-template-columns: 72px 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
