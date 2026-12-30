import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createServer as createViteServer } from 'vite';
import {
  PACKAGE_PLANS,
  TEMPLATES_SEED,
  buildDemoContent,
  isFreeTemplateSlug,
} from './src/config/templates.ts';
import {
  createInvitationSchema,
  createOrderSchema,
  loginSchema,
  registerSchema,
  rsvpSubmissionSchema,
  slugSchema,
  updateInvitationSchema,
} from './src/schemas/index.ts';
import { slugifyNames } from './src/utils/format.ts';
import type {
  AdminOverviewStats,
  CustomEnquiryRecord,
  CustomEnquiryService,
  CustomEnquiryStatus,
  FeedbackCategory,
  FeedbackRecord,
  FeedbackStatus,
  InvitationLanguage,
  InvitationRecord,
  OrderRecord,
  PublicInvitationPayload,
  RatingRecord,
  RatingSummary,
  RsvpRecord,
  TemplateConfig,
} from './src/types/index.ts';
import {
  createEnquiry,
  createFeedback,
  createInvitation,
  createOrder,
  createRating,
  createRsvp,
  createSession,
  createUser,
  deleteEnquiryById,
  deleteFeedbackById,
  deleteInvitationById,
  deleteRatingById,
  deleteRsvpById,
  deleteSessionByTokenHash,
  deleteTemplateById,
  ensureDbReady,
  findInvitationById,
  findInvitationBySlug,
  findOrderByGatewayOrderId,
  findOrderById,
  findSessionByTokenHash,
  findTemplateBySlug,
  findUserByEmail,
  findUserById,
  getDatabaseEngine,
  getSiteContent,
  hasAnyAdmin,
  incrementInvitationViews,
  listEnquiries,
  listFeedback,
  listInvitations,
  listOrders,
  listRatings,
  listRsvps,
  listTemplates,
  listUsers,
  saveSiteContent,
  toPublicUser,
  updateEnquiry,
  updateFeedback,
  updateInvitation,
  updateOrder,
  updateRsvp,
  updateUser,
  upsertTemplate,
  type StoredUser,
} from './server/db.ts';
import {
  createRateLimiter,
  detectImageMime,
  generateSessionToken,
  hashPassword,
  hashToken,
  parseCookieHeader,
  sanitizeText,
  verifyCookieCsrf,
  verifyHmacSignature,
  verifyPassword,
} from './server/security.ts';
import { verifyFirebaseIdToken } from './server/firebaseAuth.ts';
import {
  applyPaymentCors,
  createRazorpayGatewayOrder,
  getRazorpayConfig,
  resolveServerCheckoutAmount,
  signPaymentUnlockToken,
  verifyPaymentUnlockToken,
  verifyRazorpayPaymentWithGateway,
} from './api/_lib/razorpay.ts';
import {
  askOmtechoAssistant,
  formatGeminiError,
  generateWeddingCopy,
  isGeminiConfigured,
  recommendTemplates,
} from './api/_lib/gemini.ts';

interface AuthedRequest extends Request {
  user?: StoredUser;
  sessionTokenHash?: string;
}

const PORT = Number(process.env.PORT || 3000);
const UPLOADS_DIR = path.resolve(process.cwd(), 'data', 'uploads');
const SESSION_COOKIE_NAME = 'omtecho_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many authentication attempts. Please wait a few minutes and try again.',
});

const rsvpLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 25,
  message: 'Too many RSVP submissions from this connection. Please try again shortly.',
});

const enquiryLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 12,
  message: 'Too many enquiries sent from this connection. Please wait a few minutes and try again.',
});

const ratingLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many rating submissions from this connection. Please try again shortly.',
});

const feedbackLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many feedback messages sent from this connection. Please try again shortly.',
});

const paymentLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 25,
  message: 'Too many payment requests. Please wait a few minutes and try again.',
});

const aiLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 20,
  message: 'Too many AI requests right now. Please wait a few minutes and try again.',
});


async function resolvePaymentCaller(req: Request): Promise<{ uid: string; email: string } | null> {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token.split('.').length === 3) {
      try {
        const fb = await verifyFirebaseIdToken(token);
        if (fb && fb.uid) {
          return { uid: fb.uid, email: fb.email };
        }
      } catch {
        // Fall through to Express session check
      }
    }
  }
  const session = await resolveAuthenticatedUser(req);
  if (session) {
    if (session.viaCookie && !verifyCookieCsrf(req)) return null;
    return { uid: session.user.id, email: session.user.email };
  }
  return null;
}

function setSessionCookie(res: Response, rawToken: string): void {
  res.cookie(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    maxAge: SESSION_TTL_MS,
    path: '/',
  });
}

function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    path: '/',
  });
}

async function resolveAuthenticatedUser(req: Request): Promise<{ user: StoredUser; tokenHash: string; viaCookie: boolean } | null> {
  const authHeader = req.headers.authorization;
  let rawToken: string | undefined;
  let viaCookie = false;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    rawToken = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookieHeader(req.headers.cookie);
    if (cookies[SESSION_COOKIE_NAME]) {
      rawToken = cookies[SESSION_COOKIE_NAME];
      viaCookie = true;
    }
  }

  if (!rawToken || rawToken.length < 32) return null;
  const tokenHash = hashToken(rawToken);
  const session = await findSessionByTokenHash(tokenHash);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    await deleteSessionByTokenHash(tokenHash);
    return null;
  }
  const user = await findUserById(session.userId);
  if (!user || user.status !== 'active') return null;
  return { user, tokenHash, viaCookie };
}

async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const resolved = await resolveAuthenticatedUser(req);
    if (!resolved) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (resolved.viaCookie && !verifyCookieCsrf(req)) {
      res.status(403).json({ error: 'Request verification failed' });
      return;
    }
    req.user = resolved.user;
    req.sessionTokenHash = resolved.tokenHash;
    next();
  } catch {
    res.status(500).json({ error: 'Authentication check failed' });
  }
}

async function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  await requireAuth(req, res, () => {
    if (!req.user || req.user.role !== 'admin') {
      res.status(403).json({ error: 'Administrator access required' });
      return;
    }
    next();
  });
}

async function generateUniqueSlug(preferred: string, excludeId?: string): Promise<string> {
  const base = preferred
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 48) || 'wedding-invite';

  let candidate = base;
  let counter = 1;
  while (true) {
    const existing = await findInvitationBySlug(candidate);
    if (!existing || existing.id === excludeId) {
      return candidate;
    }
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

async function bootstrapServer() {
  await ensureDbReady();

  const app = express();
  app.set('trust proxy', 1);

  // Strict CORS preflight & response headers for payment API routes
  app.use('/api/payments', (req: Request, res: Response, next: NextFunction) => {
    if (applyPaymentCors(req, res)) return;
    next();
  });

  // Razorpay webhook needs raw body for signature verification
  app.post(
    '/api/payments/razorpay/webhook',
    express.raw({ type: 'application/json' }),
    async (req: Request, res: Response) => {
      try {
        const { webhookSecret } = getRazorpayConfig();
        if (!webhookSecret) {
          res.status(503).json({ error: 'Webhook secret not configured' });
          return;
        }
        const signature = String(req.headers['x-razorpay-signature'] || '');
        const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(String(req.body || ''));
        if (!verifyHmacSignature(rawBody, signature, webhookSecret)) {
          res.status(400).json({ error: 'Invalid webhook signature' });
          return;
        }
        const event = JSON.parse(rawBody.toString('utf8')) as {
          event?: string;
          payload?: {
            payment?: { entity?: { id?: string; order_id?: string; method?: string; error_description?: string } };
            order?: { entity?: { id?: string } };
          };
        };
        const eventName = String(event.event || '');
        const paymentEntity = event.payload?.payment?.entity;
        const orderEntity = event.payload?.order?.entity;
        const gatewayOrderId = String(paymentEntity?.order_id || orderEntity?.id || '');
        const gatewayPaymentId = String(paymentEntity?.id || '');

        if (gatewayOrderId) {
          const order = await findOrderByGatewayOrderId(gatewayOrderId);
          if (order) {
            if (
              (eventName === 'payment.captured' ||
                eventName === 'payment.authorized' ||
                eventName === 'order.paid') &&
              order.paymentStatus !== 'paid'
            ) {
              const paidAt = new Date().toISOString();
              await updateOrder(order.id, {
                paymentStatus: 'paid',
                gatewayPaymentId: gatewayPaymentId || order.gatewayPaymentId,
                paidAt,
              });
              await updateInvitation(order.invitationId, {
                isPaid: true,
                packageTier: order.packageTier,
                status: 'published',
                publishedAt: paidAt,
              });
            } else if (eventName === 'payment.failed' && order.paymentStatus === 'created') {
              await updateOrder(order.id, {
                paymentStatus: 'failed',
                gatewayPaymentId: gatewayPaymentId || order.gatewayPaymentId,
              });
            } else if (eventName === 'refund.processed' && order.paymentStatus !== 'refunded') {
              await updateOrder(order.id, {
                paymentStatus: 'refunded',
              });
            }
          }
        }
        res.json({
          received: true,
          event: eventName || 'unknown',
          orderId: gatewayOrderId || undefined,
          paymentId: gatewayPaymentId || undefined,
        });
      } catch {
        res.status(500).json({ error: 'Webhook processing error' });
      }
    }
  );

  // JSON body parser with headroom for base64 image uploads (validated strictly in /api/uploads)
  app.use(express.json({ limit: '5mb' }));

  // Basic security headers for API responses (avoid X-Frame-Options so iframe preview works)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health (no internals exposed publicly)
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // ---------- PUBLIC CONFIG & TEMPLATES ----------
  app.get('/api/site-content', async (_req, res) => {
    try {
      const content = await getSiteContent();
      const adminExists = await hasAnyAdmin();
      const razorpay = getRazorpayConfig();
      res.json({
        content,
        packages: PACKAGE_PLANS,
        paymentMode: razorpay.enabled ? 'razorpay' : 'test',
        adminSetupRequired: !adminExists,
        databaseEngine: getDatabaseEngine(),
      });
    } catch {
      res.status(500).json({ error: 'Failed to load site configuration' });
    }
  });

  app.get('/api/templates', async (_req, res) => {
    try {
      const templates = await listTemplates(false);
      res.json({ templates });
    } catch {
      res.status(500).json({ error: 'Failed to load templates' });
    }
  });

  app.get('/api/templates/:slug', async (req, res) => {
    try {
      const tpl = await findTemplateBySlug(String(req.params.slug));
      if (!tpl || !tpl.isActive) {
        res.status(404).json({ error: 'Template not found' });
        return;
      }
      res.json({ template: tpl, demoContent: buildDemoContent(tpl.slug) });
    } catch {
      res.status(500).json({ error: 'Failed to load template' });
    }
  });

  // ---------- AUTH ----------
  app.post('/api/auth/register', authLimiter, async (req, res) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data' });
        return;
      }
      const email = parsed.data.email.toLowerCase();
      const existing = await findUserByEmail(email);
      if (existing) {
        res.status(409).json({ error: 'An account with this email already exists' });
        return;
      }

      const configuredAdmin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      const role = configuredAdmin && email === configuredAdmin ? 'admin' : 'customer';

      const passwordHash = await hashPassword(parsed.data.password);
      const user: StoredUser = {
        id: `usr-${crypto.randomUUID()}`,
        fullName: sanitizeText(parsed.data.fullName),
        email,
        role,
        status: 'active',
        emailVerified: true,
        passwordHash,
        createdAt: new Date().toISOString(),
      };
      await createUser(user);

      const rawToken = generateSessionToken();
      await createSession({
        id: `ses-${crypto.randomUUID()}`,
        tokenHash: hashToken(rawToken),
        userId: user.id,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
      });
      setSessionCookie(res, rawToken);
      res.status(201).json({ token: rawToken, user: toPublicUser(user) });
    } catch {
      res.status(500).json({ error: 'Unable to complete registration' });
    }
  });

  app.post('/api/auth/login', authLimiter, async (req, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid credentials' });
        return;
      }
      const user = await findUserByEmail(parsed.data.email);
      if (!user) {
        res.status(401).json({ error: 'Invalid email or password' });
        return;
      }
      if (user.status !== 'active') {
        res.status(403).json({ error: 'This account has been suspended' });
        return;
      }
      const match = await verifyPassword(parsed.data.password, user.passwordHash);
      if (!match) {
        res.status(401).json({ error: 'Invalid email or password' });
        return;
      }
      const rawToken = generateSessionToken();
      await createSession({
        id: `ses-${crypto.randomUUID()}`,
        tokenHash: hashToken(rawToken),
        userId: user.id,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
      });
      setSessionCookie(res, rawToken);
      res.json({ token: rawToken, user: toPublicUser(user) });
    } catch {
      res.status(500).json({ error: 'Unable to sign in' });
    }
  });

  app.post('/api/auth/logout', async (req, res) => {
    try {
      const resolved = await resolveAuthenticatedUser(req);
      if (resolved) {
        await deleteSessionByTokenHash(resolved.tokenHash);
      }
      clearSessionCookie(res);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Logout failed' });
    }
  });

  app.get('/api/auth/me', requireAuth, async (req: AuthedRequest, res) => {
    const adminExists = await hasAnyAdmin();
    res.json({
      user: req.user ? toPublicUser(req.user) : null,
      adminSetupRequired: !adminExists,
    });
  });

  app.patch('/api/auth/profile', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const fullName = typeof req.body?.fullName === 'string' ? sanitizeText(req.body.fullName) : '';
      if (fullName.length < 2 || fullName.length > 80) {
        res.status(400).json({ error: 'Full name must be between 2 and 80 characters' });
        return;
      }
      const updated = await updateUser(req.user!.id, { fullName });
      res.json({ user: updated ? toPublicUser(updated) : null });
    } catch {
      res.status(500).json({ error: 'Failed to update profile' });
    }
  });

  // First-run atomic admin claim route (locks immediately once any admin exists)
  app.post('/api/auth/claim-admin', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const adminExists = await hasAnyAdmin();
      if (adminExists) {
        res.status(403).json({ error: 'An administrator account has already been configured' });
        return;
      }
      const configuredAdmin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      if (configuredAdmin && req.user!.email.toLowerCase() !== configuredAdmin) {
        res.status(403).json({ error: 'Only the configured studio administrator email can claim this role' });
        return;
      }
      const updated = await updateUser(req.user!.id, { role: 'admin' });
      res.json({ user: updated ? toPublicUser(updated) : null });
    } catch {
      res.status(500).json({ error: 'Failed to configure administrator access' });
    }
  });

  // ---------- UPLOADS (Magic-byte validated, confined path) ----------
  app.post('/api/uploads', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
      const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
      if (!match) {
        res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are accepted' });
        return;
      }
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length > 3 * 1024 * 1024) {
        res.status(400).json({ error: 'Image must be smaller than 3 MB' });
        return;
      }
      const detected = detectImageMime(buffer);
      if (!detected) {
        res.status(400).json({ error: 'Uploaded file does not match a valid image signature' });
        return;
      }
      const filename = `${crypto.randomUUID()}.${detected.ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, filename);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid upload destination' });
        return;
      }
      fs.writeFileSync(targetPath, buffer);
      res.status(201).json({ url: `/api/uploads/${filename}` });
    } catch {
      res.status(500).json({ error: 'Failed to upload image' });
    }
  });

  app.get('/api/uploads/:filename', (req, res) => {
    const filename = path.basename(String(req.params.filename || ''));
    if (!/^[a-f0-9-]+\.(jpg|png|webp)$/.test(filename)) {
      res.status(400).json({ error: 'Invalid image path' });
      return;
    }
    const fullPath = path.resolve(UPLOADS_DIR, filename);
    if (!fullPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(fullPath)) {
      res.status(404).json({ error: 'Image not found' });
      return;
    }
    const ext = path.extname(filename).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    res.setHeader('Content-Type', mime);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    fs.createReadStream(fullPath).pipe(res);
  });

  // ---------- INVITATIONS (Customer CRUD) ----------
  app.get('/api/invitations', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const items = await listInvitations({ userId: req.user!.id });
      const withCounts = await Promise.all(
        items.map(async (inv) => {
          const rsvps = await listRsvps({ invitationId: inv.id });
          const confirmedGuests = rsvps
            .filter((r) => r.attendanceStatus === 'attending')
            .reduce((sum, r) => sum + r.guestCount, 0);
          return {
            ...inv,
            rsvpSummary: {
              totalResponses: rsvps.length,
              confirmedGuests,
            },
          };
        })
      );
      res.json({ invitations: withCounts });
    } catch {
      res.status(500).json({ error: 'Failed to load invitations' });
    }
  });

  app.post('/api/invitations', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const parsed = createInvitationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid invitation payload' });
        return;
      }
      const tpl = await findTemplateBySlug(parsed.data.templateSlug);
      if (!tpl || !tpl.isActive) {
        res.status(404).json({ error: 'Selected template is unavailable' });
        return;
      }

      const demo = buildDemoContent(tpl.slug);
      const brideName = parsed.data.brideName ? sanitizeText(parsed.data.brideName) : demo.brideName;
      const groomName = parsed.data.groomName ? sanitizeText(parsed.data.groomName) : demo.groomName;
      const weddingDate = parsed.data.weddingDate || demo.weddingDate;
      const slug = await generateUniqueSlug(slugifyNames(groomName, brideName));
      const now = new Date().toISOString();

      const record: InvitationRecord = {
        id: `inv-${crypto.randomUUID()}`,
        userId: req.user!.id,
        templateId: tpl.id,
        templateSlug: tpl.slug,
        slug,
        language: parsed.data.language,
        status: 'draft',
        isPaid: false,
        packageTier: tpl.tier,
        content: {
          ...demo,
          brideName,
          groomName,
          weddingDate,
          monogram: `${groomName.charAt(0).toUpperCase()} & ${brideName.charAt(0).toUpperCase()}`,
        },
        theme: {
          backgroundColor: tpl.palette.background,
          textColor: tpl.palette.text,
          accentColor: tpl.palette.accent,
          headingFont: tpl.headingFont,
          bodyFont: tpl.bodyFont,
        },
        views: 0,
        createdAt: now,
        updatedAt: now,
      };
      await createInvitation(record);
      res.status(201).json({ invitation: record });
    } catch {
      res.status(500).json({ error: 'Failed to create invitation' });
    }
  });

  app.get('/api/invitations/check-slug', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const rawSlug = String(req.query.slug || '');
      const excludeId = typeof req.query.excludeId === 'string' ? req.query.excludeId : undefined;
      const parsed = slugSchema.safeParse(rawSlug);
      if (!parsed.success) {
        res.json({ available: false, reason: parsed.error.issues[0]?.message || 'Invalid slug format' });
        return;
      }
      const existing = await findInvitationBySlug(parsed.data);
      const available = !existing || existing.id === excludeId;
      res.json({ available, slug: parsed.data, reason: available ? '' : 'This URL is already taken' });
    } catch {
      res.status(500).json({ error: 'Slug check failed' });
    }
  });

  app.get('/api/invitations/:id', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const inv = await findInvitationById(String(req.params.id));
      if (!inv) {
        res.status(404).json({ error: 'Invitation not found' });
        return;
      }
      if (inv.userId !== req.user!.id && req.user!.role !== 'admin') {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }
      res.json({ invitation: inv });
    } catch {
      res.status(500).json({ error: 'Failed to fetch invitation' });
    }
  });

  app.patch('/api/invitations/:id', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const inv = await findInvitationById(String(req.params.id));
      if (!inv) {
        res.status(404).json({ error: 'Invitation not found' });
        return;
      }
      if (inv.userId !== req.user!.id && req.user!.role !== 'admin') {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }
      const parsed = updateInvitationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid invitation update' });
        return;
      }

      const patch: Partial<InvitationRecord> = {};
      if (parsed.data.slug && parsed.data.slug !== inv.slug) {
        const collision = await findInvitationBySlug(parsed.data.slug);
        if (collision && collision.id !== inv.id) {
          res.status(409).json({ error: 'That invitation URL slug is already taken' });
          return;
        }
        patch.slug = parsed.data.slug;
      }
      if (parsed.data.templateSlug && parsed.data.templateSlug !== inv.templateSlug) {
        const tpl = await findTemplateBySlug(parsed.data.templateSlug);
        if (!tpl || !tpl.isActive) {
          res.status(404).json({ error: 'Template not found' });
          return;
        }
        patch.templateSlug = tpl.slug;
        patch.templateId = tpl.id;
      }
      if (parsed.data.language) patch.language = parsed.data.language;
      if (parsed.data.content) patch.content = parsed.data.content;
      if (parsed.data.theme) patch.theme = parsed.data.theme;

      const updated = await updateInvitation(inv.id, patch);
      res.json({ invitation: updated });
    } catch {
      res.status(500).json({ error: 'Failed to save invitation' });
    }
  });

  app.post('/api/invitations/:id/publish', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const inv = await findInvitationById(String(req.params.id));
      if (!inv) {
        res.status(404).json({ error: 'Invitation not found' });
        return;
      }
      if (inv.userId !== req.user!.id && req.user!.role !== 'admin') {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }
      if (!inv.isPaid && !isFreeTemplateSlug(inv.templateSlug) && req.user!.role !== 'admin') {
        res.status(402).json({ error: 'Complete checkout to unlock publishing for this invitation' });
        return;
      }
      const nextStatus = req.body?.action === 'unpublish' ? 'unpublished' : 'published';
      const updated = await updateInvitation(inv.id, {
        status: nextStatus,
        publishedAt: nextStatus === 'published' ? inv.publishedAt || new Date().toISOString() : inv.publishedAt,
      });
      res.json({ invitation: updated });
    } catch {
      res.status(500).json({ error: 'Failed to update publish status' });
    }
  });

  app.delete('/api/invitations/:id', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const inv = await findInvitationById(String(req.params.id));
      if (!inv) {
        res.status(404).json({ error: 'Invitation not found' });
        return;
      }
      if (inv.userId !== req.user!.id && req.user!.role !== 'admin') {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }
      await deleteInvitationById(inv.id);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete invitation' });
    }
  });

  // ---------- PUBLIC INVITATION RENDERING ENGINE ----------
  app.get('/api/public/invitations/:slug', async (req, res) => {
    try {
      const slug = String(req.params.slug || '').trim().toLowerCase();
      const inv = await findInvitationBySlug(slug);
      if (!inv || inv.status !== 'published') {
        res.status(404).json({ error: 'Invitation not found or not published yet' });
        return;
      }
      if (!isFreeTemplateSlug(inv.templateSlug) && !inv.isPaid) {
        res.status(402).json({ error: 'This wedding invitation link is locked until payment is completed.' });
        return;
      }
      const tpl = await findTemplateBySlug(inv.templateSlug);
      if (!tpl) {
        res.status(404).json({ error: 'Invitation template unavailable' });
        return;
      }

      await incrementInvitationViews(inv.id);
      const rsvps = await listRsvps({ invitationId: inv.id });
      const publicWishes = rsvps
        .filter((r) => r.wishApproved && r.message && r.message.trim().length > 0)
        .slice(0, 24)
        .map((r) => ({
          id: r.id,
          guestName: r.guestName,
          message: r.message || '',
          createdAt: r.createdAt,
        }));

      const payload: PublicInvitationPayload = {
        id: inv.id,
        slug: inv.slug,
        templateSlug: inv.templateSlug,
        language: inv.language,
        status: 'published',
        content: inv.content,
        theme: inv.theme,
        publishedAt: inv.publishedAt,
        template: {
          id: tpl.id,
          slug: tpl.slug,
          name: tpl.name,
          tamilName: tpl.tamilName,
          palette: tpl.palette,
          headingFont: tpl.headingFont,
          bodyFont: tpl.bodyFont,
          openingStyle: tpl.openingStyle,
          artworkUrl: tpl.artworkUrl,
          category: tpl.category,
        },
        publicWishes,
      };
      res.json({ invitation: payload });
    } catch {
      res.status(500).json({ error: 'Unable to load invitation' });
    }
  });

  app.post('/api/public/invitations/:slug/rsvp', rsvpLimiter, async (req, res) => {
    try {
      const slug = String(req.params.slug || '').trim().toLowerCase();
      const inv = await findInvitationBySlug(slug);
      if (!inv || inv.status !== 'published') {
        res.status(404).json({ error: 'Invitation is not accepting responses' });
        return;
      }
      if (!isFreeTemplateSlug(inv.templateSlug) && !inv.isPaid) {
        res.status(402).json({ error: 'This wedding invitation link is locked until payment is completed.' });
        return;
      }
      if (!inv.content.allowRsvp) {
        res.status(403).json({ error: 'RSVP submissions are closed for this invitation' });
        return;
      }
      const parsed = rsvpSubmissionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid RSVP details' });
        return;
      }

      const existing = await listRsvps({ invitationId: inv.id });
      const normName = parsed.data.guestName.toLowerCase();
      const normPhone = (parsed.data.phone || '').replace(/\D/g, '');
      const duplicate = existing.find((r) => {
        const sameName = r.guestName.toLowerCase() === normName;
        const rPhone = (r.phone || '').replace(/\D/g, '');
        return sameName && ((normPhone && rPhone && normPhone === rPhone) || (!normPhone && !rPhone));
      });
      if (duplicate) {
        res.status(409).json({ error: 'An RSVP with this name has already been recorded for this invitation.' });
        return;
      }

      const record: RsvpRecord = {
        id: `rsvp-${crypto.randomUUID()}`,
        invitationId: inv.id,
        invitationSlug: inv.slug,
        guestName: sanitizeText(parsed.data.guestName),
        phone: parsed.data.phone ? sanitizeText(parsed.data.phone) : undefined,
        attendanceStatus: parsed.data.attendanceStatus,
        guestCount: parsed.data.attendanceStatus === 'declined' ? 1 : parsed.data.guestCount,
        eventResponses: parsed.data.eventResponses,
        dietaryPreferences: parsed.data.dietaryPreferences ? sanitizeText(parsed.data.dietaryPreferences) : undefined,
        message: parsed.data.message ? sanitizeText(parsed.data.message) : undefined,
        wishApproved: true,
        createdAt: new Date().toISOString(),
      };
      await createRsvp(record);
      res.status(201).json({
        rsvp: {
          id: record.id,
          guestName: record.guestName,
          attendanceStatus: record.attendanceStatus,
          guestCount: record.guestCount,
        },
      });
    } catch {
      res.status(500).json({ error: 'Unable to submit RSVP right now' });
    }
  });

  // ---------- CUSTOMER RSVP MANAGEMENT ----------
  app.get('/api/invitations/:id/rsvps', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const inv = await findInvitationById(String(req.params.id));
      if (!inv) {
        res.status(404).json({ error: 'Invitation not found' });
        return;
      }
      if (inv.userId !== req.user!.id && req.user!.role !== 'admin') {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }
      const rsvps = await listRsvps({ invitationId: inv.id });
      const attending = rsvps.filter((r) => r.attendanceStatus === 'attending');
      const declined = rsvps.filter((r) => r.attendanceStatus === 'declined');
      const pending = rsvps.filter((r) => r.attendanceStatus === 'pending');

      const eventCounts: Record<string, number> = {};
      for (const ev of inv.content.events) {
        eventCounts[ev.id] = attending
          .filter((r) => r.eventResponses[ev.id] !== false)
          .reduce((sum, r) => sum + r.guestCount, 0);
      }

      res.json({
        rsvps,
        summary: {
          totalResponses: rsvps.length,
          confirmedResponses: attending.length,
          confirmedGuests: attending.reduce((s, r) => s + r.guestCount, 0),
          declinedResponses: declined.length,
          pendingResponses: pending.length,
          eventCounts,
        },
      });
    } catch {
      res.status(500).json({ error: 'Failed to load RSVP responses' });
    }
  });

  app.patch('/api/rsvps/:id', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const all = await listRsvps();
      const target = all.find((r) => r.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'RSVP not found' });
        return;
      }
      const inv = await findInvitationById(target.invitationId);
      if (!inv || (inv.userId !== req.user!.id && req.user!.role !== 'admin')) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }
      const wishApproved = typeof req.body?.wishApproved === 'boolean' ? req.body.wishApproved : target.wishApproved;
      const updated = await updateRsvp(target.id, { wishApproved });
      res.json({ rsvp: updated });
    } catch {
      res.status(500).json({ error: 'Failed to update RSVP' });
    }
  });

  app.delete('/api/rsvps/:id', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const all = await listRsvps();
      const target = all.find((r) => r.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'RSVP not found' });
        return;
      }
      const inv = await findInvitationById(target.invitationId);
      if (!inv || (inv.userId !== req.user!.id && req.user!.role !== 'admin')) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }
      await deleteRsvpById(target.id);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete RSVP' });
    }
  });

  // ---------- AI ASSISTANT (Server-Side Gemini Interactions API) ----------
  app.use('/api/ai', (req: Request, res: Response, next: NextFunction) => {
    if (applyPaymentCors(req, res)) return;
    next();
  });

  app.get('/api/ai/status', (_req, res) => {
    res.json({ enabled: isGeminiConfigured() });
  });

  app.post('/api/ai/wedding-copy', aiLimiter, async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const copy = await generateWeddingCopy({
        groomName: typeof body.groomName === 'string' ? body.groomName : '',
        brideName: typeof body.brideName === 'string' ? body.brideName : '',
        groomParents: typeof body.groomParents === 'string' ? body.groomParents : '',
        brideParents: typeof body.brideParents === 'string' ? body.brideParents : '',
        weddingDate: typeof body.weddingDate === 'string' ? body.weddingDate : '',
        venueName: typeof body.venueName === 'string' ? body.venueName : '',
        language: typeof body.language === 'string' ? body.language : 'en',
        tone: typeof body.tone === 'string' ? body.tone : 'traditional',
        notes: typeof body.notes === 'string' ? body.notes : '',
      });
      res.json({ copy });
    } catch (error) {
      const mapped = formatGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/recommend', aiLimiter, async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const query = typeof body.query === 'string' ? body.query : '';
      const recommendations = await recommendTemplates(query);
      res.json({ recommendations });
    } catch (error) {
      const mapped = formatGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/chat', aiLimiter, async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const reply = await askOmtechoAssistant(body.messages);
      res.json({ reply });
    } catch (error) {
      const mapped = formatGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // ---------- PAYMENTS (Razorpay + Server-Verified Checkout) ----------
  app.get('/api/payments/config', (_req, res) => {
    const razorpay = getRazorpayConfig();
    res.json({
      enabled: razorpay.enabled,
      mode: razorpay.enabled ? 'razorpay' : 'setup_required',
      keyId: razorpay.enabled ? razorpay.keyId : undefined,
      webhookConfigured: Boolean(razorpay.webhookSecret),
      methods: ['upi', 'card', 'netbanking', 'wallet'],
    });
  });

  app.post('/api/payments/razorpay/order', paymentLimiter, async (req, res) => {
    try {
      const caller = await resolvePaymentCaller(req);
      if (!caller) {
        res.status(401).json({ error: 'Please sign in to start payment.' });
        return;
      }

      const razorpay = getRazorpayConfig();
      if (!razorpay.enabled) {
        res.status(503).json({
          error: 'Razorpay API keys are not configured on the server yet.',
          mode: 'setup_required',
        });
        return;
      }

      const invitationId =
        typeof req.body?.invitationId === 'string' ? req.body.invitationId.trim().slice(0, 80) : '';
      const templateSlug =
        typeof req.body?.templateSlug === 'string' ? req.body.templateSlug.trim().slice(0, 80) : '';
      const rawTier = req.body?.packageTier;
      const packageTier: 'basic' | 'premium' | 'luxury' | 'custom' =
        rawTier === 'premium' || rawTier === 'luxury' || rawTier === 'custom' ? rawTier : 'basic';
      const customerName =
        typeof req.body?.customerName === 'string' ? req.body.customerName.trim().slice(0, 120) : '';
      const customerEmail =
        typeof req.body?.customerEmail === 'string' ? req.body.customerEmail.trim().slice(0, 180) : caller.email;
      const customerPhone =
        typeof req.body?.customerPhone === 'string' ? req.body.customerPhone.trim().slice(0, 30) : '';

      if (!invitationId || !templateSlug) {
        res.status(400).json({ error: 'Missing invitation or template details.' });
        return;
      }

      const pricing = resolveServerCheckoutAmount(templateSlug, packageTier);
      if (!pricing) {
        res.status(400).json({ error: 'This template is free or unavailable for payment.' });
        return;
      }

      const rpOrder = await createRazorpayGatewayOrder({
        keyId: razorpay.keyId,
        keySecret: razorpay.keySecret,
        amountInRupees: pricing.amount,
        invitationId,
        userId: caller.uid,
        templateSlug,
        templateName: pricing.templateName,
        packageTier: pricing.effectiveTier,
        customerName,
        customerEmail,
        customerPhone,
      });

      res.status(201).json({
        razorpayOrderId: rpOrder.id,
        razorpayKeyId: razorpay.keyId,
        amount: rpOrder.amount,
        currency: rpOrder.currency,
        packageTier: pricing.effectiveTier,
        templateName: pricing.templateName,
        receipt: rpOrder.receipt,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to initialize Razorpay checkout.',
      });
    }
  });

  app.post('/api/payments/razorpay/verify', paymentLimiter, async (req, res) => {
    try {
      const caller = await resolvePaymentCaller(req);
      if (!caller) {
        res.status(401).json({ error: 'Please sign in to verify payment.' });
        return;
      }
      const razorpay = getRazorpayConfig();
      if (!razorpay.enabled) {
        res.status(503).json({ error: 'Razorpay keys are not configured on the server.' });
        return;
      }
      const razorpayOrderId =
        typeof req.body?.razorpayOrderId === 'string' ? req.body.razorpayOrderId.trim() : '';
      const razorpayPaymentId =
        typeof req.body?.razorpayPaymentId === 'string' ? req.body.razorpayPaymentId.trim() : '';
      const razorpaySignature =
        typeof req.body?.razorpaySignature === 'string' ? req.body.razorpaySignature.trim() : '';
      const invitationId =
        typeof req.body?.invitationId === 'string' ? req.body.invitationId.trim().slice(0, 80) : '';
      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        res.status(400).json({ error: 'Incomplete Razorpay payment verification details.' });
        return;
      }
      const result = await verifyRazorpayPaymentWithGateway({
        keyId: razorpay.keyId,
        keySecret: razorpay.keySecret,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        expectedUserId: caller.uid,
        expectedInvitationId: invitationId || undefined,
      });
      if (!result.verified) {
        res.status(result.statusCode || 400).json({ error: result.error || 'Payment verification failed.' });
        return;
      }
      const resolvedInvitationId = result.invitationId || invitationId;
      const unlockToken = resolvedInvitationId
        ? signPaymentUnlockToken(
            {
              uid: caller.uid,
              invitationId: resolvedInvitationId,
              gatewayOrderId: result.gatewayOrderId,
              gatewayPaymentId: result.gatewayPaymentId,
              amount: result.amount,
              method: result.method,
            },
            razorpay.keySecret
          )
        : undefined;
      res.json({
        verified: true,
        gatewayOrderId: result.gatewayOrderId,
        gatewayPaymentId: result.gatewayPaymentId,
        invitationId: resolvedInvitationId || undefined,
        amount: result.amount,
        currency: result.currency,
        method: result.method,
        paymentStatus: result.paymentStatus,
        unlockToken,
      });
    } catch {
      res.status(500).json({ error: 'Payment verification failed.' });
    }
  });

  app.post('/api/payments/razorpay/status', paymentLimiter, async (req, res) => {
    try {
      const caller = await resolvePaymentCaller(req);
      if (!caller) {
        res.status(401).json({ error: 'Please sign in to check payment status.' });
        return;
      }
      const razorpay = getRazorpayConfig();
      if (!razorpay.enabled) {
        res.json({ unlocked: false });
        return;
      }
      const invitationId =
        typeof req.body?.invitationId === 'string' ? req.body.invitationId.trim().slice(0, 80) : '';
      const unlockToken =
        typeof req.body?.unlockToken === 'string' ? req.body.unlockToken.trim() : '';
      if (!invitationId || !unlockToken) {
        res.json({ unlocked: false });
        return;
      }
      const claims = verifyPaymentUnlockToken(unlockToken, razorpay.keySecret);
      if (!claims || claims.uid !== caller.uid || claims.invitationId !== invitationId) {
        res.json({ unlocked: false });
        return;
      }
      res.json({
        unlocked: true,
        gatewayOrderId: claims.gatewayOrderId,
        gatewayPaymentId: claims.gatewayPaymentId,
        amount: claims.amount,
        method: claims.method,
      });
    } catch {
      res.status(500).json({ error: 'Unable to verify payment unlock status.' });
    }
  });

  app.get('/api/orders', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const orders = await listOrders({ userId: req.user!.id });
      res.json({ orders });
    } catch {
      res.status(500).json({ error: 'Failed to load orders' });
    }
  });

  app.post('/api/payments/orders', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const parsed = createOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid order details' });
        return;
      }
      const inv = await findInvitationById(parsed.data.invitationId);
      if (!inv || inv.userId !== req.user!.id) {
        res.status(404).json({ error: 'Invitation not found' });
        return;
      }
      const pricing = resolveServerCheckoutAmount(inv.templateSlug, parsed.data.packageTier);
      if (!pricing) {
        res.status(400).json({ error: 'This template is free or invalid for checkout' });
        return;
      }
      const plan = PACKAGE_PLANS.find((p) => p.id === pricing.effectiveTier) || PACKAGE_PLANS[0];

      const amount = pricing.amount;
      const razorpay = getRazorpayConfig();
      if (!razorpay.enabled) {
        res.status(503).json({
          error: 'Razorpay API keys are not configured on the server yet.',
          mode: 'setup_required',
        });
        return;
      }

      const rpOrder = await createRazorpayGatewayOrder({
        keyId: razorpay.keyId,
        keySecret: razorpay.keySecret,
        amountInRupees: amount,
        invitationId: inv.id,
        userId: req.user!.id,
        templateSlug: inv.templateSlug,
        templateName: pricing.templateName,
        packageTier: plan.id,
        customerName: req.user!.fullName,
        customerEmail: req.user!.email,
      });

      const order: OrderRecord = {
        id: `ord-${crypto.randomUUID()}`,
        userId: req.user!.id,
        userEmail: req.user!.email,
        invitationId: inv.id,
        invitationSlug: inv.slug,
        templateSlug: inv.templateSlug,
        templateName: pricing.templateName,
        customerName: req.user!.fullName,
        customerEmail: req.user!.email,
        packageTier: plan.id,
        amount,
        currency: 'INR',
        paymentStatus: 'created',
        paymentMode: 'razorpay',
        gatewayOrderId: rpOrder.id,
        createdAt: new Date().toISOString(),
      };
      await createOrder(order);

      res.status(201).json({
        order,
        razorpayKeyId: razorpay.keyId,
      });
    } catch {
      res.status(500).json({ error: 'Failed to initialize checkout' });
    }
  });

  app.post('/api/payments/verify', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const orderId = typeof req.body?.orderId === 'string' ? req.body.orderId : '';
      const gatewayPaymentId = typeof req.body?.razorpayPaymentId === 'string' ? req.body.razorpayPaymentId : '';
      const signature = typeof req.body?.razorpaySignature === 'string' ? req.body.razorpaySignature : '';

      const order = await findOrderById(orderId);
      if (!order || order.userId !== req.user!.id) {
        res.status(404).json({ error: 'Order not found' });
        return;
      }

      if (order.paymentMode === 'razorpay') {
        const { keyId, keySecret, enabled } = getRazorpayConfig();
        if (!enabled) {
          res.status(503).json({ error: 'Razorpay keys are not configured on the server.' });
          return;
        }
        const verification = await verifyRazorpayPaymentWithGateway({
          keyId,
          keySecret,
          razorpayOrderId: order.gatewayOrderId,
          razorpayPaymentId: gatewayPaymentId,
          razorpaySignature: signature,
          expectedUserId: req.user!.id,
        });
        if (!verification.verified) {
          await updateOrder(order.id, { paymentStatus: 'failed' });
          res.status(verification.statusCode || 400).json({
            error: verification.error || 'Payment signature verification failed',
          });
          return;
        }
      } else {
        res.status(400).json({ error: 'Simulated payments are disabled. Please use Razorpay checkout.' });
        return;
      }

      const finalPaymentId = gatewayPaymentId;
      const paidAt = new Date().toISOString();
      const updatedOrder = await updateOrder(order.id, {
        paymentStatus: 'paid',
        gatewayPaymentId: finalPaymentId,
        paidAt,
      });

      const updatedInv = await updateInvitation(order.invitationId, {
        isPaid: true,
        packageTier: order.packageTier,
        status: 'published',
        publishedAt: paidAt,
      });

      res.json({ order: updatedOrder, invitation: updatedInv });
    } catch {
      res.status(500).json({ error: 'Payment verification failed' });
    }
  });

  // ---------- PUBLIC CUSTOM ENQUIRY API ----------
  const ALLOWED_ENQUIRY_SERVICES: CustomEnquiryService[] = [
    'Custom Wedding Card',
    'Full Wedding Website',
    'Card + Website Suite',
  ];
  const ALLOWED_ENQUIRY_LANGUAGES: InvitationLanguage[] = ['en', 'ta', 'hi', 'te', 'kn', 'ml'];
  const ALLOWED_ENQUIRY_STATUSES: CustomEnquiryStatus[] = ['new', 'contacted', 'completed'];

  app.post('/api/enquiries', enquiryLimiter, async (req, res) => {
    try {
      const body = req.body || {};
      const name = typeof body.name === 'string' ? sanitizeText(body.name).slice(0, 120) : '';
      const phone = typeof body.phone === 'string' ? sanitizeText(body.phone).slice(0, 32) : '';
      const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
      const weddingDate = typeof body.weddingDate === 'string' ? sanitizeText(body.weddingDate).slice(0, 20) : '';
      const preferredTheme = typeof body.preferredTheme === 'string' ? sanitizeText(body.preferredTheme).slice(0, 80) : '';
      const budgetRange = typeof body.budgetRange === 'string' ? sanitizeText(body.budgetRange).slice(0, 60) : '';
      const message = typeof body.message === 'string' ? sanitizeText(body.message).slice(0, 1500) : '';
      const serviceType: CustomEnquiryService = ALLOWED_ENQUIRY_SERVICES.includes(body.serviceType)
        ? body.serviceType
        : 'Card + Website Suite';
      const language: InvitationLanguage = ALLOWED_ENQUIRY_LANGUAGES.includes(body.language)
        ? body.language
        : 'en';

      if (name.length < 2) {
        res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
        return;
      }
      if (phone.length < 7 && !email) {
        res.status(400).json({ error: 'Please provide a valid phone/WhatsApp number or email address.' });
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (message.length < 5) {
        res.status(400).json({ error: 'Please share a short note about your custom card or website.' });
        return;
      }

      const now = new Date().toISOString();
      const shortCode = crypto.randomBytes(2).toString('hex').toUpperCase();
      const record: CustomEnquiryRecord = {
        id: `enq-${crypto.randomUUID()}`,
        referenceCode: `OMT-${new Date().getFullYear()}-${shortCode}`,
        name,
        phone,
        email: email || undefined,
        weddingDate: weddingDate || undefined,
        serviceType,
        language,
        preferredTheme: preferredTheme || undefined,
        budgetRange: budgetRange || undefined,
        message,
        status: 'new',
        createdAt: now,
        updatedAt: now,
      };
      await createEnquiry(record);
      res.status(201).json({ enquiry: record });
    } catch {
      res.status(500).json({ error: 'Unable to submit enquiry right now. Please try again.' });
    }
  });

  // ---------- PUBLIC RATINGS & REVIEWS API ----------
  function computeRatingSummary(records: RatingRecord[]): RatingSummary {
    const distribution: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    if (records.length === 0) {
      return { average: 0, total: 0, distribution };
    }
    let sum = 0;
    for (const r of records) {
      const clamped = Math.max(1, Math.min(5, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
      distribution[clamped] += 1;
      sum += clamped;
    }
    return {
      average: Number((sum / records.length).toFixed(1)),
      total: records.length,
      distribution,
    };
  }

  app.get('/api/ratings', async (_req, res) => {
    try {
      const ratings = await listRatings();
      res.json({ ratings, summary: computeRatingSummary(ratings) });
    } catch {
      res.status(500).json({ error: 'Unable to load ratings' });
    }
  });

  app.post('/api/ratings', ratingLimiter, async (req, res) => {
    try {
      const body = req.body || {};
      const name = typeof body.name === 'string' ? sanitizeText(body.name).slice(0, 80) : '';
      const city = typeof body.city === 'string' ? sanitizeText(body.city).slice(0, 80) : '';
      const eventType = typeof body.eventType === 'string' ? sanitizeText(body.eventType).slice(0, 60) : '';
      const templateName = typeof body.templateName === 'string' ? sanitizeText(body.templateName).slice(0, 80) : '';
      const comment = typeof body.comment === 'string' ? sanitizeText(body.comment).slice(0, 800) : '';
      const numericRating = Number(body.rating);

      if (name.length < 2) {
        res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
        return;
      }
      if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
        res.status(400).json({ error: 'Please choose a star rating from 1 to 5.' });
        return;
      }
      if (comment.length < 5) {
        res.status(400).json({ error: 'Please write a short review (at least 5 characters).' });
        return;
      }

      const record: RatingRecord = {
        id: `rat-${crypto.randomUUID()}`,
        name,
        city: city || undefined,
        eventType: eventType || undefined,
        templateName: templateName || undefined,
        rating: numericRating,
        comment,
        createdAt: new Date().toISOString(),
      };
      await createRating(record);
      const all = await listRatings();
      res.status(201).json({ rating: record, summary: computeRatingSummary(all) });
    } catch {
      res.status(500).json({ error: 'Unable to submit your rating right now.' });
    }
  });

  // ---------- PUBLIC FEEDBACK API ----------
  const ALLOWED_FEEDBACK_CATEGORIES: FeedbackCategory[] = [
    'New Feature Idea',
    'Template Design',
    'Colour & Motion',
    'Bug Report',
    'General Feedback',
  ];
  const ALLOWED_FEEDBACK_STATUSES: FeedbackStatus[] = ['new', 'reviewed', 'resolved'];

  app.post('/api/feedback', feedbackLimiter, async (req, res) => {
    try {
      const body = req.body || {};
      const name = typeof body.name === 'string' ? sanitizeText(body.name).slice(0, 100) : '';
      const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
      const pageOrTemplate =
        typeof body.pageOrTemplate === 'string' ? sanitizeText(body.pageOrTemplate).slice(0, 100) : '';
      const message = typeof body.message === 'string' ? sanitizeText(body.message).slice(0, 1500) : '';
      const category: FeedbackCategory = ALLOWED_FEEDBACK_CATEGORIES.includes(body.category)
        ? body.category
        : 'General Feedback';

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (message.length < 5) {
        res.status(400).json({ error: 'Please share at least a short note (5+ characters).' });
        return;
      }

      const now = new Date().toISOString();
      const shortCode = crypto.randomBytes(2).toString('hex').toUpperCase();
      const record: FeedbackRecord = {
        id: `fbk-${crypto.randomUUID()}`,
        referenceCode: `FBK-${new Date().getFullYear()}-${shortCode}`,
        name: name || undefined,
        email: email || undefined,
        category,
        pageOrTemplate: pageOrTemplate || undefined,
        message,
        status: 'new',
        createdAt: now,
        updatedAt: now,
      };
      await createFeedback(record);
      res.status(201).json({ feedback: record });
    } catch {
      res.status(500).json({ error: 'Unable to send feedback right now.' });
    }
  });

  // ---------- ADMIN API (Strictly Server-Verified Role) ----------
  app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
    try {
      const [users, invitations, orders, rsvps, templates, enquiries, ratings, feedback] =
        await Promise.all([
          listUsers(),
          listInvitations(),
          listOrders(),
          listRsvps(),
          listTemplates(true),
          listEnquiries(),
          listRatings(),
          listFeedback(),
        ]);

      const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
      const totalRevenue = paidOrders.reduce((s, o) => s + o.amount, 0);
      const published = invitations.filter((i) => i.status === 'published');
      const drafts = invitations.filter((i) => i.status === 'draft');

      const templatePopularity = templates.map((t) => {
        const count = invitations.filter((i) => i.templateSlug === t.slug).length;
        const rev = paidOrders
          .filter((o) => o.templateSlug === t.slug)
          .reduce((s, o) => s + o.amount, 0);
        return { slug: t.slug, name: t.name, invitations: count, revenue: rev };
      }).sort((a, b) => b.invitations - a.invitations);

      const days: AdminOverviewStats['dailyActivity'] = [];
      for (let d = 6; d >= 0; d -= 1) {
        const day = new Date();
        day.setDate(day.getDate() - d);
        const key = day.toISOString().slice(0, 10);
        days.push({
          date: key,
          registrations: users.filter((u) => u.createdAt.startsWith(key)).length,
          invitations: invitations.filter((i) => i.createdAt.startsWith(key)).length,
          orders: orders.filter((o) => o.createdAt.startsWith(key)).length,
        });
      }

      const stats: AdminOverviewStats = {
        totalUsers: users.length,
        totalInvitations: invitations.length,
        publishedInvitations: published.length,
        draftInvitations: drafts.length,
        totalOrders: orders.length,
        paidOrders: paidOrders.length,
        totalRevenue,
        totalRsvps: rsvps.length,
        totalEnquiries: enquiries.length,
        totalRatings: ratings.length,
        totalFeedback: feedback.length,
        conversionRate:
          invitations.length > 0 ? Math.round((paidOrders.length / invitations.length) * 100) : 0,
        templatePopularity,
        dailyActivity: days,
      };
      res.json({
        stats,
        users: users.map(toPublicUser),
        invitations,
        orders,
        rsvps,
        enquiries,
        ratings,
        feedback,
        templates,
        siteContent: await getSiteContent(),
        databaseEngine: getDatabaseEngine(),
      });
    } catch {
      res.status(500).json({ error: 'Failed to load admin dashboard' });
    }
  });

  app.patch('/api/admin/feedback/:id', requireAdmin, async (req, res) => {
    try {
      const status = req.body?.status;
      if (!ALLOWED_FEEDBACK_STATUSES.includes(status)) {
        res.status(400).json({ error: 'Invalid feedback status' });
        return;
      }
      const updated = await updateFeedback(req.params.id, {
        status,
        updatedAt: new Date().toISOString(),
      });
      if (!updated) {
        res.status(404).json({ error: 'Feedback not found' });
        return;
      }
      res.json({ feedback: updated });
    } catch {
      res.status(500).json({ error: 'Failed to update feedback' });
    }
  });

  app.delete('/api/admin/feedback/:id', requireAdmin, async (req, res) => {
    try {
      const deleted = await deleteFeedbackById(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Feedback not found' });
        return;
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete feedback' });
    }
  });

  app.delete('/api/admin/ratings/:id', requireAdmin, async (req, res) => {
    try {
      const deleted = await deleteRatingById(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Rating not found' });
        return;
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete rating' });
    }
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
    try {
      const status = req.body?.status;
      if (!ALLOWED_ENQUIRY_STATUSES.includes(status)) {
        res.status(400).json({ error: 'Invalid enquiry status' });
        return;
      }
      const updated = await updateEnquiry(req.params.id, {
        status,
        updatedAt: new Date().toISOString(),
      });
      if (!updated) {
        res.status(404).json({ error: 'Enquiry not found' });
        return;
      }
      res.json({ enquiry: updated });
    } catch {
      res.status(500).json({ error: 'Failed to update enquiry' });
    }
  });

  app.delete('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
    try {
      const deleted = await deleteEnquiryById(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Enquiry not found' });
        return;
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete enquiry' });
    }
  });

  app.post('/api/admin/templates', requireAdmin, async (req, res) => {
    try {
      const body = req.body as Partial<TemplateConfig>;
      if (!body.name || !body.slug) {
        res.status(400).json({ error: 'Template name and slug are required' });
        return;
      }
      const existing = await findTemplateBySlug(body.slug);
      const tpl: TemplateConfig = {
        id: existing?.id || body.id || `tpl-${crypto.randomUUID().slice(0, 8)}`,
        slug: body.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
        number: body.number || existing?.number || String((await listTemplates(true)).length + 1).padStart(2, '0'),
        name: sanitizeText(body.name),
        tamilName: sanitizeText(body.tamilName ?? existing?.tamilName ?? body.name),
        category: body.category || existing?.category || 'Traditional Tamil',
        themeTags: Array.isArray(body.themeTags)
          ? body.themeTags.map(String).slice(0, 8)
          : existing?.themeTags || [],
        description: sanitizeText(body.description ?? existing?.description ?? ''),
        price: Math.max(0, Math.min(500000, Math.round(Number(body.price ?? existing?.price ?? 999)))),
        currency: 'INR',
        tier: body.tier || existing?.tier || 'premium',
        artworkUrl: existing?.artworkUrl || body.artworkUrl,
        previewImageUrl: body.previewImageUrl ?? existing?.previewImageUrl ?? '',
        palette: body.palette || existing?.palette || {
          background: '#F8F4EC',
          surface: '#FFFFFF',
          primary: '#702C38',
          accent: '#D8B878',
          text: '#171717',
          muted: '#6B655B',
        },
        headingFont: body.headingFont || existing?.headingFont || 'cormorant',
        bodyFont: body.bodyFont || existing?.bodyFont || 'sans',
        openingStyle: body.openingStyle || existing?.openingStyle || 'envelope',
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing?.isFeatured ?? false,
        isActive: body.isActive !== undefined ? body.isActive !== false : existing?.isActive ?? true,
        demoSlug: body.demoSlug || existing?.demoSlug || `demo-${body.slug}`,
        createdAt: existing?.createdAt || new Date().toISOString(),
      };
      await upsertTemplate(tpl);
      res.json({ template: tpl });
    } catch {
      res.status(500).json({ error: 'Failed to save template' });
    }
  });

  app.delete('/api/admin/templates/:id', requireAdmin, async (req, res) => {
    try {
      await deleteTemplateById(String(req.params.id));
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete template' });
    }
  });

  app.patch('/api/admin/users/:id', requireAdmin, async (req, res) => {
    try {
      const status = req.body?.status === 'suspended' ? 'suspended' : 'active';
      const updated = await updateUser(String(req.params.id), { status });
      res.json({ user: updated ? toPublicUser(updated) : null });
    } catch {
      res.status(500).json({ error: 'Failed to update customer status' });
    }
  });

  app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
    try {
      const allowed = ['created', 'paid', 'failed', 'refunded'];
      const paymentStatus = allowed.includes(req.body?.paymentStatus) ? req.body.paymentStatus : undefined;
      if (!paymentStatus) {
        res.status(400).json({ error: 'Invalid order status' });
        return;
      }
      const updated = await updateOrder(String(req.params.id), { paymentStatus });
      res.json({ order: updated });
    } catch {
      res.status(500).json({ error: 'Failed to update order status' });
    }
  });

  app.patch('/api/admin/site-content', requireAdmin, async (req, res) => {
    try {
      const current = await getSiteContent();
      const next = {
        heroTitle: typeof req.body?.heroTitle === 'string' ? sanitizeText(req.body.heroTitle) : current.heroTitle,
        heroSubtitle: typeof req.body?.heroSubtitle === 'string' ? sanitizeText(req.body.heroSubtitle) : current.heroSubtitle,
        heroAnnouncement: typeof req.body?.heroAnnouncement === 'string' ? sanitizeText(req.body.heroAnnouncement) : current.heroAnnouncement,
        testimonials: Array.isArray(req.body?.testimonials) ? req.body.testimonials : current.testimonials,
        faqs: Array.isArray(req.body?.faqs) ? req.body.faqs : current.faqs,
      };
      const saved = await saveSiteContent(next);
      res.json({ siteContent: saved });
    } catch {
      res.status(500).json({ error: 'Failed to save website content' });
    }
  });

  // Unknown API route returns JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // Serve Vite in dev or built dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Omtecho Wedding Cards server running on http://localhost:${PORT}`);
  });
}

bootstrapServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
