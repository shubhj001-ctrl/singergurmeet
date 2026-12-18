import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import multer from 'multer';
import { del, get, put } from '@vercel/blob';
import { handleUpload } from '@vercel/blob/client';
import { CATEGORY_LABELS, DEFAULT_HERO_IMAGE, INITIAL_GALLERY } from './galleryDefaults.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const UPLOADS_IMG_DIR = path.join(PUBLIC_DIR, 'uploads', 'images');
const UPLOADS_VID_DIR = path.join(PUBLIC_DIR, 'uploads', 'videos');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const GALLERY_FILE = path.join(DATA_DIR, 'gallery.json');

const BLOB_STATE_PATH = 'sgj-state/gallery.json';
const SESSION_COOKIE = 'sgj_admin_session';

const ALLOWED_MEDIA_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

function getAdminPasscode() {
  return process.env.ADMIN_PASSCODE || '';
}

function getSessionSecret() {
  const passcode = getAdminPasscode();
  return crypto
    .createHash('sha256')
    .update(`${passcode || 'unconfigured-sgj-key'}:sgj-session-key`)
    .digest();
}

function getStorageMode() {
  if (process.env.BLOB_READ_WRITE_TOKEN) return 'vercel-blob';
  if (process.env.VERCEL) return 'vercel-unconfigured';
  return 'local';
}

function normalizeGallery(parsed) {
  return {
    maintenanceMode: Boolean(parsed?.maintenanceMode),
    maintenanceMessage:
      typeof parsed?.maintenanceMessage === 'string' && parsed.maintenanceMessage.trim()
        ? parsed.maintenanceMessage
        : 'Please come back after sometime.',
    heroImage:
      typeof parsed?.heroImage === 'string' && parsed.heroImage.trim()
        ? parsed.heroImage
        : DEFAULT_HERO_IMAGE,
    videos: Array.isArray(parsed?.videos) ? parsed.videos : [],
    photos: Array.isArray(parsed?.photos) ? parsed.photos : [],
  };
}

async function readGallery() {
  const mode = getStorageMode();
  if (mode === 'vercel-blob') {
    try {
      const result = await get(BLOB_STATE_PATH, { access: 'public', useCache: false });
      if (!result || result.statusCode !== 200 || !result.stream) {
        await writeGallery(INITIAL_GALLERY);
        return structuredClone(INITIAL_GALLERY);
      }
      const parsed = await new Response(result.stream).json();
      return normalizeGallery(parsed);
    } catch {
      return structuredClone(INITIAL_GALLERY);
    }
  }

  if (mode === 'vercel-unconfigured') {
    return structuredClone(INITIAL_GALLERY);
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(GALLERY_FILE)) {
    fs.writeFileSync(GALLERY_FILE, JSON.stringify(INITIAL_GALLERY, null, 2), 'utf8');
    return structuredClone(INITIAL_GALLERY);
  }
  try {
    const raw = fs.readFileSync(GALLERY_FILE, 'utf8');
    return normalizeGallery(JSON.parse(raw));
  } catch {
    return structuredClone(INITIAL_GALLERY);
  }
}

async function writeGallery(data) {
  const mode = getStorageMode();
  if (mode === 'vercel-blob') {
    await put(BLOB_STATE_PATH, JSON.stringify(data, null, 2), {
      access: 'public',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
    });
    return;
  }

  if (mode === 'vercel-unconfigured') {
    throw new Error('Vercel Blob store is not connected (missing BLOB_READ_WRITE_TOKEN).');
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(GALLERY_FILE, JSON.stringify(data, null, 2), 'utf8');
}

async function deleteUnusedAsset(assetUrl, gallery) {
  if (typeof assetUrl !== 'string' || !assetUrl) return;
  const stillUsed =
    gallery.heroImage === assetUrl ||
    gallery.photos.some((p) => p.image === assetUrl) ||
    gallery.videos.some((v) => v.videoUrl === assetUrl);
  if (stillUsed) return;

  if (assetUrl.includes('.blob.vercel-storage.com') && process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      await del(assetUrl);
    } catch {
      // ignore cleanup failures
    }
    return;
  }

  if (assetUrl.startsWith('/uploads/') && !process.env.VERCEL) {
    const diskPath = path.join(PUBLIC_DIR, assetUrl.replace(/^\/+/, ''));
    if (diskPath.startsWith(path.join(PUBLIC_DIR, 'uploads')) && fs.existsSync(diskPath)) {
      fs.unlink(diskPath, () => {});
    }
  }
}

function parseCookies(cookieHeader = '') {
  const cookies = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      cookies[k] = decodeURIComponent(v);
    } catch {
      cookies[k] = v;
    }
  }
  return cookies;
}

function createSessionToken() {
  const expiresAt = Date.now() + 1000 * 60 * 60 * 12;
  const payload = String(expiresAt);
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifySessionToken(token) {
  const passcode = getAdminPasscode();
  if (!token || typeof token !== 'string' || !passcode) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;
  const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

function verifyPasscode(submitted) {
  const passcode = getAdminPasscode();
  if (!passcode || typeof submitted !== 'string') return false;
  const a = crypto.createHash('sha256').update(submitted).digest();
  const b = crypto.createHash('sha256').update(passcode).digest();
  return crypto.timingSafeEqual(a, b);
}

function isAdminAuthenticated(req) {
  const cookies = parseCookies(req.headers.cookie);
  return verifySessionToken(cookies[SESSION_COOKIE]);
}

function requireAdmin(req, res, next) {
  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: 'Unauthorized — please unlock with your admin passcode.' });
  }
  return next();
}

function buildBatchItems(gallery, itemsMeta, body) {
  const titlePrefix = String(body.title || '').trim();
  const venue = String(body.venue || '').trim() || 'Prayagraj, Uttar Pradesh';
  const customCaption = String(body.caption || '').trim();
  const createdItems = [];

  itemsMeta.forEach((entry, idx) => {
    const isVideo = String(entry.mimetype || '').startsWith('video/');
    const originalname = String(entry.originalname || 'media');
    const cleanName = originalname.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
    const itemTitle =
      titlePrefix && itemsMeta.length === 1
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
        videoUrl: entry.url,
        poster:
          String(body.poster || '').trim() ||
          'https://static.wixstatic.com/media/df56a9_4f0213712e70487f85f7c0d6c9d6e5e6~mv2.jpg',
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
        image: entry.url,
        layoutSpan: span,
        showTitle: body.showTitle !== 'false' && body.showTitle !== false,
      };
      gallery.photos.unshift(newPhoto);
      createdItems.push({ kind: 'photo', item: newPhoto });
    }
  });

  return createdItems;
}

export function createApp({ serveStatic = false } = {}) {
  const app = express();
  app.use(express.json());

  let localUpload = null;
  if (!process.env.VERCEL) {
    fs.mkdirSync(UPLOADS_IMG_DIR, { recursive: true });
    fs.mkdirSync(UPLOADS_VID_DIR, { recursive: true });
    fs.mkdirSync(DATA_DIR, { recursive: true });

    const storage = multer.diskStorage({
      destination: (_req, file, cb) => {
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

    localUpload = multer({
      storage,
      limits: { fileSize: 150 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (ALLOWED_MEDIA_TYPES.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new Error('Unsupported file type. Please upload JPG, PNG, WebP, MP4, WebM, or MOV.'));
        }
      },
    });
  }

  app.get('/api/media', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const gallery = await readGallery();
    res.json(gallery);
  });

  app.get('/api/admin/session', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      authenticated: isAdminAuthenticated(req),
      mode: getStorageMode(),
      configured: {
        passcode: Boolean(getAdminPasscode()),
        blob: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      },
    });
  });

  app.post('/api/admin/login', (req, res) => {
    const mode = getStorageMode();
    const hasPasscode = Boolean(getAdminPasscode());

    if (!hasPasscode) {
      return res.status(503).json({
        error:
          'ADMIN_PASSCODE environment variable is not set on this deployment. Add ADMIN_PASSCODE in Vercel Project Settings → Environment Variables and redeploy.',
      });
    }
    if (mode === 'vercel-unconfigured') {
      return res.status(503).json({
        error:
          'Vercel Blob storage is not connected yet. Create a Public Blob store in Vercel Project → Storage (sets BLOB_READ_WRITE_TOKEN) and redeploy.',
      });
    }

    const { passcode } = req.body || {};
    if (!verifyPasscode(String(passcode || ''))) {
      return res.status(401).json({ error: 'Incorrect passcode. Please try again.' });
    }

    const token = createSessionToken();
    const isHttps = req.headers['x-forwarded-proto'] === 'https' || Boolean(process.env.VERCEL);
    const cookieAttrs = [
      `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
      'HttpOnly',
      'Path=/',
      'SameSite=Lax',
      'Max-Age=43200',
      ...(isHttps ? ['Secure'] : []),
    ];
    res.setHeader('Set-Cookie', cookieAttrs.join('; '));
    return res.json({ ok: true, mode });
  });

  app.post('/api/admin/logout', (req, res) => {
    const isHttps = req.headers['x-forwarded-proto'] === 'https' || Boolean(process.env.VERCEL);
    const cookieAttrs = [
      `${SESSION_COOKIE}=`,
      'HttpOnly',
      'Path=/',
      'SameSite=Lax',
      'Max-Age=0',
      ...(isHttps ? ['Secure'] : []),
    ];
    res.setHeader('Set-Cookie', cookieAttrs.join('; '));
    res.json({ ok: true });
  });

  app.post('/api/admin/maintenance', requireAdmin, async (req, res) => {
    try {
      const { enabled, message } = req.body || {};
      const gallery = await readGallery();
      gallery.maintenanceMode = Boolean(enabled);
      if (typeof message === 'string' && message.trim()) {
        gallery.maintenanceMessage = message.trim();
      }
      await writeGallery(gallery);
      return res.json({
        maintenanceMode: gallery.maintenanceMode,
        maintenanceMessage: gallery.maintenanceMessage,
        gallery,
      });
    } catch (err) {
      return res.status(500).json({ error: err?.message || 'Could not save maintenance state.' });
    }
  });

  // Vercel Blob direct browser upload token + completion callback
  app.post('/api/admin/blob-upload', async (req, res) => {
    try {
      const jsonResponse = await handleUpload({
        body: req.body,
        request: req,
        onBeforeGenerateToken: async () => {
          if (!isAdminAuthenticated(req)) {
            throw new Error('Unauthorized — please unlock with your admin passcode.');
          }
          return {
            allowedContentTypes: ALLOWED_MEDIA_TYPES,
            maximumSizeInBytes: 150 * 1024 * 1024,
            addRandomSuffix: true,
          };
        },
        onUploadCompleted: async () => {},
      });
      return res.status(200).json(jsonResponse);
    } catch (err) {
      const status = String(err?.message || '').includes('Unauthorized') ? 401 : 400;
      return res.status(status).json({ error: err?.message || 'Blob upload authorization failed.' });
    }
  });

  // Register hero image already uploaded to Vercel Blob
  app.post('/api/admin/register-hero', requireAdmin, async (req, res) => {
    try {
      const url = String(req.body?.url || '').trim();
      if (!url) {
        return res.status(400).json({ error: 'Missing uploaded hero image URL.' });
      }
      const gallery = await readGallery();
      const prevHero = gallery.heroImage;
      gallery.heroImage = url;
      await writeGallery(gallery);
      await deleteUnusedAsset(prevHero, gallery);
      return res.json({ heroImage: url, gallery });
    } catch (err) {
      return res.status(500).json({ error: err?.message || 'Could not update hero portrait.' });
    }
  });

  // Register media batch already uploaded to Vercel Blob
  app.post('/api/admin/register-batch', requireAdmin, async (req, res) => {
    try {
      const body = req.body || {};
      const incoming = Array.isArray(body.files) ? body.files : [];
      if (incoming.length === 0) {
        return res.status(400).json({ error: 'No uploaded files received.' });
      }

      const gallery = await readGallery();
      const createdItems = buildBatchItems(
        gallery,
        incoming.map((f) => ({
          url: String(f.url || ''),
          mimetype: String(f.contentType || 'image/jpeg'),
          originalname: String(f.originalname || 'media'),
        })),
        body
      );
      await writeGallery(gallery);
      return res.status(201).json({
        count: createdItems.length,
        items: createdItems,
        gallery,
      });
    } catch (err) {
      return res.status(500).json({ error: err?.message || 'Failed to register uploaded media.' });
    }
  });

  // Local multipart Hero Portrait upload
  app.post('/api/admin/hero-image', requireAdmin, (req, res) => {
    if (!localUpload) {
      return res.status(400).json({ error: 'Use Blob client upload on Vercel.' });
    }
    localUpload.single('file')(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Hero image upload failed.' });
      }
      if (!req.file || !req.file.mimetype.startsWith('image/')) {
        if (req.file?.path && fs.existsSync(req.file.path)) {
          fs.unlink(req.file.path, () => {});
        }
        return res.status(400).json({ error: 'Please select a valid image file (JPG, PNG, WebP).' });
      }

      const gallery = await readGallery();
      const prevHero = gallery.heroImage;
      const nextHero = `/uploads/images/${req.file.filename}`;
      gallery.heroImage = nextHero;
      await writeGallery(gallery);
      await deleteUnusedAsset(prevHero, gallery);
      return res.json({ heroImage: nextHero, gallery });
    });
  });

  app.delete('/api/admin/hero-image', requireAdmin, async (_req, res) => {
    try {
      const gallery = await readGallery();
      const prevHero = gallery.heroImage;
      gallery.heroImage = DEFAULT_HERO_IMAGE;
      await writeGallery(gallery);
      await deleteUnusedAsset(prevHero, gallery);
      return res.json({ heroImage: DEFAULT_HERO_IMAGE, gallery });
    } catch (err) {
      return res.status(500).json({ error: err?.message || 'Could not reset hero image.' });
    }
  });

  // Local multipart batch upload
  app.post('/api/admin/upload-batch', requireAdmin, (req, res) => {
    if (!localUpload) {
      return res.status(400).json({ error: 'Use Blob client upload on Vercel.' });
    }
    localUpload.array('files', 30)(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Batch upload failed.' });
      }
      const files = Array.isArray(req.files) ? req.files : [];
      if (files.length === 0) {
        return res.status(400).json({ error: 'Please select at least one image or video file.' });
      }

      const gallery = await readGallery();
      const createdItems = buildBatchItems(
        gallery,
        files.map((file) => ({
          url: file.mimetype.startsWith('video/')
            ? `/uploads/videos/${file.filename}`
            : `/uploads/images/${file.filename}`,
          mimetype: file.mimetype,
          originalname: file.originalname,
        })),
        req.body || {}
      );

      await writeGallery(gallery);
      return res.status(201).json({
        count: createdItems.length,
        items: createdItems,
        gallery,
      });
    });
  });

  app.patch('/api/admin/media/:kind/:id', requireAdmin, async (req, res) => {
    const { kind, id } = req.params;
    if (kind !== 'videos' && kind !== 'photos') {
      return res.status(400).json({ error: 'Invalid media kind.' });
    }
    const gallery = await readGallery();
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

    await writeGallery(gallery);
    return res.json({ item: list[idx], gallery });
  });

  app.delete('/api/admin/media/:kind/:id', requireAdmin, async (req, res) => {
    const { kind, id } = req.params;
    if (kind !== 'videos' && kind !== 'photos') {
      return res.status(400).json({ error: 'Invalid media kind.' });
    }
    const gallery = await readGallery();
    const list = gallery[kind];
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Media item not found.' });
    }

    const [removed] = list.splice(idx, 1);
    await writeGallery(gallery);

    const mediaUrl = kind === 'videos' ? removed.videoUrl : removed.image;
    await deleteUnusedAsset(mediaUrl, gallery);

    return res.json({ ok: true, gallery });
  });

  if (serveStatic) {
    app.use('/uploads', express.static(path.join(PUBLIC_DIR, 'uploads'), { dotfiles: 'allow' }));
    if (fs.existsSync(DIST_DIR)) {
      app.use(express.static(DIST_DIR, { dotfiles: 'allow' }));
    }
    app.use(express.static(PUBLIC_DIR, { dotfiles: 'allow' }));

    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
      const indexHtml = fs.existsSync(path.join(DIST_DIR, 'index.html'))
        ? path.join(DIST_DIR, 'index.html')
        : path.join(ROOT_DIR, 'index.html');
      res.sendFile(indexHtml, { dotfiles: 'allow' });
    });
  }

  return app;
}
