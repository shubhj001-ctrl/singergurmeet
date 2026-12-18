import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const UPLOADS_IMG_DIR = path.join(PUBLIC_DIR, 'uploads', 'images');
const UPLOADS_VID_DIR = path.join(PUBLIC_DIR, 'uploads', 'videos');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const GALLERY_FILE = path.join(DATA_DIR, 'gallery.json');

const PORT = Number(process.env.API_PORT || process.env.PORT || 4173);
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || '';
const SESSION_COOKIE = 'sgj_admin_session';

if (!ADMIN_PASSCODE) {
  console.warn('[warn] ADMIN_PASSCODE is not set in .env — admin login will reject all attempts.');
}

const SESSION_SECRET = crypto
  .createHash('sha256')
  .update(`${ADMIN_PASSCODE || crypto.randomBytes(16).toString('hex')}:sgj-session-key`)
  .digest();

fs.mkdirSync(UPLOADS_IMG_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_VID_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

const DEFAULT_HERO_IMAGE = '/images/hero-gurmeet.jpg';

const INITIAL_GALLERY = {
  maintenanceMode: false,
  maintenanceMessage: 'Please come back after sometime.',
  heroImage: DEFAULT_HERO_IMAGE,
  videos: [
    {
      id: 'reel-sufi',
      code: 'REEL // 01',
      category: 'sufi',
      categoryLabel: 'Sufi & Mehfil',
      title: 'Kun Faya Kun — Candlelit Courtyard',
      venue: 'Civil Lines Heritage Lawn, Prayagraj',
      caption:
        'Intimate late-evening Sufi mehfil under warm Edison tungsten bulbs with acoustic strings and slow-burn qawwali build-ups.',
      duration: '00:10 REEL',
      ensemble: 'Acoustic Trio / Sufi Quartet',
      occasionId: 'sufi',
      bandId: 'trio',
      videoUrl: '/videos/sufi-mehfil.mp4',
      poster: '/images/format-mehfil.jpg',
    },
    {
      id: 'reel-wedding',
      code: 'REEL // 02',
      category: 'wedding',
      categoryLabel: 'Wedding & Sangeet',
      title: 'Royal Sangeet — Full Band Peak Hour',
      venue: 'Naini Grand Banquet Lawn, Prayagraj',
      caption:
        'High-voltage Bollywood and Punjabi medley driving 400+ wedding guests onto the dance floor with live dholak, bass, and brass energy.',
      duration: '00:10 REEL',
      ensemble: '7-Piece Grand Concert Band',
      occasionId: 'wedding',
      bandId: 'arena-7',
      videoUrl: '/videos/wedding-sangeet.mp4',
      poster: '/images/stage-prayagraj.jpg',
    },
    {
      id: 'reel-campus',
      code: 'REEL // 03',
      category: 'campus',
      categoryLabel: 'Campus & Arena',
      title: 'Sangam Twilight — Open-Air Headliner',
      venue: 'University & Sangam Grounds, Prayagraj',
      caption:
        'Commanding arena vocal delivery and call-and-response stadium choruses tailored for Prayagraj’s largest campus fests and galas.',
      duration: '00:10 REEL',
      ensemble: '5-Piece Concert Ensemble',
      occasionId: 'campus',
      bandId: 'sufi-5',
      videoUrl: '/videos/campus-concert.mp4',
      poster: '/images/hero-gurmeet.jpg',
    },
    {
      id: 'reel-unplugged',
      code: 'REEL // 04',
      category: 'unplugged',
      categoryLabel: 'Unplugged',
      title: 'Midnight Unplugged — Voice & Strings',
      venue: 'George Town Private Soirée, Prayagraj',
      caption:
        'Pure near-field vocal warmth with zero backing tracks. Built for milestone anniversaries, VIP lounges, and terrace house concerts.',
      duration: '00:10 REEL',
      ensemble: 'Unplugged Duo (Vocal + Guitar)',
      occasionId: 'private',
      bandId: 'solo',
      videoUrl: '/videos/unplugged-session.mp4',
      poster: '/images/format-mehfil.jpg',
    },
  ],
  photos: [
    {
      id: 'img-01',
      code: 'FRAME // 01',
      category: 'stage',
      categoryLabel: 'Live Stage',
      title: 'Sangam Twilight Headliner',
      venue: 'Sangam Cultural Stage, Prayagraj',
      caption:
        'Warm golden stage beams cutting through evening mist as the full band locks into the chorus.',
      image: '/images/stage-prayagraj.jpg',
      layoutSpan: 'wide',
    },
    {
      id: 'img-02',
      code: 'FRAME // 02',
      category: 'stage',
      categoryLabel: 'Live Stage',
      title: 'In the Spotlight — Close Vocal',
      venue: 'Civil Lines Auditorium, Prayagraj',
      caption: 'Raw vocal dynamics on vintage studio condenser under single tungsten rim lighting.',
      image: '/images/hero-gurmeet.jpg',
      layoutSpan: 'tall',
    },
    {
      id: 'img-03',
      code: 'FRAME // 03',
      category: 'wedding',
      categoryLabel: 'Wedding Nights',
      title: 'Royal Sangeet Floor',
      venue: 'Naini Grand Banquet Lawn, Prayagraj',
      caption: 'Sparkler haze, brass percussion, and 400+ guests singing every chorus in unison.',
      image: '/images/gallery-sangeet.jpg',
      layoutSpan: 'wide',
    },
    {
      id: 'img-04',
      code: 'FRAME // 04',
      category: 'mehfil',
      categoryLabel: 'Mehfil & Acoustic',
      title: 'Strings & Brass Resonance',
      venue: 'George Town Courtyard, Prayagraj',
      caption: 'Acoustic guitar and vintage brass mic warm-up before an intimate Sufi mehfil.',
      image: '/images/format-mehfil.jpg',
      layoutSpan: 'standard',
    },
    {
      id: 'img-05',
      code: 'FRAME // 05',
      category: 'stage',
      categoryLabel: 'Live Stage',
      title: 'From Stage to Crowd',
      venue: 'University & Cantt Arena, Prayagraj',
      caption: 'Over-the-shoulder perspective looking out across a sea of illuminated hands.',
      image: '/images/gallery-crowd.jpg',
      layoutSpan: 'wide',
    },
    {
      id: 'img-06',
      code: 'FRAME // 06',
      category: 'backstage',
      categoryLabel: 'Backstage',
      title: 'Green Room Quiet Before Cue',
      venue: 'Backstage Prep, Prayagraj',
      caption:
        'Acoustic guitar, tabla, and condenser mic resting under a single warm dressing-room bulb.',
      image: '/images/gallery-backstage.jpg',
      layoutSpan: 'standard',
    },
  ],
};

function readGallery() {
  if (!fs.existsSync(GALLERY_FILE)) {
    fs.writeFileSync(GALLERY_FILE, JSON.stringify(INITIAL_GALLERY, null, 2), 'utf8');
    return structuredClone(INITIAL_GALLERY);
  }
  try {
    const raw = fs.readFileSync(GALLERY_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      maintenanceMode: Boolean(parsed.maintenanceMode),
      maintenanceMessage:
        typeof parsed.maintenanceMessage === 'string' && parsed.maintenanceMessage.trim()
          ? parsed.maintenanceMessage
          : 'Please come back after sometime.',
      heroImage:
        typeof parsed.heroImage === 'string' && parsed.heroImage.trim()
          ? parsed.heroImage
          : DEFAULT_HERO_IMAGE,
      videos: Array.isArray(parsed.videos) ? parsed.videos : [],
      photos: Array.isArray(parsed.photos) ? parsed.photos : [],
    };
  } catch {
    return structuredClone(INITIAL_GALLERY);
  }
}

function writeGallery(data) {
  fs.writeFileSync(GALLERY_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function parseCookies(cookieHeader = '') {
  const cookies = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    cookies[k] = decodeURIComponent(v);
  }
  return cookies;
}

function createSessionToken() {
  const expiresAt = Date.now() + 1000 * 60 * 60 * 12; // 12 hours
  const payload = String(expiresAt);
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !ADMIN_PASSCODE) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

function verifyPasscode(submitted) {
  if (!ADMIN_PASSCODE || typeof submitted !== 'string') return false;
  const a = crypto.createHash('sha256').update(submitted).digest();
  const b = crypto.createHash('sha256').update(ADMIN_PASSCODE).digest();
  return crypto.timingSafeEqual(a, b);
}

function requireAdmin(req, res, next) {
  const cookies = parseCookies(req.headers.cookie);
  if (!verifySessionToken(cookies[SESSION_COOKIE])) {
    return res.status(401).json({ error: 'Unauthorized — please unlock with your admin passcode.' });
  }
  return next();
}

const CATEGORY_LABELS = {
  video: {
    sufi: 'Sufi & Mehfil',
    wedding: 'Wedding & Sangeet',
    campus: 'Campus & Arena',
    unplugged: 'Unplugged',
  },
  photo: {
    stage: 'Live Stage',
    wedding: 'Wedding Nights',
    mehfil: 'Mehfil & Acoustic',
    backstage: 'Backstage',
  },
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const isVideo = file.mimetype.startsWith('video/');
    cb(null, isVideo ? UPLOADS_VID_DIR : UPLOADS_IMG_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.bin';
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 40)
      .toLowerCase();
    cb(null, `${Date.now()}-${base || 'media'}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 150 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
      'image/gif',
      'video/mp4',
      'video/webm',
      'video/quicktime',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Please upload JPG, PNG, WebP, MP4, WebM, or MOV.'));
    }
  },
});

const app = express();
app.use(express.json());

// Public media endpoint consumed by Video & Image galleries
app.get('/api/media', (_req, res) => {
  const gallery = readGallery();
  res.json(gallery);
});

// Admin auth endpoints
app.get('/api/admin/session', (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  res.json({ authenticated: verifySessionToken(cookies[SESSION_COOKIE]) });
});

app.post('/api/admin/login', (req, res) => {
  const { passcode } = req.body || {};
  if (!verifyPasscode(String(passcode || ''))) {
    return res.status(401).json({ error: 'Incorrect passcode. Please try again.' });
  }
  const token = createSessionToken();
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=43200`
  );
  return res.json({ ok: true });
});

app.post('/api/admin/logout', (_req, res) => {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`
  );
  res.json({ ok: true });
});

// Admin Maintenance Mode toggle endpoint
app.post('/api/admin/maintenance', requireAdmin, (req, res) => {
  const { enabled, message } = req.body || {};
  const gallery = readGallery();
  gallery.maintenanceMode = Boolean(enabled);
  if (typeof message === 'string' && message.trim()) {
    gallery.maintenanceMessage = message.trim();
  }
  writeGallery(gallery);
  return res.json({
    maintenanceMode: gallery.maintenanceMode,
    maintenanceMessage: gallery.maintenanceMessage,
    gallery,
  });
});

// Admin Hero Portrait upload & reset endpoints
app.post('/api/admin/hero-image', requireAdmin, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Hero image upload failed.' });
    }
    if (!req.file || !req.file.mimetype.startsWith('image/')) {
      if (req.file?.path && fs.existsSync(req.file.path)) {
        fs.unlink(req.file.path, () => {});
      }
      return res.status(400).json({ error: 'Please select a valid image file (JPG, PNG, WebP).' });
    }

    const gallery = readGallery();
    const prevHero = gallery.heroImage;
    const nextHero = `/uploads/images/${req.file.filename}`;
    gallery.heroImage = nextHero;
    writeGallery(gallery);

    if (
      typeof prevHero === 'string' &&
      prevHero.startsWith('/uploads/') &&
      !gallery.photos.some((p) => p.image === prevHero)
    ) {
      const oldPath = path.join(PUBLIC_DIR, prevHero.replace(/^\/+/, ''));
      if (oldPath.startsWith(path.join(PUBLIC_DIR, 'uploads')) && fs.existsSync(oldPath)) {
        fs.unlink(oldPath, () => {});
      }
    }

    return res.json({ heroImage: nextHero, gallery });
  });
});

app.delete('/api/admin/hero-image', requireAdmin, (_req, res) => {
  const gallery = readGallery();
  const prevHero = gallery.heroImage;
  gallery.heroImage = DEFAULT_HERO_IMAGE;
  writeGallery(gallery);

  if (
    typeof prevHero === 'string' &&
    prevHero.startsWith('/uploads/') &&
    !gallery.photos.some((p) => p.image === prevHero)
  ) {
    const oldPath = path.join(PUBLIC_DIR, prevHero.replace(/^\/+/, ''));
    if (oldPath.startsWith(path.join(PUBLIC_DIR, 'uploads')) && fs.existsSync(oldPath)) {
      fs.unlink(oldPath, () => {});
    }
  }

  return res.json({ heroImage: DEFAULT_HERO_IMAGE, gallery });
});

// Admin upload endpoint (images & videos)
app.post('/api/admin/upload', requireAdmin, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Please select an image or video file to upload.' });
    }

    const isVideo = req.file.mimetype.startsWith('video/');
    const gallery = readGallery();
    const body = req.body || {};

    const title = String(body.title || '').trim() || req.file.originalname.replace(/\.[^.]+$/, '');
    const venue = String(body.venue || '').trim() || 'Prayagraj, Uttar Pradesh';
    const caption =
      String(body.caption || '').trim() ||
      (isVideo
        ? 'Live stage performance clip by Singer Gurmeet.'
        : 'Live performance photography from Singer Gurmeet.');

    if (isVideo) {
      const cat = CATEGORY_LABELS.video[body.category] ? body.category : 'sufi';
      const num = String(gallery.videos.length + 1).padStart(2, '0');
      const newVideo = {
        id: `vid-${Date.now()}`,
        code: `REEL // ${num}`,
        category: cat,
        categoryLabel: CATEGORY_LABELS.video[cat],
        title,
        venue,
        caption,
        duration: String(body.duration || '').trim() || 'LIVE CLIP',
        ensemble: String(body.ensemble || '').trim() || 'Singer Gurmeet Live',
        occasionId: String(body.occasionId || '').trim() || (cat === 'wedding' ? 'wedding' : 'sufi'),
        bandId: 'live-band',
        videoUrl: `/uploads/videos/${req.file.filename}`,
        poster: String(body.poster || '').trim() || '/images/stage-prayagraj.jpg',
      };
      gallery.videos.unshift(newVideo);
      writeGallery(gallery);
      return res.status(201).json({ kind: 'video', item: newVideo, gallery });
    }

    const cat = CATEGORY_LABELS.photo[body.category] ? body.category : 'stage';
    const span = ['wide', 'tall', 'standard'].includes(body.layoutSpan)
      ? body.layoutSpan
      : 'standard';
    const num = String(gallery.photos.length + 1).padStart(2, '0');
    const newPhoto = {
      id: `img-${Date.now()}`,
      code: `FRAME // ${num}`,
      category: cat,
      categoryLabel: CATEGORY_LABELS.photo[cat],
      title,
      venue,
      caption,
      image: `/uploads/images/${req.file.filename}`,
      layoutSpan: span,
      showTitle: body.showTitle !== 'false' && body.showTitle !== false,
    };
    gallery.photos.unshift(newPhoto);
    writeGallery(gallery);
    return res.status(201).json({ kind: 'photo', item: newPhoto, gallery });
  });
});

// Admin batch upload endpoint (multi-select images & videos)
app.post('/api/admin/upload-batch', requireAdmin, (req, res) => {
  upload.array('files', 30)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Batch upload failed.' });
    }
    const files = Array.isArray(req.files) ? req.files : [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'Please select at least one image or video file.' });
    }

    const gallery = readGallery();
    const body = req.body || {};
    const titlePrefix = String(body.title || '').trim();
    const venue = String(body.venue || '').trim() || 'Prayagraj, Uttar Pradesh';
    const customCaption = String(body.caption || '').trim();
    const createdItems = [];

    files.forEach((file, idx) => {
      const isVideo = file.mimetype.startsWith('video/');
      const cleanName = file.originalname.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
      const itemTitle =
        titlePrefix && files.length === 1
          ? titlePrefix
          : titlePrefix
          ? `${titlePrefix} (${idx + 1})`
          : cleanName || `Stage Highlight ${idx + 1}`;
      const caption =
        customCaption ||
        (isVideo
          ? 'Live stage performance clip by Singer Gurmeet.'
          : 'Live performance photography from Singer Gurmeet.');

      if (isVideo) {
        const cat = CATEGORY_LABELS.video[body.category] ? body.category : 'sufi';
        const num = String(gallery.videos.length + 1).padStart(2, '0');
        const newVideo = {
          id: `vid-${Date.now()}-${idx}`,
          code: `REEL // ${num}`,
          category: cat,
          categoryLabel: CATEGORY_LABELS.video[cat],
          title: itemTitle,
          venue,
          caption,
          duration: String(body.duration || '').trim() || 'LIVE CLIP',
          ensemble: String(body.ensemble || '').trim() || 'Singer Gurmeet Live',
          occasionId: String(body.occasionId || '').trim() || (cat === 'wedding' ? 'wedding' : 'sufi'),
          bandId: 'live-band',
          videoUrl: `/uploads/videos/${file.filename}`,
          poster: String(body.poster || '').trim() || '/images/stage-prayagraj.jpg',
        };
        gallery.videos.unshift(newVideo);
        createdItems.push({ kind: 'video', item: newVideo });
      } else {
        const cat = CATEGORY_LABELS.photo[body.category] ? body.category : 'stage';
        const span = ['wide', 'tall', 'standard'].includes(body.layoutSpan)
          ? body.layoutSpan
          : 'standard';
        const num = String(gallery.photos.length + 1).padStart(2, '0');
        const newPhoto = {
          id: `img-${Date.now()}-${idx}`,
          code: `FRAME // ${num}`,
          category: cat,
          categoryLabel: CATEGORY_LABELS.photo[cat],
          title: itemTitle,
          venue,
          caption,
          image: `/uploads/images/${file.filename}`,
          layoutSpan: span,
          showTitle: body.showTitle !== 'false' && body.showTitle !== false,
        };
        gallery.photos.unshift(newPhoto);
        createdItems.push({ kind: 'photo', item: newPhoto });
      }
    });

    writeGallery(gallery);
    return res.status(201).json({
      count: createdItems.length,
      items: createdItems,
      gallery,
    });
  });
});

// Admin edit metadata endpoint
app.patch('/api/admin/media/:kind/:id', requireAdmin, (req, res) => {
  const { kind, id } = req.params;
  if (kind !== 'videos' && kind !== 'photos') {
    return res.status(400).json({ error: 'Invalid media kind.' });
  }
  const gallery = readGallery();
  const list = gallery[kind];
  const idx = list.findIndex((item) => item.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Media item not found.' });
  }

  const body = req.body || {};
  const existing = list[idx];
  const nextTitle = body.title !== undefined ? String(body.title).trim() : existing.title;
  const nextVenue = body.venue !== undefined ? String(body.venue).trim() : existing.venue;
  const nextCaption = body.caption !== undefined ? String(body.caption).trim() : existing.caption;

  if (kind === 'videos') {
    const cat = CATEGORY_LABELS.video[body.category] ? body.category : existing.category;
    list[idx] = {
      ...existing,
      title: nextTitle || existing.title,
      venue: nextVenue || existing.venue,
      caption: nextCaption || existing.caption,
      category: cat,
      categoryLabel: CATEGORY_LABELS.video[cat],
      ensemble: body.ensemble !== undefined ? String(body.ensemble).trim() : existing.ensemble,
    };
  } else {
    const cat = CATEGORY_LABELS.photo[body.category] ? body.category : existing.category;
    const span = ['wide', 'tall', 'standard'].includes(body.layoutSpan)
      ? body.layoutSpan
      : existing.layoutSpan;
    list[idx] = {
      ...existing,
      title: nextTitle || existing.title,
      venue: nextVenue || existing.venue,
      caption: nextCaption || existing.caption,
      category: cat,
      categoryLabel: CATEGORY_LABELS.photo[cat],
      layoutSpan: span,
      showTitle:
        body.showTitle !== undefined
          ? Boolean(body.showTitle)
          : existing.showTitle !== false,
    };
  }

  writeGallery(gallery);
  return res.json({ item: list[idx], gallery });
});

// Admin delete endpoint
app.delete('/api/admin/media/:kind/:id', requireAdmin, (req, res) => {
  const { kind, id } = req.params;
  if (kind !== 'videos' && kind !== 'photos') {
    return res.status(400).json({ error: 'Invalid media kind.' });
  }
  const gallery = readGallery();
  const list = gallery[kind];
  const idx = list.findIndex((item) => item.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Media item not found.' });
  }

  const [removed] = list.splice(idx, 1);
  writeGallery(gallery);

  // Clean up local uploaded file if it lives in /uploads/
  const relMediaUrl = kind === 'videos' ? removed.videoUrl : removed.image;
  if (typeof relMediaUrl === 'string' && relMediaUrl.startsWith('/uploads/')) {
    const diskPath = path.join(PUBLIC_DIR, relMediaUrl.replace(/^\/+/, ''));
    if (diskPath.startsWith(path.join(PUBLIC_DIR, 'uploads')) && fs.existsSync(diskPath)) {
      fs.unlink(diskPath, () => {});
    }
  }

  return res.json({ ok: true, gallery });
});

// Serve uploaded media and public assets (supports HTTP 206 byte ranges for videos)
app.use('/uploads', express.static(path.join(PUBLIC_DIR, 'uploads'), { dotfiles: 'allow' }));
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR, { dotfiles: 'allow' }));
}
app.use(express.static(PUBLIC_DIR, { dotfiles: 'allow' }));

// SPA fallback for / and /admin
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
  const indexHtml = fs.existsSync(path.join(DIST_DIR, 'index.html'))
    ? path.join(DIST_DIR, 'index.html')
    : path.join(ROOT_DIR, 'index.html');
  res.sendFile(indexHtml, { dotfiles: 'allow' });
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Singer Gurmeet server running at http://127.0.0.1:${PORT}`);
});
