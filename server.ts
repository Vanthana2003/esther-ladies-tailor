import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Server-side Gemini client using Interactions API
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface ChatHistoryEntry {
  id: string;
  role: 'user' | 'model';
  content: string;
  model?: string;
}

interface ServerKnowledgeItem {
  id: string;
  category: string;
  questionEn: string;
  answerEn: string;
  isActive: boolean;
}

interface StudioServerConfig {
  staffEmails: string[];
  chatbotConfig?: {
    assistantName?: string;
    systemPrompt?: string;
    knowledgeItems?: ServerKnowledgeItem[];
  };
}

const DATA_DIR = path.resolve(__dirname, '.data');
const STUDIO_CONFIG_FILE = path.join(DATA_DIR, 'studio-server-config.json');
const FIREBASE_CONFIG_FILE = path.resolve(__dirname, 'firebase-applet-config.json');

// Bounded in-memory stores to keep RSS memory flat under high visitor traffic
const MAX_CHAT_BUCKETS = 2000;
const CHAT_TTL_MS = 60 * 60 * 1000;
const MAX_TRANSLATION_CACHE = 2000;
const MAX_GEO_CACHE = 5000;
const GEO_TTL_MS = 15 * 60 * 1000;
const MAX_RATE_LIMIT_KEYS = 15000;

const chatHistoryStore = new Map<string, { entries: ChatHistoryEntry[]; updatedAt: number }>();
const translationCache = new Map<string, string>();
const ipGeoCache = new Map<string, { location: string; expiresAt: number }>();
const rateLimitStore = new Map<string, number[]>();

function setBoundedMap<K, V>(map: Map<K, V>, key: K, value: V, maxSize: number): void {
  if (map.has(key)) {
    map.delete(key);
  } else if (map.size >= maxSize) {
    const oldestKey = map.keys().next().value;
    if (oldestKey !== undefined) {
      map.delete(oldestKey);
    }
  }
  map.set(key, value);
}

function getBoundedChatEntries(key: string): ChatHistoryEntry[] {
  const rec = chatHistoryStore.get(key);
  if (!rec) return [];
  if (Date.now() - rec.updatedAt > CHAT_TTL_MS) {
    chatHistoryStore.delete(key);
    return [];
  }
  return rec.entries;
}

function checkRateLimit(
  bucket: string,
  callerKey: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const compositeKey = `${bucket}:${callerKey}`;
  const existing = rateLimitStore.get(compositeKey) || [];
  const valid = existing.filter((ts) => now - ts < windowMs);

  if (valid.length >= maxRequests) {
    const oldestInWindow = valid[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldestInWindow + windowMs - now) / 1000));
    setBoundedMap(rateLimitStore, compositeKey, valid, MAX_RATE_LIMIT_KEYS);
    return { allowed: false, retryAfterSec };
  }

  valid.push(now);
  setBoundedMap(rateLimitStore, compositeKey, valid, MAX_RATE_LIMIT_KEYS);
  return { allowed: true, retryAfterSec: 0 };
}

function createRateLimiter(bucket: string, maxRequests: number, windowMs: number): express.RequestHandler {
  return (req, res, next) => {
    const key = extractClientIp(req);
    const result = checkRateLimit(bucket, key, maxRequests, windowMs);
    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSec));
      return res.status(429).json({
        error: `Too many requests. Please wait ${result.retryAfterSec}s and try again.`,
      });
    }
    return next();
  };
}

const BOOTSTRAPPED_OWNER_EMAIL = 'rvanthana02@gmail.com';

function loadFirebaseApiKey(): string {
  try {
    if (fs.existsSync(FIREBASE_CONFIG_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(FIREBASE_CONFIG_FILE, 'utf8')) as {
        apiKey?: string;
      };
      return typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '';
    }
  } catch {
    // Ignore read error
  }
  return '';
}

const FIREBASE_API_KEY = loadFirebaseApiKey();

function loadServerConfig(): StudioServerConfig {
  try {
    if (fs.existsSync(STUDIO_CONFIG_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STUDIO_CONFIG_FILE, 'utf8')) as Partial<StudioServerConfig>;
      return {
        staffEmails: Array.isArray(parsed.staffEmails)
          ? parsed.staffEmails.filter((e): e is string => typeof e === 'string')
          : [],
        chatbotConfig:
          parsed.chatbotConfig && typeof parsed.chatbotConfig === 'object'
            ? parsed.chatbotConfig
            : undefined,
      };
    }
  } catch {
    // Fallback cleanly
  }
  return { staffEmails: [] };
}

let configWriteQueue: Promise<void> = Promise.resolve();
function saveServerConfig(data: StudioServerConfig): Promise<void> {
  const snapshot = JSON.stringify(data, null, 2);
  configWriteQueue = configWriteQueue
    .then(async () => {
      await fs.promises.mkdir(DATA_DIR, { recursive: true });
      const tmpPath = `${STUDIO_CONFIG_FILE}.tmp`;
      await fs.promises.writeFile(tmpPath, snapshot, { mode: 0o600 });
      await fs.promises.rename(tmpPath, STUDIO_CONFIG_FILE);
    })
    .catch((err) => {
      console.error('Failed to persist server config:', err instanceof Error ? err.message : String(err));
    });
  return configWriteQueue;
}

let authDataState: StudioServerConfig = loadServerConfig();

function normalizeEmail(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase().slice(0, 160) : '';
}

function isValidEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isAuthorizedAdminEmail(email: string): boolean {
  const clean = normalizeEmail(email);
  if (!clean) return false;
  if (clean === BOOTSTRAPPED_OWNER_EMAIL) return true;
  return authDataState.staffEmails.some((e) => normalizeEmail(e) === clean);
}

async function verifyFirebaseGoogleAdmin(
  req: express.Request,
  requireOwner = false
): Promise<{ email: string; isOwner: boolean } | null> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice(7).trim();
  if (!idToken || !FIREBASE_API_KEY) return null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: controller.signal,
      }
    );
    clearTimeout(timer);
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.email || !user.emailVerified) return null;

    const email = normalizeEmail(user.email);
    const isOwner = email === BOOTSTRAPPED_OWNER_EMAIL;
    if (requireOwner && !isOwner) return null;
    if (!isOwner && !isAuthorizedAdminEmail(email)) return null;
    return { email, isOwner };
  } catch {
    return null;
  }
}

function extractClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const raw =
    typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : Array.isArray(forwarded) && forwarded.length > 0
      ? String(forwarded[0]).split(',')[0].trim()
      : req.ip || req.socket.remoteAddress || '';
  return raw.replace(/^::ffff:/, '').slice(0, 64) || '127.0.0.1';
}

function isPrivateOrLocalIp(ip: string): boolean {
  return (
    !ip ||
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip) ||
    ip.startsWith('fc') ||
    ip.startsWith('fd')
  );
}

function fallbackLocationFromTimezone(tz: string): string {
  const clean = tz.trim();
  if (!clean) return 'Unknown Location';
  if (clean === 'Asia/Kolkata' || clean === 'Asia/Calcutta') {
    return 'India, Tamil Nadu, Madurai';
  }
  const parts = clean.split('/');
  if (parts.length >= 2) {
    return `${parts[0].replace(/_/g, ' ')}, ${parts[parts.length - 1].replace(/_/g, ' ')}`;
  }
  return clean;
}

function getCallerKey(req: express.Request): string {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ') && auth.length > 16) {
    return auth.slice(7, 48);
  }
  const ip = extractClientIp(req);
  return `guest_${ip || 'guest'}`;
}

const DEFAULT_STUDIO_SYSTEM_INSTRUCTION = `You are "Esther Stitch Assistant" for Esther Ladies Tailor in Madurai, Tamil Nadu.
Key Facts:
- Founder & Master Tailor: Esther (30+ years experience, DDDM Certified — Diploma in Dress Designing and Dress Making).
- Address: Gladway, Green City, B-1/1, 16th Avenue, Avaniyapuram Bypass Rd, Madurai, Tamil Nadu 625012.
- Phone & WhatsApp: +91 84384 18377.
- Core Tailoring Services: All-State & Custom Blouse Cutting & Stitching (Katori, Princess Cut, Cross-Cut, Straight Cut, Boat Neck, Collar), Designer & Bridal Blouses, Saree-Converted Long Gowns & Pattu Gowns, All Types of Madurai School Uniforms & Box-Pleated Pinafores, Chudidhar/Kurti/Salwar Suits, Aari Work & Hand Embroidery, Pattu Pavadai & Half-Saree Sets, Saree Fall/Pico Finishing & Alterations.
- Practical In-Shop Tailoring Classes: Basic Tailoring, Blouse Stitching, Designer Blouse Making, Chudidhar & Salwar Stitching, Aari Work & Embroidery, Advanced Stitching Techniques (EE/DDDM mentorship directly inside the shop).
- International / NRI Orders: Customers in USA, UK, UAE, Singapore, Malaysia, Canada, Australia, Europe can send sarees/measurements or book a WhatsApp video measurement session with Esther; finished garments are pressed and shipped worldwide via DHL/FedEx.
Tone & Format: Warm, helpful, concise, practical. If the user writes in Tamil or asks with lang="ta", reply clearly in natural Tamil; otherwise reply in clear English.`;

async function startServer() {
  const app = express();
  const uploadsDir = path.resolve(__dirname, 'public', 'uploads');
  await fs.promises.mkdir(uploadsDir, { recursive: true });

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers (iframe-compatible)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Lightweight structured API observability (slow request & error logging without PII)
  app.use('/api', (req, res, next) => {
    const startMs = Date.now();
    res.on('finish', () => {
      const durationMs = Date.now() - startMs;
      if (res.statusCode >= 500 || durationMs >= 1500) {
        console.log(
          JSON.stringify({
            level: res.statusCode >= 500 ? 'error' : 'warn',
            type: 'api_request',
            method: req.method,
            path: req.path,
            status: res.statusCode,
            durationMs,
          })
        );
      }
    });
    next();
  });

  // Tight JSON body limit on regular API routes; allow 8MB base64 payload ONLY on image upload route
  const defaultJsonParser = express.json({ limit: '128kb' });
  const uploadJsonParser = express.json({ limit: '8mb' });
  app.use((req, res, next) => {
    if (req.path === '/api/upload-image') {
      return uploadJsonParser(req, res, next);
    }
    return defaultJsonParser(req, res, next);
  });

  app.use(
    '/uploads',
    express.static(uploadsDir, {
      maxAge: '365d',
      immutable: true,
    })
  );

  // Health, Memory & CPU monitoring endpoint
  app.get('/api/health', (_req, res) => {
    const mem = process.memoryUsage();
    res.setHeader('Cache-Control', 'no-store');
    return res.json({
      status: 'ok',
      uptimeSec: Math.round(process.uptime()),
      memoryMb: {
        rss: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
        heapUsed: Math.round((mem.heapUsed / 1024 / 1024) * 10) / 10,
        heapTotal: Math.round((mem.heapTotal / 1024 / 1024) * 10) / 10,
      },
      cpuLoadAvg1m: Math.round((os.loadavg()[0] ?? 0) * 100) / 100,
      caches: {
        translations: translationCache.size,
        chatBuckets: chatHistoryStore.size,
        geoIp: ipGeoCache.size,
      },
      firebaseConfigured: Boolean(FIREBASE_API_KEY),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  const adminLimiter = createRateLimiter('admin', 60, 60 * 1000);
  const uploadLimiter = createRateLimiter('upload', 20, 60 * 1000);
  const translateLimiter = createRateLimiter('translate', 30, 60 * 1000);
  const visitorMetaLimiter = createRateLimiter('visitor-meta', 60, 60 * 1000);
  const chatLimiter = createRateLimiter('chat', 20, 60 * 1000);

  // Sync active staff role emails from authenticated Owner or authorized Role Admin
  app.post('/api/admin/auth/sync-directory', adminLimiter, async (req, res) => {
    const admin = await verifyFirebaseGoogleAdmin(req, false);
    if (!admin) {
      return res.status(403).json({ error: 'Admin authorization required.' });
    }
    const rawEmails: unknown[] = Array.isArray(req.body?.emails) ? req.body.emails : [];
    const cleaned: string[] = Array.from(
      new Set<string>(
        rawEmails
          .map((e) => normalizeEmail(e))
          .filter((e) => isValidEmailFormat(e))
      )
    ).slice(0, 100);
    authDataState.staffEmails = admin.isOwner
      ? cleaned
      : Array.from(new Set<string>([...authDataState.staffEmails, ...cleaned])).slice(0, 100);
    await saveServerConfig(authDataState);
    return res.json({ ok: true, count: authDataState.staffEmails.length });
  });

  // Save AI Chatbot config & Knowledge Desk Q&As server-side so /api/chat applies admin edits cleanly
  app.post('/api/admin/chatbot-config', adminLimiter, async (req, res) => {
    const admin = await verifyFirebaseGoogleAdmin(req, false);
    if (!admin) {
      return res.status(401).json({ error: 'Google Admin authentication required.' });
    }
    const assistantName =
      typeof req.body?.assistantName === 'string'
        ? req.body.assistantName.trim().slice(0, 100)
        : undefined;
    const systemPrompt =
      typeof req.body?.systemPrompt === 'string'
        ? req.body.systemPrompt.trim().slice(0, 4000)
        : undefined;
    const rawKnowledge: unknown[] = Array.isArray(req.body?.knowledgeItems)
      ? req.body.knowledgeItems
      : [];
    const knowledgeItems: ServerKnowledgeItem[] = rawKnowledge
      .filter((k): k is Record<string, unknown> => Boolean(k && typeof k === 'object'))
      .map((k, idx) => ({
        id: typeof k.id === 'string' ? k.id.trim().slice(0, 64) : `kb-${idx + 1}`,
        category: typeof k.category === 'string' ? k.category.trim().slice(0, 60) : 'General',
        questionEn: typeof k.questionEn === 'string' ? k.questionEn.trim().slice(0, 240) : '',
        answerEn: typeof k.answerEn === 'string' ? k.answerEn.trim().slice(0, 1200) : '',
        isActive: k.isActive !== false,
      }))
      .filter((k) => k.questionEn.length > 0 && k.answerEn.length > 0)
      .slice(0, 50);

    authDataState.chatbotConfig = {
      assistantName,
      systemPrompt,
      knowledgeItems:
        req.body?.knowledgeItems !== undefined
          ? knowledgeItems
          : authDataState.chatbotConfig?.knowledgeItems,
    };
    await saveServerConfig(authDataState);
    return res.json({
      ok: true,
      knowledgeCount: authDataState.chatbotConfig.knowledgeItems?.length ?? 0,
    });
  });

  // Image upload endpoint for authenticated Admin photo fields only
  app.post('/api/upload-image', uploadLimiter, async (req, res) => {
    const admin = await verifyFirebaseGoogleAdmin(req, false);
    if (!admin) {
      return res.status(401).json({ error: 'Authorized admin sign-in required to upload images.' });
    }

    const { dataUrl, fileName } = req.body || {};
    if (typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'Invalid image payload.' });
    }
    const match = dataUrl.match(
      /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=\r\n]+)$/i
    );
    if (!match) {
      return res
        .status(400)
        .json({ error: 'Only PNG, JPG, WebP, or GIF images are supported.' });
    }

    const rawExt = match[1].toLowerCase();
    const ext = rawExt === 'jpeg' ? 'jpg' : rawExt;
    const base64Data = match[2].replace(/[\r\n]/g, '');
    const buffer = Buffer.from(base64Data, 'base64');

    if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
      return res
        .status(400)
        .json({ error: 'Image size must be under 5 MB.' });
    }

    const safePrefix =
      typeof fileName === 'string'
        ? fileName
            .replace(/\.[^/.]+$/, '')
            .toLowerCase()
            .replace(/[^a-z0-9_-]/g, '-')
            .replace(/-+/g, '-')
            .slice(0, 24) || 'photo'
        : 'photo';

    const uniqueName = `${safePrefix}-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}.${ext}`;
    const targetPath = path.resolve(uploadsDir, uniqueName);
    if (!targetPath.startsWith(uploadsDir + path.sep)) {
      return res.status(400).json({ error: 'Invalid upload filename.' });
    }
    await fs.promises.writeFile(targetPath, buffer);

    return res.json({ url: `/uploads/${uniqueName}` });
  });

  // Automatic English -> Tamil translation endpoint using fast Gemini Flash Lite
  app.post('/api/translate', translateLimiter, async (req, res) => {
    const rawTexts = req.body?.texts;
    if (!Array.isArray(rawTexts)) {
      return res.status(400).json({ error: 'texts array is required.' });
    }

    const inputs = rawTexts
      .slice(0, 40)
      .map((item) => (typeof item === 'string' ? item.trim().slice(0, 1000) : ''));

    const results: string[] = inputs.map((text) => {
      if (!text) return '';
      if (/^[\d\s₹$.,:%+\-–—/·•|]+$/.test(text)) return text;
      return translationCache.get(text) ?? '';
    });

    const missingEntries: Array<{ idx: number; text: string }> = [];
    inputs.forEach((text, idx) => {
      if (text && !results[idx]) {
        missingEntries.push({ idx, text });
      }
    });

    if (missingEntries.length === 0 || !process.env.GEMINI_API_KEY) {
      return res.json({
        translations: results.map((val, idx) => val || inputs[idx]),
      });
    }

    try {
      const textsToTranslate = missingEntries.map((e) => e.text);
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        system_instruction:
          'You are a professional English-to-Tamil translator for a ladies bespoke tailoring boutique and tailoring academy in Madurai, Tamil Nadu ("Esther Ladies Tailor"). Translate each English string accurately into natural, customer-friendly Tamil. Preserve brand names, certifications, courier names, and terms where appropriate in English script (e.g., Esther, DDDM, WhatsApp, DHL, FedEx, Madurai). Return a JSON object with a "translations" array containing the exact same number of strings in the exact same order.',
        input: JSON.stringify({ texts: textsToTranslate }),
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              translations: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['translations'],
          },
        },
        store: false,
      });

      const rawJson = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(rawJson) as { translations?: unknown };
      const translatedList = Array.isArray(parsed.translations)
        ? parsed.translations
        : [];

      missingEntries.forEach((entry, i) => {
        const translated =
          typeof translatedList[i] === 'string' && translatedList[i].trim()
            ? translatedList[i].trim()
            : entry.text;
        setBoundedMap(translationCache, entry.text, translated, MAX_TRANSLATION_CACHE);
        results[entry.idx] = translated;
      });
    } catch (err) {
      console.warn(
        'Translation fallback:',
        err instanceof Error ? err.message : String(err)
      );
    }

    return res.json({
      translations: results.map((val, idx) => val || inputs[idx]),
    });
  });

  // Visitor IP & Approximate Location endpoint (cached to avoid upstream geo throttling)
  app.get('/api/visitor-meta', visitorMetaLimiter, async (req, res) => {
    const ipAddress = extractClientIp(req);
    const tz = typeof req.query.tz === 'string' ? req.query.tz.slice(0, 64) : '';

    const headerCountry =
      (req.headers['x-appengine-country'] as string | undefined) ||
      (req.headers['cf-ipcountry'] as string | undefined) ||
      '';
    const headerRegion =
      (req.headers['x-appengine-region'] as string | undefined) || '';
    const headerCity =
      (req.headers['x-appengine-city'] as string | undefined) || '';

    const headerParts = [headerCountry, headerRegion, headerCity]
      .map((s) => (s || '').trim())
      .filter((s) => s && s.toLowerCase() !== 'zz');

    if (headerParts.length >= 2) {
      return res.json({
        ipAddress,
        location: headerParts.join(', ').slice(0, 120),
      });
    }

    const cachedGeo = ipGeoCache.get(ipAddress);
    if (cachedGeo && cachedGeo.expiresAt > Date.now()) {
      return res.json({ ipAddress, location: cachedGeo.location });
    }

    if (!isPrivateOrLocalIp(ipAddress)) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 1200);
        const geoRes = await fetch(
          `http://ip-api.com/json/${encodeURIComponent(ipAddress)}?fields=status,country,regionName,city`,
          { signal: controller.signal }
        );
        clearTimeout(timer);
        if (geoRes.ok) {
          const geo = (await geoRes.json()) as {
            status?: string;
            country?: string;
            regionName?: string;
            city?: string;
          };
          if (geo.status === 'success') {
            const loc = [geo.country, geo.regionName, geo.city]
              .filter(Boolean)
              .join(', ')
              .slice(0, 120);
            if (loc) {
              setBoundedMap(
                ipGeoCache,
                ipAddress,
                { location: loc, expiresAt: Date.now() + GEO_TTL_MS },
                MAX_GEO_CACHE
              );
              return res.json({ ipAddress, location: loc });
            }
          }
        }
      } catch {
        // Fallback cleanly to timezone heuristic below
      }
    }

    return res.json({
      ipAddress,
      location: fallbackLocationFromTimezone(tz).slice(0, 120),
    });
  });

  app.get('/api/chat-history', (req, res) => {
    const key = getCallerKey(req);
    res.json({ chatHistory: getBoundedChatEntries(key) });
  });

  app.delete('/api/chat-history', (req, res) => {
    const key = getCallerKey(req);
    chatHistoryStore.delete(key);
    res.json({ ok: true });
  });

  app.post('/api/chat', chatLimiter, async (req, res) => {
    const {
      message,
      history = [],
      lang = 'en',
      knowledgeItems: clientKnowledge,
      studioContext,
      stream: wantsStream = false,
    } = req.body || {};
    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Please enter a message.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error:
          lang === 'ta'
            ? 'AI சேவை கீ அமைக்கப்படவில்லை. WhatsApp (+91 84384 18377) மூலம் நேரடியாகத் தொடர்பு கொள்ளவும்.'
            : 'Gemini API key is not configured in Secrets yet. Please configure GEMINI_API_KEY or contact the shop on WhatsApp (+91 84384 18377).',
      });
    }

    const selectedModel = 'gemini-3.5-flash-lite';
    const customPrompt = authDataState.chatbotConfig?.systemPrompt?.trim();
    const baseInstruction = customPrompt || DEFAULT_STUDIO_SYSTEM_INSTRUCTION;

    const rawKbSource: unknown[] = Array.isArray(clientKnowledge)
      ? clientKnowledge
      : authDataState.chatbotConfig?.knowledgeItems ?? [];

    const activeKnowledge = rawKbSource
      .filter((k): k is Record<string, unknown> => Boolean(k && typeof k === 'object'))
      .map((k) => ({
        category: typeof k.category === 'string' ? k.category.trim().slice(0, 60) : 'General',
        question: typeof k.questionEn === 'string' ? k.questionEn.trim().slice(0, 240) : '',
        answer: typeof k.answerEn === 'string' ? k.answerEn.trim().slice(0, 1200) : '',
        isActive: k.isActive !== false,
      }))
      .filter((k) => k.isActive && k.question && k.answer)
      .slice(0, 50);

    const knowledgeSection =
      activeKnowledge.length > 0
        ? `\n\n--- STUDIO KNOWLEDGE DESK (VERIFIED Q&As) ---\n${activeKnowledge
            .map(
              (item, idx) =>
                `${idx + 1}. [${item.category}] Q: ${item.question}\n   A: ${item.answer}`
            )
            .join('\n')}`
        : '';

    let liveStudioSection = '';
    if (studioContext && typeof studioContext === 'object') {
      const ctx = studioContext as Record<string, unknown>;
      const lines: string[] = [];
      if (typeof ctx.studioName === 'string' && ctx.studioName.trim()) {
        lines.push(`Studio Name: ${ctx.studioName.trim().slice(0, 120)}`);
      }
      if (typeof ctx.phone === 'string' && ctx.phone.trim()) {
        lines.push(`Phone: ${ctx.phone.trim().slice(0, 40)}`);
      }
      if (typeof ctx.whatsapp === 'string' && ctx.whatsapp.trim()) {
        lines.push(`WhatsApp: ${ctx.whatsapp.trim().slice(0, 40)}`);
      }
      if (typeof ctx.hours === 'string' && ctx.hours.trim()) {
        lines.push(`Opening Hours: ${ctx.hours.trim().slice(0, 160)}`);
      }
      if (typeof ctx.address === 'string' && ctx.address.trim()) {
        lines.push(`Shop Address: ${ctx.address.trim().slice(0, 240)}`);
      }
      if (Array.isArray(ctx.services) && ctx.services.length > 0) {
        const svcText = ctx.services
          .slice(0, 25)
          .map((s) => (typeof s === 'string' ? s.trim().slice(0, 180) : ''))
          .filter(Boolean)
          .join('; ');
        if (svcText) lines.push(`Active Tailoring Services: ${svcText}`);
      }
      if (Array.isArray(ctx.classes) && ctx.classes.length > 0) {
        const clsText = ctx.classes
          .slice(0, 15)
          .map((c) => (typeof c === 'string' ? c.trim().slice(0, 180) : ''))
          .filter(Boolean)
          .join('; ');
        if (clsText) lines.push(`Tailoring Classes: ${clsText}`);
      }
      if (lines.length > 0) {
        liveStudioSection = `\n\n--- LIVE STUDIO DETAILS & CATALOG ---\n${lines.join('\n')}`;
      }
    }

    const groundedSystemInstruction = `${baseInstruction}${liveStudioSection}${knowledgeSection}

--- RESPONSE GUIDELINES ---
- Answer customer tailoring, fitting, delivery, class, NRI courier, fabric, or shop questions accurately and warmly using the Studio Knowledge Desk Q&As and Live Studio Details above.
- Keep replies crisp, direct, and easy to read (2 to 4 short sentences, or brief bullet points only when listing multiple items).
- Synthesize across multiple Q&As when a visitor asks a broad or follow-up question.
- If exact stitching charges vary by design/handwork complexity, explain clearly what affects the finish and invite them to message on WhatsApp or visit the shop in Madurai for an exact quote.
- Never invent unverified addresses, phone numbers, fees, or studio policies.
- Preferred response language: ${lang === 'ta' ? 'Tamil (தமிழ்) — natural, polite Tamil' : 'English'} (or match the language of the visitor's latest question if clearly different).`;

    const trimmedMessage = message.trim().slice(0, 1500);

    try {
      const priorTurns = Array.isArray(history)
        ? history
            .filter(
              (h: unknown): h is { role: string; text: string } =>
                Boolean(h && typeof h === 'object' && 'text' in h && 'role' in h)
            )
            .slice(-8)
            .map((h) => ({
              type: h.role === 'model' ? ('model_output' as const) : ('user_input' as const),
              content: [{ type: 'text' as const, text: String(h.text).slice(0, 1000) }],
            }))
        : [];

      const interactionInput =
        priorTurns.length > 0
          ? [
              ...priorTurns.map((t) =>
                t.type === 'user_input'
                  ? { type: 'user_input' as const, content: t.content }
                  : {
                      type: 'user_input' as const,
                      content: [{ type: 'text' as const, text: `[Assistant prior reply]: ${t.content[0].text}` }],
                    }
              ),
              { type: 'user_input' as const, content: [{ type: 'text' as const, text: trimmedMessage }] },
            ]
          : trimmedMessage;

      if (wantsStream) {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();

        let clientDisconnected = false;
        res.on('close', () => {
          if (!res.writableEnded) {
            clientDisconnected = true;
          }
        });

        const stream = await ai.interactions.create({
          model: selectedModel,
          system_instruction: groundedSystemInstruction,
          input: interactionInput,
          generation_config: { thinking_level: 'minimal' },
          stream: true,
          store: false,
        });

        let fullReply = '';
        for await (const event of stream) {
          if (clientDisconnected) break;
          if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
            fullReply += event.delta.text;
            res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
          } else if (event.event_type === 'error') {
            const errMsg = event.error?.message || 'Unable to reach Gemini API.';
            res.write(`data: ${JSON.stringify({ error: errMsg })}\n\n`);
            res.end();
            return;
          }
        }

        if (clientDisconnected) {
          if (!res.writableEnded) res.end();
          return;
        }

        const reply = fullReply.trim();
        if (!reply) {
          res.write(
            `data: ${JSON.stringify({
              error:
                lang === 'ta'
                  ? 'பதில் பெற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.'
                  : 'No reply was returned by the assistant. Please try again.',
            })}\n\n`
          );
          res.end();
          return;
        }

        const key = getCallerKey(req);
        const existing = getBoundedChatEntries(key);
        existing.push(
          { id: `u_${Date.now()}`, role: 'user', content: trimmedMessage },
          { id: `m_${Date.now() + 1}`, role: 'model', content: reply, model: selectedModel }
        );
        setBoundedMap(
          chatHistoryStore,
          key,
          { entries: existing.slice(-30), updatedAt: Date.now() },
          MAX_CHAT_BUCKETS
        );

        res.write(`data: ${JSON.stringify({ done: true, reply, model: selectedModel })}\n\n`);
        res.end();
        return;
      }

      const interaction = await ai.interactions.create({
        model: selectedModel,
        system_instruction: groundedSystemInstruction,
        input: interactionInput,
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({
          error:
            lang === 'ta'
              ? 'பதில் பெற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.'
              : 'No reply was returned by the assistant. Please try again.',
        });
      }

      const key = getCallerKey(req);
      const existing = getBoundedChatEntries(key);
      existing.push(
        { id: `u_${Date.now()}`, role: 'user', content: trimmedMessage },
        { id: `m_${Date.now() + 1}`, role: 'model', content: reply, model: selectedModel }
      );
      setBoundedMap(
        chatHistoryStore,
        key,
        { entries: existing.slice(-30), updatedAt: Date.now() },
        MAX_CHAT_BUCKETS
      );

      return res.json({ reply, model: selectedModel });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Gemini API.';
      console.error('Gemini /api/chat error:', msg);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: msg })}\n\n`);
        if (!res.writableEnded) res.end();
        return;
      }
      return res.status(500).json({ error: msg });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      '/assets',
      express.static(path.join(distPath, 'assets'), {
        maxAge: '365d',
        immutable: true,
      })
    );
    app.use(express.static(distPath, { maxAge: '1h' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Esther Ladies Tailor server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
