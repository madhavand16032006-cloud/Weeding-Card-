import crypto from 'node:crypto';
import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import {
  PACKAGE_PLANS,
  TEMPLATES_SEED,
  isFreeTemplateSlug,
} from '../../src/config/templates.ts';
import type { PackageTierId } from '../../src/types/index.ts';

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

const DEFAULT_ALLOWED_ORIGINS = [
  'https://weeding-card-three.vercel.app',
  'https://ais-dev-xwadiunnrg3uojw2y5lfkd-614920855674.asia-southeast1.run.app',
  'https://ais-pre-xwadiunnrg3uojw2y5lfkd-614920855674.asia-southeast1.run.app',
];

let cachedProjectId: string | null = null;
let cachedCerts: Record<string, string> = {};
let certsExpireAt = 0;

export interface VerifiedCaller {
  uid: string;
  email: string;
  emailVerified: boolean;
  name: string;
}

export interface NodeApiRequest extends IncomingMessage {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
}

export interface NodeApiResponse extends ServerResponse {
  status?: (code: number) => NodeApiResponse;
  json?: (payload: unknown) => void;
}

export interface RazorpayEnvConfig {
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  enabled: boolean;
}

export function getRazorpayConfig(): RazorpayEnvConfig {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || '';
  return {
    keyId,
    keySecret,
    webhookSecret,
    enabled: Boolean(keyId && keySecret),
  };
}

export function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>(DEFAULT_ALLOWED_ORIGINS);
  const envAllowed = process.env.ALLOWED_ORIGINS || '';
  for (const item of envAllowed.split(',')) {
    const clean = item.trim().replace(/\/+$/, '');
    if (clean) origins.add(clean);
  }
  const appUrl = process.env.APP_URL?.trim().replace(/\/+$/, '');
  if (appUrl && /^https?:\/\//i.test(appUrl)) origins.add(appUrl);
  const publicSiteUrl = process.env.VITE_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '');
  if (publicSiteUrl && /^https?:\/\//i.test(publicSiteUrl)) origins.add(publicSiteUrl);
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    const normalized = vercelUrl.startsWith('http') ? vercelUrl : `https://${vercelUrl}`;
    origins.add(normalized.replace(/\/+$/, ''));
  }
  return origins;
}

export function isOriginAllowed(origin: string | undefined, req: IncomingMessage): boolean {
  if (!origin) return true;
  const cleanOrigin = origin.replace(/\/+$/, '');
  if (getAllowedOrigins().has(cleanOrigin)) return true;

  try {
    const parsed = new URL(cleanOrigin);
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      ?.trim();
    if (host && parsed.host === host) return true;
    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') return true;
  } catch {
    return false;
  }
  return false;
}

export function applyPaymentCors(req: IncomingMessage, res: ServerResponse): boolean {
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : undefined;
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Vary', 'Origin');

  if (origin && isOriginAllowed(origin, req)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Authorization, Content-Type, X-Requested-With, X-Razorpay-Signature'
    );
  }

  if (req.method === 'OPTIONS') {
    if (origin && !isOriginAllowed(origin, req)) {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Origin not allowed.' }));
      return true;
    }
    res.statusCode = 204;
    res.end();
    return true;
  }
  return false;
}

export function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export async function readRawBody(req: NodeApiRequest): Promise<Buffer> {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return Buffer.from(req.body, 'utf8');
  if (req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0) {
    return Buffer.from(JSON.stringify(req.body), 'utf8');
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

export async function readJsonBody(req: NodeApiRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  const raw = await readRawBody(req);
  if (!raw.length) return {};
  try {
    const parsed = JSON.parse(raw.toString('utf8'));
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function verifyHmacSignature(
  payload: string | Buffer,
  signature: string,
  secret: string
): boolean {
  if (!signature || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const sigBuf = Buffer.from(signature.trim(), 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export function resolveServerCheckoutAmount(
  templateSlug: string,
  packageTier: PackageTierId
): { amount: number; effectiveTier: PackageTierId; templateName: string } | null {
  const tpl = TEMPLATES_SEED.find((t) => t.slug === templateSlug);
  if (!tpl) return null;
  if (isFreeTemplateSlug(tpl.slug) || tpl.price <= 0) return null;
  const plan = PACKAGE_PLANS.find((p) => p.id === packageTier);
  if (plan && plan.price > tpl.price) {
    return { amount: Math.round(plan.price), effectiveTier: plan.id, templateName: tpl.name };
  }
  return { amount: Math.round(tpl.price), effectiveTier: tpl.tier, templateName: tpl.name };
}

function getFirebaseProjectId(): string {
  if (cachedProjectId !== null) return cachedProjectId;
  const fromEnv = process.env.FIREBASE_PROJECT_ID?.trim();
  if (fromEnv) {
    cachedProjectId = fromEnv;
    return fromEnv;
  }
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf8')) as { projectId?: unknown };
    const id = typeof raw.projectId === 'string' ? raw.projectId.trim() : '';
    if (id && id !== 'remixed-project-id') {
      cachedProjectId = id;
      return id;
    }
  } catch {
    // Config missing or unreadable
  }
  cachedProjectId = '';
  return '';
}

function decodeBase64Url(segment: string): Buffer {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  const rem = padded.length % 4;
  const normalized = rem === 0 ? padded : padded + '='.repeat(4 - rem);
  return Buffer.from(normalized, 'base64');
}

async function fetchGooglePublicCerts(forceRefresh = false): Promise<Record<string, string>> {
  const now = Date.now();
  if (!forceRefresh && certsExpireAt > now && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }
  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) {
    throw new Error('Unable to fetch Firebase public signing certificates.');
  }
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const ttlSec = maxAgeMatch ? Math.min(Math.max(Number(maxAgeMatch[1]), 60), 21600) : 3600;
  cachedCerts = (await res.json()) as Record<string, string>;
  certsExpireAt = now + ttlSec * 1000;
  return cachedCerts;
}

export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedCaller | null> {
  const projectId = getFirebaseProjectId();
  if (!projectId || !idToken || typeof idToken !== 'string') return null;

  const parts = idToken.split('.');
  if (parts.length !== 3) return null;
  const [headerSeg, payloadSeg, sigSeg] = parts;
  if (!headerSeg || !payloadSeg || !sigSeg) return null;

  let header: { alg?: unknown; kid?: unknown };
  let payload: {
    iss?: unknown;
    aud?: unknown;
    sub?: unknown;
    exp?: unknown;
    iat?: unknown;
    email?: unknown;
    email_verified?: unknown;
    name?: unknown;
  };
  try {
    header = JSON.parse(decodeBase64Url(headerSeg).toString('utf8'));
    payload = JSON.parse(decodeBase64Url(payloadSeg).toString('utf8'));
  } catch {
    return null;
  }

  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
    return null;
  }

  let certs = await fetchGooglePublicCerts(false);
  let cert = certs[header.kid];
  if (!cert) {
    certs = await fetchGooglePublicCerts(true);
    cert = certs[header.kid];
  }
  if (!cert) return null;

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerSeg}.${payloadSeg}`);
  verifier.end();
  let signatureValid = false;
  try {
    signatureValid = verifier.verify(cert, decodeBase64Url(sigSeg));
  } catch {
    return null;
  }
  if (!signatureValid) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIss = `https://securetoken.google.com/${projectId}`;
  if (
    payload.iss !== expectedIss ||
    payload.aud !== projectId ||
    typeof payload.sub !== 'string' ||
    !payload.sub.trim() ||
    payload.sub.length > 128 ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec ||
    typeof payload.iat !== 'number' ||
    payload.iat > nowSec + 60
  ) {
    return null;
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === 'string' ? payload.email : '',
    emailVerified: payload.email_verified === true,
    name: typeof payload.name === 'string' ? payload.name : '',
  };
}

export async function authenticateFirebaseRequest(
  req: IncomingMessage
): Promise<VerifiedCaller | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (token.split('.').length !== 3) return null;
  try {
    return await verifyFirebaseIdToken(token);
  } catch {
    return null;
  }
}

function clampString(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

export async function createRazorpayGatewayOrder(params: {
  keyId: string;
  keySecret: string;
  amountInRupees: number;
  invitationId: string;
  userId: string;
  templateSlug: string;
  templateName: string;
  packageTier: PackageTierId;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
}): Promise<{ id: string; receipt: string; amount: number; currency: 'INR' }> {
  const receipt = `omt_${params.invitationId.replace(/[^a-zA-Z0-9]/g, '').slice(-10)}_${Date.now().toString(36)}`.slice(0, 40);
  const auth = Buffer.from(`${params.keyId}:${params.keySecret}`).toString('base64');

  const rpRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Math.round(params.amountInRupees * 100),
      currency: 'INR',
      receipt,
      notes: {
        invitationId: clampString(params.invitationId, 80),
        userId: clampString(params.userId, 128),
        templateSlug: clampString(params.templateSlug, 80),
        templateName: clampString(params.templateName, 100),
        packageTier: params.packageTier,
        customerName: clampString(params.customerName || '', 100),
        customerEmail: clampString(params.customerEmail || '', 120),
        customerPhone: clampString(params.customerPhone || '', 24),
      },
    }),
  });

  if (!rpRes.ok) {
    throw new Error(
      `Razorpay order creation failed (${rpRes.status}). Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.`
    );
  }
  const rpOrder = (await rpRes.json()) as { id?: string; currency?: string };
  if (!rpOrder.id) {
    throw new Error('Razorpay returned an invalid order response.');
  }
  return {
    id: rpOrder.id,
    receipt,
    amount: Math.round(params.amountInRupees),
    currency: 'INR',
  };
}

export async function verifyRazorpayPaymentWithGateway(params: {
  keyId: string;
  keySecret: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  expectedUserId?: string;
  expectedInvitationId?: string;
}): Promise<{
  verified: boolean;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  invitationId: string;
  amount: number;
  currency: 'INR';
  method: string;
  paymentStatus: 'captured' | 'authorized';
  error?: string;
  statusCode?: number;
}> {
  const validSignature = verifyHmacSignature(
    `${params.razorpayOrderId}|${params.razorpayPaymentId}`,
    params.razorpaySignature,
    params.keySecret
  );
  if (!validSignature) {
    return {
      verified: false,
      gatewayOrderId: params.razorpayOrderId,
      gatewayPaymentId: params.razorpayPaymentId,
      invitationId: '',
      amount: 0,
      currency: 'INR',
      method: '',
      paymentStatus: 'captured',
      error: 'Payment signature verification failed.',
      statusCode: 400,
    };
  }

  // Cross-check payment & order directly with Razorpay REST API to prevent replay/amount tampering
  const auth = Buffer.from(`${params.keyId}:${params.keySecret}`).toString('base64');
  const [orderRes, paymentRes] = await Promise.all([
    fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(params.razorpayOrderId)}`, {
      headers: { Authorization: `Basic ${auth}` },
    }),
    fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(params.razorpayPaymentId)}`, {
      headers: { Authorization: `Basic ${auth}` },
    }),
  ]);

  if (!orderRes.ok || !paymentRes.ok) {
    return {
      verified: false,
      gatewayOrderId: params.razorpayOrderId,
      gatewayPaymentId: params.razorpayPaymentId,
      invitationId: '',
      amount: 0,
      currency: 'INR',
      method: '',
      paymentStatus: 'captured',
      error: 'Unable to confirm transaction details with Razorpay.',
      statusCode: 502,
    };
  }

  const rpOrder = (await orderRes.json()) as {
    id?: string;
    amount?: number;
    currency?: string;
    notes?: Record<string, unknown>;
  };
  const rpPayment = (await paymentRes.json()) as {
    id?: string;
    order_id?: string;
    amount?: number;
    currency?: string;
    status?: string;
    method?: string;
  };

  if (
    rpPayment.order_id !== params.razorpayOrderId ||
    rpOrder.id !== params.razorpayOrderId ||
    rpPayment.currency !== 'INR' ||
    rpOrder.currency !== 'INR' ||
    typeof rpPayment.amount !== 'number' ||
    typeof rpOrder.amount !== 'number' ||
    rpPayment.amount !== rpOrder.amount
  ) {
    return {
      verified: false,
      gatewayOrderId: params.razorpayOrderId,
      gatewayPaymentId: params.razorpayPaymentId,
      invitationId: '',
      amount: 0,
      currency: 'INR',
      method: '',
      paymentStatus: 'captured',
      error: 'Payment order mismatch detected during verification.',
      statusCode: 400,
    };
  }

  const orderUserId = typeof rpOrder.notes?.userId === 'string' ? rpOrder.notes.userId : '';
  const orderInvitationId =
    typeof rpOrder.notes?.invitationId === 'string' ? rpOrder.notes.invitationId : '';

  if (params.expectedUserId && orderUserId !== params.expectedUserId) {
    return {
      verified: false,
      gatewayOrderId: params.razorpayOrderId,
      gatewayPaymentId: params.razorpayPaymentId,
      invitationId: orderInvitationId,
      amount: 0,
      currency: 'INR',
      method: '',
      paymentStatus: 'captured',
      error: 'This payment order does not belong to the signed-in account.',
      statusCode: 403,
    };
  }

  if (
    params.expectedInvitationId &&
    orderInvitationId &&
    orderInvitationId !== params.expectedInvitationId
  ) {
    return {
      verified: false,
      gatewayOrderId: params.razorpayOrderId,
      gatewayPaymentId: params.razorpayPaymentId,
      invitationId: orderInvitationId,
      amount: 0,
      currency: 'INR',
      method: '',
      paymentStatus: 'captured',
      error: 'This payment order was created for a different invitation.',
      statusCode: 403,
    };
  }

  if (rpPayment.status !== 'captured' && rpPayment.status !== 'authorized') {
    return {
      verified: false,
      gatewayOrderId: params.razorpayOrderId,
      gatewayPaymentId: params.razorpayPaymentId,
      invitationId: orderInvitationId,
      amount: Math.round(rpPayment.amount / 100),
      currency: 'INR',
      method: String(rpPayment.method || ''),
      paymentStatus: 'captured',
      error: `Payment is not completed yet (status: ${rpPayment.status || 'unknown'}).`,
      statusCode: 400,
    };
  }

  return {
    verified: true,
    gatewayOrderId: params.razorpayOrderId,
    gatewayPaymentId: params.razorpayPaymentId,
    invitationId: orderInvitationId,
    amount: Math.round(rpPayment.amount / 100),
    currency: 'INR',
    method: clampString(rpPayment.method || '', 40),
    paymentStatus: rpPayment.status,
  };
}

export interface PaymentUnlockClaims {
  uid: string;
  invitationId: string;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  amount: number;
  method: string;
  verifiedAt: number;
}

export function signPaymentUnlockToken(
  claims: Omit<PaymentUnlockClaims, 'verifiedAt'>,
  secret: string
): string {
  const payload: PaymentUnlockClaims = {
    ...claims,
    verifiedAt: Date.now(),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyPaymentUnlockToken(
  token: string,
  secret: string
): PaymentUnlockClaims | null {
  if (!token || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as PaymentUnlockClaims;
    if (
      !parsed ||
      typeof parsed.uid !== 'string' ||
      typeof parsed.invitationId !== 'string' ||
      typeof parsed.gatewayOrderId !== 'string' ||
      typeof parsed.gatewayPaymentId !== 'string' ||
      typeof parsed.amount !== 'number'
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
