import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express from 'express';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import { AiServiceError, analyseLeafImage } from './server/aiService.ts';
import {
  clearSessionCookie,
  createSession,
  deleteSessionByToken,
  extractTokenFromRequest,
  hashPassword,
  requireAuth,
  setSessionCookie,
  verifyPassword,
} from './server/auth.ts';
import type { AuthenticatedRequest } from './server/auth.ts';
import { db, initDatabase } from './server/db.ts';
import { detectImageSignature, resolveConfinedPath } from './server/imageUtils.ts';
import { streamDetectionPdfReport } from './server/pdfService.ts';
import { createRateLimiter } from './server/rateLimit.ts';

const PORT = Number(process.env.PORT || 3000);
const UPLOADS_DIR = path.resolve(process.cwd(), process.env.UPLOADS_DIR || 'uploads');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

initDatabase();

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Basic security headers compatible with iframe embedding
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  next();
});

// Strict origin allowlist CORS (never wildcard with credentials)
const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

if (configuredOrigins.length > 0) {
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && configuredOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Requested-With');
      if (req.method === 'OPTIONS') {
        res.sendStatus(204);
        return;
      }
    }
    next();
  });
}

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 40,
  message: 'Too many authentication attempts. Please wait a few minutes and try again.',
});

const detectionLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 15,
  message: 'Rate limit reached for leaf analysis. Please wait a minute before uploading again.',
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB hard limit
    files: 1,
  },
});

function safeJsonParseArray(raw: unknown): string[] {
  if (typeof raw !== 'string') return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function formatDiseaseRow(row: Record<string, unknown>) {
  return {
    id: row.id as string,
    slug: row.slug as string,
    name: row.name as string,
    scientific_name: row.scientific_name as string,
    category: row.category as string,
    severity_typical: row.severity_typical as string,
    affected_plants: safeJsonParseArray(row.affected_plants_json),
    image_url: (row.image_url as string | null) ?? null,
    summary: row.summary as string,
    symptoms: safeJsonParseArray(row.symptoms_json),
    causes: safeJsonParseArray(row.causes_json),
    environmental_conditions: row.environmental_conditions as string,
    treatment_options: safeJsonParseArray(row.treatment_options_json),
    prevention: safeJsonParseArray(row.prevention_json),
    educational_notes: row.educational_notes as string,
    featured: Boolean(row.featured),
  };
}

function formatDetectionRow(row: Record<string, unknown>) {
  const id = row.id as string;
  return {
    id,
    analysis_code: row.analysis_code as string,
    image_url: `/api/uploads/${id}`,
    original_filename: row.original_filename as string,
    mime_type: row.mime_type as string,
    file_size_bytes: row.file_size_bytes as number,
    image_width: (row.image_width as number | null) ?? null,
    image_height: (row.image_height as number | null) ?? null,
    is_plant_leaf: Boolean(row.is_plant_leaf),
    plant_name: row.plant_name as string,
    scientific_name: (row.scientific_name as string) || '',
    disease_name: row.disease_name as string,
    disease_category: row.disease_category as string,
    health_status: row.health_status as string,
    severity: row.severity as string,
    confidence_level: row.confidence_level as string,
    confidence_note: row.confidence_note as string,
    visual_summary: row.visual_summary as string,
    observable_symptoms: safeJsonParseArray(row.symptoms_json),
    possible_causes: safeJsonParseArray(row.causes_json),
    treatment_recommendations: safeJsonParseArray(row.treatments_json),
    prevention_guidance: safeJsonParseArray(row.prevention_json),
    additional_notes: (row.additional_notes as string) || '',
    engine_source: row.engine_source as string,
    created_at: row.created_at as string,
  };
}

function nowIn2025(): Date {
  const d = new Date();
  if (d.getUTCMonth() === 1 && d.getUTCDate() === 29) {
    d.setUTCDate(28);
  }
  d.setUTCFullYear(2025);
  return d;
}

function buildDateFilterSql(range: unknown): { clause: string; params: string[] } {
  const value = typeof range === 'string' ? range : 'all';
  const now = nowIn2025();
  if (value === '7d') {
    const start = new Date(now.getTime() - 7 * 86400_000).toISOString();
    return { clause: 'AND created_at >= ?', params: [start] };
  }
  if (value === '30d') {
    const start = new Date(now.getTime() - 30 * 86400_000).toISOString();
    return { clause: 'AND created_at >= ?', params: [start] };
  }
  if (value === '90d') {
    const start = new Date(now.getTime() - 90 * 86400_000).toISOString();
    return { clause: 'AND created_at >= ?', params: [start] };
  }
  if (value === '12m') {
    const start = new Date(now.getTime() - 365 * 86400_000).toISOString();
    return { clause: 'AND created_at >= ?', params: [start] };
  }
  return { clause: '', params: [] };
}

function generateAnalysisCode(): string {
  const now = nowIn2025();
  const ym = `2025${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `PCA-${ym}-${suffix}`;
}

// Validation schemas
const RegisterSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
  email: z.string().trim().email('Please provide a valid email address.').max(180),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
  organization: z.string().trim().max(120).optional().default(''),
});

const LoginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const ProfileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  organization: z.string().trim().max(120).optional().default(''),
  role_label: z.string().trim().max(80).optional().default('Grower'),
  farm_notes: z.string().trim().max(500).optional().default(''),
});

const PasswordChangeSchema = z.object({
  current_password: z.string().min(1, 'Current password is required.'),
  new_password: z.string().min(8, 'New password must be at least 8 characters.').max(128),
});

// ========================
// AUTH ROUTES
// ========================

app.post('/api/auth/register', authLimiter, async (req, res) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data.' });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email address already exists.' });
    return;
  }

  try {
    const id = crypto.randomUUID();
    const passwordHash = await hashPassword(parsed.data.password);
    const createdAt = nowIn2025().toISOString();

    db.prepare(
      `INSERT INTO users (id, name, email, password_hash, organization, role_label, farm_notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(id, parsed.data.name, email, passwordHash, parsed.data.organization, 'Grower', '', createdAt);

    const { token } = createSession(id);
    setSessionCookie(res, token);

    res.status(201).json({
      token,
      user: {
        id,
        name: parsed.data.name,
        email,
        organization: parsed.data.organization,
        role_label: 'Grower',
        farm_notes: '',
        created_at: createdAt,
      },
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Unable to create account right now. Please try again.' });
  }
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid login credentials.' });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const row = db
    .prepare(
      'SELECT id, name, email, password_hash, organization, role_label, farm_notes, created_at FROM users WHERE email = ?',
    )
    .get(email) as
    | {
        id: string;
        name: string;
        email: string;
        password_hash: string;
        organization: string;
        role_label: string;
        farm_notes: string;
        created_at: string;
      }
    | undefined;

  if (!row) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const valid = await verifyPassword(parsed.data.password, row.password_hash);
  if (!valid) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const { token } = createSession(row.id);
  setSessionCookie(res, token);

  res.json({
    token,
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      organization: row.organization,
      role_label: row.role_label,
      farm_notes: row.farm_notes,
      created_at: row.created_at,
    },
  });
});

app.post('/api/auth/logout', (req, res) => {
  const extracted = extractTokenFromRequest(req);
  if (extracted) {
    deleteSessionByToken(extracted.token);
  }
  clearSessionCookie(res);
  res.json({ success: true });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.user });
});

app.patch('/api/auth/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = ProfileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data.' });
    return;
  }
  const userId = req.user!.id;
  db.prepare(
    'UPDATE users SET name = ?, organization = ?, role_label = ?, farm_notes = ? WHERE id = ?',
  ).run(
    parsed.data.name,
    parsed.data.organization,
    parsed.data.role_label,
    parsed.data.farm_notes,
    userId,
  );

  const updated = db
    .prepare(
      'SELECT id, name, email, organization, role_label, farm_notes, created_at FROM users WHERE id = ?',
    )
    .get(userId);
  res.json({ user: updated });
});

app.post('/api/auth/change-password', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = PasswordChangeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password input.' });
    return;
  }
  const userId = req.user!.id;
  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId) as
    | { password_hash: string }
    | undefined;
  if (!row) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  const valid = await verifyPassword(parsed.data.current_password, row.password_hash);
  if (!valid) {
    res.status(400).json({ error: 'Current password is incorrect.' });
    return;
  }
  const newHash = await hashPassword(parsed.data.new_password);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, userId);
  res.json({ success: true });
});

// ========================
// DISEASE LIBRARY (PUBLIC)
// ========================

app.get('/api/diseases', (req, res) => {
  const search = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const featured = req.query.featured === 'true';

  const clauses: string[] = [];
  const params: (string | number)[] = [];

  if (category && category !== 'All') {
    clauses.push('category = ?');
    params.push(category);
  }
  if (featured) {
    clauses.push('featured = 1');
  }
  if (search) {
    clauses.push(
      '(LOWER(name) LIKE ? OR LOWER(scientific_name) LIKE ? OR LOWER(summary) LIKE ? OR LOWER(affected_plants_json) LIKE ?)',
    );
    const term = `%${search.toLowerCase()}%`;
    params.push(term, term, term, term);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM diseases ${whereSql} ORDER BY featured DESC, name ASC`)
    .all(...params) as Record<string, unknown>[];

  res.json({ diseases: rows.map(formatDiseaseRow) });
});

app.get('/api/diseases/:id', (req, res) => {
  const key = req.params.id;
  const row = db
    .prepare('SELECT * FROM diseases WHERE id = ? OR slug = ?')
    .get(key, key) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Disease reference entry not found.' });
    return;
  }

  const disease = formatDiseaseRow(row);
  const relatedRows = db
    .prepare('SELECT * FROM diseases WHERE category = ? AND id != ? LIMIT 3')
    .all(disease.category, disease.id) as Record<string, unknown>[];

  res.json({
    disease,
    related: relatedRows.map(formatDiseaseRow),
  });
});

// ========================
// DETECTION ROUTES (AUTH)
// ========================

app.post(
  '/api/detection/analyse',
  requireAuth,
  detectionLimiter,
  (req, res, next) => {
    upload.single('image')(req, res, (err: unknown) => {
      if (err) {
        if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
          res.status(400).json({ error: 'Image exceeds the 10 MB maximum file size limit.' });
          return;
        }
        res.status(400).json({ error: 'Unable to process the uploaded image file.' });
        return;
      }
      next();
    });
  },
  async (req: AuthenticatedRequest, res) => {
    const file = req.file;
    if (!file || !file.buffer || file.buffer.length === 0) {
      res.status(400).json({ error: 'Please select a leaf image file to analyse.' });
      return;
    }

    const imageMeta = detectImageSignature(file.buffer);
    if (!imageMeta) {
      res.status(400).json({
        error: 'Unsupported or corrupted image format. Please upload a valid JPG, JPEG, PNG, or WEBP image.',
      });
      return;
    }

    try {
      const analysis = await analyseLeafImage(file.buffer, imageMeta.mimeType);

      const id = crypto.randomUUID();
      const analysisCode = generateAnalysisCode();
      const storedFilename = `${id}.${imageMeta.extension}`;
      const targetPath = resolveConfinedPath(UPLOADS_DIR, storedFilename);
      if (!targetPath) {
        res.status(500).json({ error: 'Failed to prepare secure storage path.' });
        return;
      }

      fs.writeFileSync(targetPath, file.buffer);

      const createdAt = nowIn2025().toISOString();
      const safeOriginalName = path.basename(file.originalname || `leaf.${imageMeta.extension}`).slice(0, 180);
      const engineSource = 'PlantCare Vision Analysis (Gemini)';

      db.prepare(
        `INSERT INTO detections (
          id, analysis_code, user_id, image_filename, original_filename, mime_type,
          file_size_bytes, image_width, image_height, is_plant_leaf, plant_name,
          scientific_name, disease_name, disease_category, health_status, severity,
          confidence_level, confidence_note, visual_summary, symptoms_json,
          causes_json, treatments_json, prevention_json, additional_notes,
          engine_source, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        analysisCode,
        req.user!.id,
        storedFilename,
        safeOriginalName,
        imageMeta.mimeType,
        file.buffer.length,
        imageMeta.width,
        imageMeta.height,
        analysis.is_plant_leaf ? 1 : 0,
        analysis.plant_name,
        analysis.scientific_name,
        analysis.disease_name,
        analysis.disease_category,
        analysis.health_status,
        analysis.severity,
        analysis.confidence_level,
        analysis.confidence_note,
        analysis.visual_summary,
        JSON.stringify(analysis.observable_symptoms),
        JSON.stringify(analysis.possible_causes),
        JSON.stringify(analysis.treatment_recommendations),
        JSON.stringify(analysis.prevention_guidance),
        analysis.additional_notes,
        engineSource,
        createdAt,
      );

      const inserted = db
        .prepare('SELECT * FROM detections WHERE id = ? AND user_id = ?')
        .get(id, req.user!.id) as Record<string, unknown>;

      res.status(201).json({ detection: formatDetectionRow(inserted) });
    } catch (err) {
      if (err instanceof AiServiceError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      console.error('Detection pipeline error:', err);
      res.status(500).json({ error: 'An unexpected error occurred during leaf analysis.' });
    }
  },
);

app.get('/api/detection/history', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const search = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const severity = typeof req.query.severity === 'string' ? req.query.severity.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';

  const clauses = ['user_id = ?'];
  const params: string[] = [userId];

  if (severity && severity !== 'All') {
    clauses.push('severity = ?');
    params.push(severity);
  }
  if (status && status !== 'All') {
    clauses.push('health_status = ?');
    params.push(status);
  }
  if (category && category !== 'All') {
    clauses.push('disease_category = ?');
    params.push(category);
  }
  if (search) {
    clauses.push(
      '(LOWER(plant_name) LIKE ? OR LOWER(disease_name) LIKE ? OR LOWER(analysis_code) LIKE ? OR LOWER(original_filename) LIKE ?)',
    );
    const term = `%${search.toLowerCase()}%`;
    params.push(term, term, term, term);
  }

  let orderSql = 'created_at DESC';
  if (sort === 'oldest') orderSql = 'created_at ASC';
  else if (sort === 'plant') orderSql = 'plant_name ASC, created_at DESC';
  else if (sort === 'severity') {
    orderSql =
      "CASE severity WHEN 'Severe' THEN 1 WHEN 'Moderate' THEN 2 WHEN 'Mild' THEN 3 WHEN 'Uncertain' THEN 4 ELSE 5 END ASC, created_at DESC";
  }

  const rows = db
    .prepare(`SELECT * FROM detections WHERE ${clauses.join(' AND ')} ORDER BY ${orderSql}`)
    .all(...params) as Record<string, unknown>[];

  res.json({ detections: rows.map(formatDetectionRow) });
});

app.get('/api/detection/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const row = db
    .prepare('SELECT * FROM detections WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user!.id) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Detection report not found.' });
    return;
  }
  res.json({ detection: formatDetectionRow(row) });
});

app.delete('/api/detection/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const row = db
    .prepare('SELECT id, image_filename FROM detections WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user!.id) as { id: string; image_filename: string } | undefined;

  if (!row) {
    res.status(404).json({ error: 'Detection record not found.' });
    return;
  }

  db.prepare('DELETE FROM detections WHERE id = ? AND user_id = ?').run(row.id, req.user!.id);

  const imgPath = resolveConfinedPath(UPLOADS_DIR, row.image_filename);
  if (imgPath && fs.existsSync(imgPath)) {
    try {
      fs.unlinkSync(imgPath);
    } catch {
      // Non-fatal cleanup error
    }
  }

  res.json({ success: true });
});

// Authenticated owner-only uploaded image streaming
app.get('/api/uploads/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const row = db
    .prepare('SELECT image_filename, mime_type FROM detections WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user!.id) as
    | { image_filename: string; mime_type: string }
    | undefined;

  if (!row) {
    res.status(404).json({ error: 'Image not found.' });
    return;
  }

  const filePath = resolveConfinedPath(UPLOADS_DIR, row.image_filename);
  if (!filePath || !fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Image file unavailable on disk.' });
    return;
  }

  res.setHeader('Content-Type', row.mime_type);
  res.setHeader('Cache-Control', 'private, max-age=3600');
  res.sendFile(filePath);
});

// ========================
// ANALYTICS ROUTES (AUTH)
// ========================

app.get('/api/analytics/overview', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const { clause, params } = buildDateFilterSql(req.query.range);

  const totals = db
    .prepare(
      `SELECT
        COUNT(*) as total,
        SUM(CASE WHEN health_status = 'Healthy' THEN 1 ELSE 0 END) as healthy,
        SUM(CASE WHEN health_status = 'Diseased' THEN 1 ELSE 0 END) as diseased,
        SUM(CASE WHEN health_status = 'Uncertain' THEN 1 ELSE 0 END) as uncertain
      FROM detections
      WHERE user_id = ? ${clause}`,
    )
    .get(userId, ...params) as {
    total: number;
    healthy: number | null;
    diseased: number | null;
    uncertain: number | null;
  };

  const severityRows = db
    .prepare(
      `SELECT severity as name, COUNT(*) as count
       FROM detections
       WHERE user_id = ? ${clause}
       GROUP BY severity`,
    )
    .all(userId, ...params) as Array<{ name: string; count: number }>;

  const topDiseases = db
    .prepare(
      `SELECT disease_name as name, disease_category as category, COUNT(*) as count
       FROM detections
       WHERE user_id = ? AND health_status = 'Diseased' ${clause}
       GROUP BY disease_name, disease_category
       ORDER BY count DESC
       LIMIT 6`,
    )
    .all(userId, ...params) as Array<{ name: string; category: string; count: number }>;

  const recentRows = db
    .prepare(
      `SELECT * FROM detections
       WHERE user_id = ? ${clause}
       ORDER BY created_at DESC
       LIMIT 6`,
    )
    .all(userId, ...params) as Record<string, unknown>[];

  const severityOrder = ['Healthy', 'Mild', 'Moderate', 'Severe', 'Uncertain'];
  const severityMap = new Map(severityRows.map((r) => [r.name, r.count]));
  const severityDistribution = severityOrder.map((name) => ({
    name,
    count: severityMap.get(name) || 0,
  }));

  res.json({
    total_analyses: totals.total || 0,
    healthy_count: totals.healthy || 0,
    diseased_count: totals.diseased || 0,
    uncertain_count: totals.uncertain || 0,
    severity_distribution: severityDistribution,
    top_diseases: topDiseases,
    recent_analyses: recentRows.map(formatDetectionRow),
  });
});

app.get('/api/analytics/disease-distribution', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const { clause, params } = buildDateFilterSql(req.query.range);

  const rows = db
    .prepare(
      `SELECT disease_category as category, COUNT(*) as count
       FROM detections
       WHERE user_id = ? ${clause}
       GROUP BY disease_category
       ORDER BY count DESC`,
    )
    .all(userId, ...params) as Array<{ category: string; count: number }>;

  res.json({ distribution: rows });
});

app.get('/api/analytics/monthly-trends', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const { clause, params } = buildDateFilterSql(req.query.range);

  const rows = db
    .prepare(
      `SELECT
        substr(created_at, 1, 7) as month,
        COUNT(*) as total,
        SUM(CASE WHEN health_status = 'Healthy' THEN 1 ELSE 0 END) as healthy,
        SUM(CASE WHEN health_status = 'Diseased' THEN 1 ELSE 0 END) as diseased,
        SUM(CASE WHEN health_status = 'Uncertain' THEN 1 ELSE 0 END) as uncertain
       FROM detections
       WHERE user_id = ? ${clause}
       GROUP BY substr(created_at, 1, 7)
       ORDER BY month ASC`,
    )
    .all(userId, ...params) as Array<{
    month: string;
    total: number;
    healthy: number;
    diseased: number;
    uncertain: number;
  }>;

  res.json({ trends: rows });
});

// ========================
// PDF REPORT GENERATION
// ========================

app.get('/api/reports/:id/pdf', requireAuth, (req: AuthenticatedRequest, res) => {
  const row = db
    .prepare('SELECT * FROM detections WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user!.id) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Report not found.' });
    return;
  }

  const imagePath = resolveConfinedPath(UPLOADS_DIR, row.image_filename as string);

  streamDetectionPdfReport(
    res,
    {
      id: row.id as string,
      analysis_code: row.analysis_code as string,
      original_filename: row.original_filename as string,
      plant_name: row.plant_name as string,
      scientific_name: (row.scientific_name as string) || '',
      disease_name: row.disease_name as string,
      disease_category: row.disease_category as string,
      health_status: row.health_status as string,
      severity: row.severity as string,
      confidence_level: row.confidence_level as string,
      confidence_note: row.confidence_note as string,
      visual_summary: row.visual_summary as string,
      symptoms: safeJsonParseArray(row.symptoms_json),
      causes: safeJsonParseArray(row.causes_json),
      treatments: safeJsonParseArray(row.treatments_json),
      prevention: safeJsonParseArray(row.prevention_json),
      additional_notes: (row.additional_notes as string) || '',
      engine_source: row.engine_source as string,
      created_at: row.created_at as string,
      user_name: req.user!.name,
      user_organization: req.user!.organization || '',
    },
    imagePath,
  );
});

// Unknown API routes return clean JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Mount Vite middleware in development or serve static build in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(DIST_DIR);

  if (isProd) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PlantCare AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PlantCare AI server:', err);
  process.exit(1);
});
