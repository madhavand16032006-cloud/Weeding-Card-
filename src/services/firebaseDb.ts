import type { User as FirebaseUser } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  INITIAL_SITE_CONTENT,
  PACKAGE_PLANS,
  TEMPLATES_SEED,
  buildDemoContent,
  isFreeTemplateSlug,
} from '../config/templates.ts';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '../lib/firebase.ts';
import type {
  AdminOverviewStats,
  CustomEnquiryRecord,
  CustomEnquiryService,
  CustomEnquiryStatus,
  FeedbackCategory,
  FeedbackRecord,
  FeedbackStatus,
  InvitationContent,
  InvitationLanguage,
  InvitationRecord,
  InvitationThemeConfig,
  OrderRecord,
  PackageTierId,
  PublicInvitationPayload,
  RatingRecord,
  RatingSummary,
  RsvpRecord,
  SiteContentConfig,
  TemplateConfig,
  UserProfile,
} from '../types/index.ts';
import { isValidInviteSlug, normalizeInviteSlug } from '../utils/shareUrl.ts';

// ---------- Blueprint Sanitization Helpers ----------
function makeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  return `${prefix}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

function makeReferenceCode(prefix: string): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `${prefix}-${stamp}-${rand}`.replace(/[^A-Z0-9-]/g, '');
}

function sanitizeSlug(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72);
  return base.length >= 2 ? base : `invite-${Math.random().toString(36).slice(2, 7)}`;
}

function clampString(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function buildRatingSummary(ratings: RatingRecord[]): RatingSummary {
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  if (ratings.length === 0) {
    return { average: 0, total: 0, distribution };
  }
  let sum = 0;
  for (const r of ratings) {
    const score = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    distribution[score] += 1;
    sum += score;
  }
  return {
    average: Number((sum / ratings.length).toFixed(1)),
    total: ratings.length,
    distribution,
  };
}

function isFirestoreSentinel(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  if (value instanceof Timestamp) return true;
  if ('_methodName' in value && typeof (value as { _methodName?: unknown })._methodName === 'string') {
    return true;
  }
  if ('toDate' in value && typeof (value as { toDate?: unknown }).toDate === 'function') {
    return true;
  }
  return false;
}

function stripUndefinedDeep(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.filter((item) => item !== undefined).map(stripUndefinedDeep);
  }
  if (value && typeof value === 'object') {
    if (isFirestoreSentinel(value)) return value;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) out[k] = stripUndefinedDeep(v);
    }
    return out;
  }
  return value;
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  return stripUndefinedDeep(obj) as Record<string, unknown>;
}

function toJsonSafeObject<T>(value: T): T {
  return JSON.parse(JSON.stringify(stripUndefinedDeep(value))) as T;
}

// ---------- USERS & ADMINS ----------
export async function checkIsFirebaseAdmin(fbUser: FirebaseUser): Promise<boolean> {
  if (fbUser.emailVerified && fbUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) {
    return true;
  }
  if (!fbUser.emailVerified) return false;
  try {
    const snap = await getDoc(doc(db, 'admins', fbUser.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function syncFirebaseUserProfile(fbUser: FirebaseUser): Promise<UserProfile> {
  const userPath = `users/${fbUser.uid}`;
  const privatePath = `users/${fbUser.uid}/private/info`;
  const adminPath = `admins/${fbUser.uid}`;
  const isBootstrapped =
    Boolean(fbUser.emailVerified) &&
    fbUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;
  const fullName =
    clampString(fbUser.displayName || fbUser.email?.split('@')[0] || 'Omtecho Couple', 120) ||
    'Omtecho Couple';

  // Ensure the auth JWT (including email_verified claim) is attached before Firestore writes.
  await fbUser.getIdToken().catch(() => undefined);

  let data: Record<string, unknown> | undefined;
  const userRef = doc(db, 'users', fbUser.uid);

  try {
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      await setDoc(userRef, {
        id: fbUser.uid,
        fullName,
        role: 'customer',
        status: 'active',
        emailVerified: Boolean(fbUser.emailVerified),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      data = {
        id: fbUser.uid,
        fullName,
        role: 'customer',
        status: 'active',
        emailVerified: Boolean(fbUser.emailVerified),
      };
    } else {
      const existingData = snap.data();
      data = existingData;
      const allowedKeys = new Set(['id', 'fullName', 'role', 'status', 'emailVerified', 'createdAt', 'updatedAt']);
      const existingKeys = Object.keys(existingData);
      const hasLegacyOrMissing =
        existingData.id !== fbUser.uid ||
        !(existingData.createdAt instanceof Timestamp) ||
        !(existingData.updatedAt instanceof Timestamp) ||
        typeof existingData.emailVerified !== 'boolean' ||
        !['customer', 'admin'].includes(String(existingData.role)) ||
        !['active', 'suspended'].includes(String(existingData.status)) ||
        existingKeys.some((k) => !allowedKeys.has(k));

      if (hasLegacyOrMissing) {
        const cleanRole = isBootstrapped ? 'customer' : existingData.role === 'admin' ? 'admin' : 'customer';
        await setDoc(userRef, {
          id: fbUser.uid,
          fullName: clampString(existingData.fullName || fullName, 120) || fullName,
          role: cleanRole,
          status: existingData.status === 'suspended' ? 'suspended' : 'active',
          emailVerified: Boolean(fbUser.emailVerified),
          createdAt: existingData.createdAt instanceof Timestamp ? existingData.createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        data = {
          ...existingData,
          id: fbUser.uid,
          fullName: clampString(existingData.fullName || fullName, 120) || fullName,
          role: cleanRole,
          status: existingData.status === 'suspended' ? 'suspended' : 'active',
          emailVerified: Boolean(fbUser.emailVerified),
        };
      } else if (existingData.emailVerified !== Boolean(fbUser.emailVerified)) {
        await updateDoc(userRef, {
          fullName: clampString(existingData.fullName || fullName, 120) || fullName,
          emailVerified: Boolean(fbUser.emailVerified),
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  // Store email in isolated PII subcollection (separate error boundary for accurate diagnostics)
  if (fbUser.email && fbUser.emailVerified) {
    try {
      const privRef = doc(db, 'users', fbUser.uid, 'private', 'info');
      const privSnap = await getDoc(privRef);
      if (!privSnap.exists()) {
        await setDoc(privRef, {
          userId: fbUser.uid,
          email: clampString(fbUser.email, 180),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, privatePath);
    }
  }

  // Ensure trusted admin grant exists for verified bootstrapped admin
  if (isBootstrapped) {
    try {
      const adminRef = doc(db, 'admins', fbUser.uid);
      const adminSnap = await getDoc(adminRef);
      if (!adminSnap.exists()) {
        await setDoc(adminRef, {
          uid: fbUser.uid,
          grantedBy: BOOTSTRAPPED_ADMIN_EMAIL,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      console.warn(`Unable to sync optional admin grant at ${adminPath}:`, error);
    }
  }

  const isAdminUser = isBootstrapped || (await checkIsFirebaseAdmin(fbUser));

  return {
    id: fbUser.uid,
    fullName: (data?.fullName as string) || fullName,
    email: fbUser.email || '',
    role: isAdminUser || data?.role === 'admin' ? 'admin' : 'customer',
    status: (data?.status as 'active' | 'suspended') || 'active',
    emailVerified: Boolean(fbUser.emailVerified),
    createdAt: toIsoString(data?.createdAt),
  };
}

export async function updateFirebaseUserName(uid: string, fullName: string): Promise<UserProfile> {
  const path = `users/${uid}`;
  const cleanName = clampString(fullName, 120);
  if (!cleanName) throw new Error('Full name is required.');
  try {
    await updateDoc(doc(db, 'users', uid), {
      fullName: cleanName,
      updatedAt: serverTimestamp(),
    });
    const fbUser = auth.currentUser;
    const isAdminUser = fbUser ? await checkIsFirebaseAdmin(fbUser) : false;
    const snap = await getDoc(doc(db, 'users', uid));
    const data = snap.data();
    return {
      id: uid,
      fullName: cleanName,
      email: fbUser?.email || '',
      role: isAdminUser || data?.role === 'admin' ? 'admin' : 'customer',
      status: (data?.status as 'active' | 'suspended') || 'active',
      emailVerified: Boolean(data?.emailVerified),
      createdAt: toIsoString(data?.createdAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------- RATINGS & REVIEWS (PUBLIC, PII-FREE) ----------
export async function getFirebaseRatings(): Promise<{ ratings: RatingRecord[]; summary: RatingSummary }> {
  const path = 'ratings';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    const ratings: RatingRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        city: data.city ? String(data.city) : undefined,
        eventType: data.eventType ? String(data.eventType) : undefined,
        templateName: data.templateName ? String(data.templateName) : undefined,
        rating: Number(data.rating || 5),
        comment: String(data.comment || ''),
        createdAt: toIsoString(data.createdAt),
      };
    });
    return { ratings, summary: buildRatingSummary(ratings) };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitFirebaseRating(payload: {
  name: string;
  city?: string;
  eventType?: string;
  templateName?: string;
  rating: number;
  comment: string;
}): Promise<{ rating: RatingRecord; summary: RatingSummary }> {
  const id = makeId('rat');
  const path = `ratings/${id}`;
  const cleanName = clampString(payload.name, 80);
  const cleanComment = clampString(payload.comment, 1200);
  const cleanRating = Math.min(5, Math.max(1, Math.round(Number(payload.rating) || 5)));

  if (cleanName.length < 2) throw new Error('Please enter your name.');
  if (cleanComment.length < 5) throw new Error('Please share a short review.');

  const docData = stripUndefined({
    id,
    name: cleanName,
    city: clampString(payload.city, 60) || undefined,
    eventType: clampString(payload.eventType, 60) || undefined,
    templateName: clampString(payload.templateName, 100) || undefined,
    rating: cleanRating,
    comment: cleanComment,
    createdAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'ratings', id), docData);
    const created: RatingRecord = {
      id,
      name: cleanName,
      city: docData.city as string | undefined,
      eventType: docData.eventType as string | undefined,
      templateName: docData.templateName as string | undefined,
      rating: cleanRating,
      comment: cleanComment,
      createdAt: new Date().toISOString(),
    };
    const all = await getFirebaseRatings();
    return { rating: created, summary: all.summary };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFirebaseRating(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'ratings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `ratings/${id}`);
  }
}

// ---------- CUSTOM BESPOKE ENQUIRIES (PUBLIC CREATE, ADMIN READ) ----------
export async function submitFirebaseEnquiry(payload: {
  name: string;
  phone: string;
  email?: string;
  weddingDate?: string;
  serviceType: CustomEnquiryService;
  language: InvitationLanguage;
  preferredTheme?: string;
  budgetRange?: string;
  message: string;
}): Promise<CustomEnquiryRecord> {
  const id = makeId('enq');
  const referenceCode = makeReferenceCode('OMT');
  const path = `enquiries/${id}`;
  const cleanName = clampString(payload.name, 100);
  const cleanPhone = clampString(payload.phone, 30);
  const cleanMessage = clampString(payload.message, 2000);

  if (cleanName.length < 2) throw new Error('Please enter your name.');
  if (cleanPhone.length < 7) throw new Error('Please enter a valid phone or WhatsApp number.');
  if (cleanMessage.length < 5) throw new Error('Please tell us a little about your wedding card or website.');

  const docData = stripUndefined({
    id,
    referenceCode,
    name: cleanName,
    phone: cleanPhone,
    email: clampString(payload.email, 180) || undefined,
    weddingDate: clampString(payload.weddingDate, 40) || undefined,
    serviceType: payload.serviceType,
    language: payload.language,
    preferredTheme: clampString(payload.preferredTheme, 100) || undefined,
    budgetRange: clampString(payload.budgetRange, 60) || undefined,
    message: cleanMessage,
    status: 'new' as CustomEnquiryStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'enquiries', id), docData);
    const now = new Date().toISOString();
    return {
      id,
      referenceCode,
      name: cleanName,
      phone: cleanPhone,
      email: docData.email as string | undefined,
      weddingDate: docData.weddingDate as string | undefined,
      serviceType: payload.serviceType,
      language: payload.language,
      preferredTheme: docData.preferredTheme as string | undefined,
      budgetRange: docData.budgetRange as string | undefined,
      message: cleanMessage,
      status: 'new',
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFirebaseEnquiryStatus(
  id: string,
  status: CustomEnquiryStatus
): Promise<CustomEnquiryRecord> {
  const path = `enquiries/${id}`;
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
    const snap = await getDoc(doc(db, 'enquiries', id));
    const d = snap.data() || {};
    return {
      id,
      referenceCode: String(d.referenceCode || ''),
      name: String(d.name || ''),
      phone: String(d.phone || ''),
      email: d.email ? String(d.email) : undefined,
      weddingDate: d.weddingDate ? String(d.weddingDate) : undefined,
      serviceType: (d.serviceType as CustomEnquiryService) || 'Custom Wedding Card',
      language: (d.language as InvitationLanguage) || 'en',
      preferredTheme: d.preferredTheme ? String(d.preferredTheme) : undefined,
      budgetRange: d.budgetRange ? String(d.budgetRange) : undefined,
      message: String(d.message || ''),
      status,
      createdAt: toIsoString(d.createdAt),
      updatedAt: toIsoString(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirebaseEnquiry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'enquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `enquiries/${id}`);
  }
}

// ---------- FEEDBACK (PUBLIC CREATE, ADMIN READ) ----------
export async function submitFirebaseFeedback(payload: {
  name?: string;
  email?: string;
  category: FeedbackCategory;
  pageOrTemplate?: string;
  message: string;
}): Promise<FeedbackRecord> {
  const id = makeId('fbk');
  const referenceCode = makeReferenceCode('FDB');
  const path = `feedback/${id}`;
  const cleanMessage = clampString(payload.message, 2000);
  if (cleanMessage.length < 5) throw new Error('Please write at least a short feedback message.');

  const docData = stripUndefined({
    id,
    referenceCode,
    name: clampString(payload.name, 100) || undefined,
    email: clampString(payload.email, 180) || undefined,
    category: payload.category,
    pageOrTemplate: clampString(payload.pageOrTemplate, 120) || undefined,
    message: cleanMessage,
    status: 'new' as FeedbackStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'feedback', id), docData);
    const now = new Date().toISOString();
    return {
      id,
      referenceCode,
      name: docData.name as string | undefined,
      email: docData.email as string | undefined,
      category: payload.category,
      pageOrTemplate: docData.pageOrTemplate as string | undefined,
      message: cleanMessage,
      status: 'new',
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFirebaseFeedbackStatus(
  id: string,
  status: FeedbackStatus
): Promise<FeedbackRecord> {
  const path = `feedback/${id}`;
  try {
    await updateDoc(doc(db, 'feedback', id), {
      status,
      updatedAt: serverTimestamp(),
    });
    const snap = await getDoc(doc(db, 'feedback', id));
    const d = snap.data() || {};
    return {
      id,
      referenceCode: String(d.referenceCode || ''),
      name: d.name ? String(d.name) : undefined,
      email: d.email ? String(d.email) : undefined,
      category: (d.category as FeedbackCategory) || 'General Feedback',
      pageOrTemplate: d.pageOrTemplate ? String(d.pageOrTemplate) : undefined,
      message: String(d.message || ''),
      status,
      createdAt: toIsoString(d.createdAt),
      updatedAt: toIsoString(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirebaseFeedback(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'feedback', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `feedback/${id}`);
  }
}

// ---------- SITE CONTENT & TEMPLATES ----------
export async function getFirebaseSiteContent(): Promise<SiteContentConfig> {
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'primary'));
    if (!snap.exists()) return structuredClone(INITIAL_SITE_CONTENT);
    const d = snap.data();
    const rawTitle = String(d.heroTitle || '').trim();
    const rawSubtitle = String(d.heroSubtitle || '').trim();
    const rawAnnouncement = String(d.heroAnnouncement || '').trim();
    const isLegacyAnnouncement =
      !rawAnnouncement ||
      /omtecho\.tech@gmail\.com/i.test(rawAnnouncement) ||
      /omtecho studio\s*·\s*remote/i.test(rawAnnouncement);
    const isLegacyTitle =
      !rawTitle || rawTitle === 'Heirloom wedding invitations, crafted for every screen.';
    const isLegacySubtitle =
      !rawSubtitle ||
      rawSubtitle.startsWith('Select from fifty distinct wedding invitation suites');

    return {
      heroTitle: isLegacyTitle ? INITIAL_SITE_CONTENT.heroTitle : rawTitle,
      heroSubtitle: isLegacySubtitle ? INITIAL_SITE_CONTENT.heroSubtitle : rawSubtitle,
      heroAnnouncement: isLegacyAnnouncement
        ? INITIAL_SITE_CONTENT.heroAnnouncement
        : rawAnnouncement,
      testimonials: Array.isArray(d.testimonials) ? d.testimonials : INITIAL_SITE_CONTENT.testimonials,
      faqs: Array.isArray(d.faqs) ? d.faqs : INITIAL_SITE_CONTENT.faqs,
    };
  } catch {
    return structuredClone(INITIAL_SITE_CONTENT);
  }
}

export async function saveFirebaseSiteContent(
  patch: Partial<SiteContentConfig>
): Promise<SiteContentConfig> {
  const current = await getFirebaseSiteContent();
  const next: SiteContentConfig = {
    heroTitle: clampString(patch.heroTitle ?? current.heroTitle, 200) || current.heroTitle,
    heroSubtitle: clampString(patch.heroSubtitle ?? current.heroSubtitle, 600) || current.heroSubtitle,
    heroAnnouncement:
      clampString(patch.heroAnnouncement ?? current.heroAnnouncement, 200) || current.heroAnnouncement,
    testimonials: (patch.testimonials ?? current.testimonials).slice(0, 20),
    faqs: (patch.faqs ?? current.faqs).slice(0, 30),
  };
  try {
    await setDoc(doc(db, 'siteConfig', 'primary'), {
      ...next,
      updatedAt: serverTimestamp(),
    });
    return next;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteConfig/primary');
  }
}

export async function listFirebaseTemplatesMerged(): Promise<TemplateConfig[]> {
  try {
    const snap = await getDocs(query(collection(db, 'templates'), limit(100)));
    const overrides = new Map<string, Partial<TemplateConfig>>();
    snap.forEach((d) => {
      const data = d.data();
      overrides.set(d.id, {
        name: typeof data.name === 'string' && data.name.trim() ? data.name.trim() : undefined,
        tamilName:
          typeof data.tamilName === 'string' && data.tamilName.trim()
            ? data.tamilName.trim()
            : undefined,
        category:
          typeof data.category === 'string' && data.category.trim()
            ? (data.category.trim() as TemplateConfig['category'])
            : undefined,
        tier:
          typeof data.tier === 'string' &&
          ['basic', 'premium', 'luxury', 'custom'].includes(data.tier)
            ? (data.tier as PackageTierId)
            : undefined,
        description:
          typeof data.description === 'string' ? data.description.trim() : undefined,
        price:
          typeof data.price === 'number' && Number.isFinite(data.price)
            ? Math.max(0, Math.min(500000, Math.round(data.price)))
            : undefined,
        isActive: typeof data.isActive === 'boolean' ? data.isActive : undefined,
        isFeatured: typeof data.isFeatured === 'boolean' ? data.isFeatured : undefined,
      });
    });
    return TEMPLATES_SEED.map((tpl) => {
      const ov = overrides.get(tpl.id);
      if (!ov) return tpl;
      return {
        ...tpl,
        name: ov.name || tpl.name,
        tamilName: ov.tamilName || tpl.tamilName,
        category: ov.category || tpl.category,
        tier: ov.tier || tpl.tier,
        description: ov.description !== undefined && ov.description.length > 0 ? ov.description : tpl.description,
        price: ov.price !== undefined ? ov.price : tpl.price,
        isActive: ov.isActive !== undefined ? ov.isActive : tpl.isActive,
        isFeatured: ov.isFeatured !== undefined ? ov.isFeatured : tpl.isFeatured,
      };
    });
  } catch {
    return TEMPLATES_SEED;
  }
}

export async function saveFirebaseTemplateOverride(
  template: Partial<TemplateConfig>
): Promise<TemplateConfig> {
  const base =
    TEMPLATES_SEED.find((t) => t.id === template.id || t.slug === template.slug) || TEMPLATES_SEED[0];
  const merged: TemplateConfig = {
    ...base,
    ...template,
    id: base.id,
    slug: base.slug,
    name: clampString(template.name ?? base.name, 120) || base.name,
    tamilName: clampString(template.tamilName ?? base.tamilName, 120) || base.tamilName,
    category: (clampString(template.category ?? base.category, 60) || base.category) as TemplateConfig['category'],
    tier:
      template.tier && ['basic', 'premium', 'luxury', 'custom'].includes(template.tier)
        ? template.tier
        : base.tier,
    description: clampString(template.description ?? base.description, 500),
    price: Math.max(0, Math.min(500000, Math.round(Number(template.price ?? base.price)))),
    isActive: template.isActive ?? base.isActive,
    isFeatured: template.isFeatured ?? base.isFeatured,
  };
  try {
    await setDoc(doc(db, 'templates', merged.id), {
      id: merged.id,
      slug: merged.slug,
      name: merged.name,
      tamilName: merged.tamilName,
      category: merged.category,
      tier: merged.tier,
      description: merged.description,
      price: merged.price,
      isActive: merged.isActive,
      isFeatured: merged.isFeatured,
      updatedAt: serverTimestamp(),
    });
    return merged;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `templates/${merged.id}`);
  }
}

export async function deleteFirebaseTemplateOverride(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'templates', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `templates/${id}`);
  }
}

// ---------- INVITATIONS & SLUGS ----------
function mapInvitationDoc(id: string, data: Record<string, unknown>): InvitationRecord {
  return {
    id,
    userId: String(data.userId || ''),
    templateId: String(data.templateId || ''),
    templateSlug: String(data.templateSlug || ''),
    slug: String(data.slug || ''),
    language: (data.language as InvitationLanguage) || 'en',
    status: (data.status as InvitationRecord['status']) || 'draft',
    isPaid: Boolean(data.isPaid),
    packageTier: (data.packageTier as PackageTierId) || 'basic',
    content: data.content as InvitationContent,
    theme: data.theme as InvitationThemeConfig,
    views: Number(data.views || 0),
    publishedAt: data.publishedAt ? toIsoString(data.publishedAt) : undefined,
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

export async function listMyFirebaseInvitations(
  uid: string
): Promise<Array<InvitationRecord & { rsvpSummary: { totalResponses: number; confirmedGuests: number } }>> {
  const path = 'invitations';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs
      .map((d) => mapInvitationDoc(d.id, d.data()))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

    // Fetch RSVP counts efficiently per invitation (bounded)
    const enriched = await Promise.all(
      items.map(async (inv) => {
        try {
          const rSnap = await getDocs(query(collection(db, 'invitations', inv.id, 'rsvps'), limit(100)));
          let confirmedGuests = 0;
          rSnap.forEach((rd) => {
            const rdData = rd.data();
            if (rdData.attendanceStatus === 'attending') {
              confirmedGuests += Number(rdData.guestCount || 0);
            }
          });
          return {
            ...inv,
            rsvpSummary: { totalResponses: rSnap.size, confirmedGuests },
          };
        } catch {
          return { ...inv, rsvpSummary: { totalResponses: 0, confirmedGuests: 0 } };
        }
      })
    );
    return enriched;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function checkFirebaseSlug(
  rawSlug: string,
  excludeId?: string
): Promise<{ available: boolean; slug?: string; reason: string }> {
  const slug = sanitizeSlug(rawSlug);
  if (slug.length < 2) {
    return { available: false, reason: 'URL must be at least 2 characters.' };
  }
  try {
    const snap = await getDoc(doc(db, 'slugs', slug));
    if (!snap.exists()) return { available: true, slug, reason: 'Available' };
    if (excludeId && snap.data()?.invitationId === excludeId) {
      return { available: true, slug, reason: 'Your current URL' };
    }
    return { available: false, slug, reason: 'Already claimed by another couple.' };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `slugs/${slug}`);
  }
}

export async function createFirebaseInvitation(
  uid: string,
  payload: {
    templateSlug: string;
    language: InvitationLanguage;
    brideName?: string;
    groomName?: string;
    weddingDate?: string;
  }
): Promise<InvitationRecord> {
  const tpl = TEMPLATES_SEED.find((t) => t.slug === payload.templateSlug) || TEMPLATES_SEED[0];
  const safeLanguage: InvitationLanguage = payload.language === 'ta' ? 'ta' : 'en';
  const safeUid = clampString(uid || auth.currentUser?.uid || '', 128);
  const content = buildDemoContent(tpl.slug);
  if (payload.brideName) content.brideName = clampString(payload.brideName, 80);
  if (payload.groomName) content.groomName = clampString(payload.groomName, 80);
  if (payload.weddingDate) content.weddingDate = clampString(payload.weddingDate, 40);

  const id = makeId('inv');
  const slug = sanitizeSlug(`${content.groomName}-${content.brideName}-${id.slice(-4)}`);
  const theme: InvitationThemeConfig = {
    backgroundColor: tpl.palette.background || '#F8F4EC',
    textColor: tpl.palette.text || '#171717',
    accentColor: tpl.palette.accent || '#C8A464',
    headingFont: safeLanguage === 'ta' ? 'tamil' : tpl.headingFont || 'cormorant',
    bodyFont: safeLanguage === 'ta' ? 'tamil' : tpl.bodyFont || 'jakarta',
  };

  try {
    const cleanContent = toJsonSafeObject(content) as InvitationContent;
    const cleanTheme = toJsonSafeObject(theme) as InvitationThemeConfig;
    const invDoc = stripUndefined({
      id,
      userId: safeUid,
      templateId: String(tpl.id || 'tpl-01'),
      templateSlug: String(tpl.slug || 'thirumana-mangalyam'),
      slug,
      language: safeLanguage,
      status: 'draft',
      isPaid: false,
      packageTier: 'basic' as PackageTierId,
      allowRsvp: Boolean(cleanContent.allowRsvp),
      content: cleanContent,
      theme: cleanTheme,
      views: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'invitations', id), invDoc);
    await setDoc(doc(db, 'slugs', slug), {
      slug,
      ownerId: safeUid,
      invitationId: id,
      status: 'draft',
      createdAt: serverTimestamp(),
    });
    const now = new Date().toISOString();
    return {
      id,
      userId: safeUid,
      templateId: String(tpl.id || 'tpl-01'),
      templateSlug: String(tpl.slug || 'thirumana-mangalyam'),
      slug,
      language: safeLanguage,
      status: 'draft',
      isPaid: false,
      packageTier: 'basic',
      content: cleanContent,
      theme: cleanTheme,
      views: 0,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `invitations/${id}`);
  }
}

export async function getFirebaseInvitation(id: string): Promise<InvitationRecord> {
  const path = `invitations/${id}`;
  let snap;
  try {
    snap = await getDoc(doc(db, 'invitations', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
  if (!snap.exists()) {
    throw new Error('Invitation not found.');
  }
  return mapInvitationDoc(snap.id, snap.data());
}

export async function updateFirebaseInvitation(
  uid: string,
  id: string,
  patch: {
    slug?: string;
    language?: InvitationLanguage;
    templateSlug?: string;
    content?: InvitationContent;
    theme?: InvitationThemeConfig;
  }
): Promise<InvitationRecord> {
  const path = `invitations/${id}`;
  try {
    const current = await getFirebaseInvitation(id);
    const updateData: Record<string, unknown> = { updatedAt: serverTimestamp() };

    if (patch.templateSlug) {
      const tpl = TEMPLATES_SEED.find((t) => t.slug === patch.templateSlug);
      if (tpl) {
        updateData.templateId = tpl.id;
        updateData.templateSlug = tpl.slug;
      }
    }
    if (patch.language) updateData.language = patch.language;
    if (patch.content) {
      const cleanPatchContent = toJsonSafeObject(patch.content);
      updateData.content = cleanPatchContent;
      updateData.allowRsvp = Boolean(cleanPatchContent.allowRsvp);
    }
    if (patch.theme) updateData.theme = toJsonSafeObject(patch.theme);

    if (patch.slug && sanitizeSlug(patch.slug) !== current.slug) {
      const nextSlug = sanitizeSlug(patch.slug);
      const check = await checkFirebaseSlug(nextSlug, id);
      if (!check.available) throw new Error(check.reason);
      await setDoc(doc(db, 'slugs', nextSlug), {
        slug: nextSlug,
        ownerId: uid,
        invitationId: id,
        status: current.status,
        createdAt: serverTimestamp(),
      });
      await deleteDoc(doc(db, 'slugs', current.slug)).catch(() => undefined);
      updateData.slug = nextSlug;
    }

    await updateDoc(doc(db, 'invitations', id), stripUndefined(updateData));
    return await getFirebaseInvitation(id);
  } catch (error) {
    if (error instanceof Error && error.message.includes('Already claimed')) throw error;
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function publishFirebaseInvitation(
  id: string,
  action: 'publish' | 'unpublish' = 'publish'
): Promise<InvitationRecord> {
  const path = `invitations/${id}`;
  try {
    const current = await getFirebaseInvitation(id);
    const nextStatus = action === 'publish' ? 'published' : 'unpublished';
    const isAdminEmail =
      auth.currentUser?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
    if (
      nextStatus === 'published' &&
      !isFreeTemplateSlug(current.templateSlug) &&
      !current.isPaid &&
      !isAdminEmail
    ) {
      throw new Error('Please complete payment to publish and unlock the shareable link for this template.');
    }
    const patch: Record<string, unknown> = {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    };
    if (nextStatus === 'published' && !current.publishedAt) {
      patch.publishedAt = serverTimestamp();
    }
    await updateDoc(doc(db, 'invitations', id), patch);
    await updateDoc(doc(db, 'slugs', current.slug), { status: nextStatus }).catch(() => undefined);
    return await getFirebaseInvitation(id);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirebaseInvitation(id: string): Promise<void> {
  const path = `invitations/${id}`;
  try {
    const ref = doc(db, 'invitations', id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const slug = typeof snap.data()?.slug === 'string' ? snap.data().slug : '';
    await deleteDoc(ref);
    if (slug) {
      await deleteDoc(doc(db, 'slugs', slug)).catch(() => undefined);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export type PublicInvitationLookupResult =
  | { status: 'found'; invitation: PublicInvitationPayload }
  | { status: 'unpublished' }
  | { status: 'payment_required' }
  | { status: 'invalid' }
  | { status: 'not_found' };

export async function lookupPublicFirebaseInvitation(
  rawSlug: string
): Promise<PublicInvitationLookupResult> {
  const slug = normalizeInviteSlug(rawSlug);
  if (!isValidInviteSlug(slug)) {
    return { status: 'invalid' };
  }

  try {
    // 1. Direct slug registry lookup (zero composite index, fast public get for incognito/mobile visitors)
    let docSnap = null;
    const slugSnap = await getDoc(doc(db, 'slugs', slug)).catch(() => null);
    if (slugSnap?.exists()) {
      const slugData = slugSnap.data();
      if (slugData.status !== 'published') {
        return { status: 'unpublished' };
      }
      if (typeof slugData.invitationId === 'string' && slugData.invitationId) {
        const directInv = await getDoc(doc(db, 'invitations', slugData.invitationId)).catch(() => null);
        if (directInv?.exists() && directInv.data().status === 'published') {
          docSnap = directInv;
        }
      }
    }

    // 2. Fallback query in case an older invitation exists without a /slugs/{slug} entry
    if (!docSnap) {
      const q = query(
        collection(db, 'invitations'),
        where('slug', '==', slug),
        where('status', '==', 'published'),
        limit(1)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        docSnap = snap.docs[0];
      }
    }

    if (!docSnap) {
      return { status: 'not_found' };
    }

    const inv = mapInvitationDoc(docSnap.id, docSnap.data());
    if (!isFreeTemplateSlug(inv.templateSlug) && !inv.isPaid) {
      return { status: 'payment_required' };
    }
    const tpl = TEMPLATES_SEED.find((t) => t.slug === inv.templateSlug) || TEMPLATES_SEED[0];

    // Fetch PII-free public wishes
    const wSnap = await getDocs(
      query(collection(db, 'invitations', inv.id, 'publicWishes'), orderBy('createdAt', 'desc'), limit(50))
    ).catch(() => null);

    const publicWishes = wSnap
      ? wSnap.docs.map((w) => ({
          id: w.id,
          guestName: String(w.data().guestName || ''),
          message: String(w.data().message || ''),
          createdAt: toIsoString(w.data().createdAt),
        }))
      : [];

    // Fire-and-forget view increment
    updateDoc(doc(db, 'invitations', inv.id), { views: increment(1) }).catch(() => undefined);

    return {
      status: 'found',
      invitation: {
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
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `slugs/${slug}`);
  }
}

export async function getPublicFirebaseInvitation(
  rawSlug: string
): Promise<PublicInvitationPayload | null> {
  const result = await lookupPublicFirebaseInvitation(rawSlug);
  return result.status === 'found' ? result.invitation : null;
}

// ---------- RSVPS ----------
export async function submitFirebaseRsvp(
  rawSlug: string,
  payload: {
    guestName: string;
    phone?: string;
    attendanceStatus: 'attending' | 'declined' | 'pending';
    guestCount: number;
    eventResponses: Record<string, boolean>;
    dietaryPreferences?: string;
    message?: string;
  }
): Promise<{ id: string; guestName: string; attendanceStatus: string; guestCount: number }> {
  const slug = normalizeInviteSlug(rawSlug);
  if (!isValidInviteSlug(slug)) {
    throw new Error('Published invitation not found for RSVP.');
  }

  let invId: string | null = null;
  const slugSnap = await getDoc(doc(db, 'slugs', slug)).catch(() => null);
  if (slugSnap?.exists() && slugSnap.data().status === 'published') {
    invId = String(slugSnap.data().invitationId || '') || null;
  }

  if (!invId) {
    const q = query(
      collection(db, 'invitations'),
      where('slug', '==', slug),
      where('status', '==', 'published'),
      limit(1)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      invId = snap.docs[0].id;
    }
  }

  if (!invId) {
    throw new Error('Published invitation not found for RSVP.');
  }
  const rsvpId = makeId('rsvp');
  const path = `invitations/${invId}/rsvps/${rsvpId}`;

  const cleanName = clampString(payload.guestName, 100);
  if (!cleanName) throw new Error('Please enter your name.');

  const safeEvents: Record<string, boolean> = {};
  Object.entries(payload.eventResponses || {})
    .slice(0, 20)
    .forEach(([k, v]) => {
      safeEvents[k] = Boolean(v);
    });

  const cleanCount =
    payload.attendanceStatus === 'attending'
      ? Math.min(25, Math.max(1, Math.round(Number(payload.guestCount) || 1)))
      : 0;

  const docData = stripUndefined({
    id: rsvpId,
    invitationId: invId,
    invitationSlug: slug,
    guestName: cleanName,
    phone: clampString(payload.phone, 30) || undefined,
    attendanceStatus: payload.attendanceStatus,
    guestCount: cleanCount,
    eventResponses: safeEvents,
    dietaryPreferences: clampString(payload.dietaryPreferences, 200) || undefined,
    message: clampString(payload.message, 800) || undefined,
    wishApproved: false,
    createdAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'invitations', invId, 'rsvps', rsvpId), docData);
    return {
      id: rsvpId,
      guestName: cleanName,
      attendanceStatus: payload.attendanceStatus,
      guestCount: cleanCount,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getFirebaseInvitationRsvps(invitationId: string): Promise<{
  rsvps: RsvpRecord[];
  summary: {
    totalResponses: number;
    confirmedResponses: number;
    confirmedGuests: number;
    declinedResponses: number;
    pendingResponses: number;
    eventCounts: Record<string, number>;
  };
}> {
  const path = `invitations/${invitationId}/rsvps`;
  try {
    const snap = await getDocs(query(collection(db, path), orderBy('createdAt', 'desc'), limit(200)));
    const rsvps: RsvpRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        invitationId,
        invitationSlug: String(data.invitationSlug || ''),
        guestName: String(data.guestName || ''),
        phone: data.phone ? String(data.phone) : undefined,
        attendanceStatus: (data.attendanceStatus as RsvpRecord['attendanceStatus']) || 'attending',
        guestCount: Number(data.guestCount || 0),
        eventResponses: (data.eventResponses as Record<string, boolean>) || {},
        dietaryPreferences: data.dietaryPreferences ? String(data.dietaryPreferences) : undefined,
        message: data.message ? String(data.message) : undefined,
        wishApproved: Boolean(data.wishApproved),
        createdAt: toIsoString(data.createdAt),
      };
    });

    const eventCounts: Record<string, number> = {};
    let confirmedResponses = 0;
    let confirmedGuests = 0;
    let declinedResponses = 0;
    let pendingResponses = 0;

    for (const r of rsvps) {
      if (r.attendanceStatus === 'attending') {
        confirmedResponses += 1;
        confirmedGuests += r.guestCount;
        for (const [evId, attending] of Object.entries(r.eventResponses)) {
          if (attending) eventCounts[evId] = (eventCounts[evId] || 0) + r.guestCount;
        }
      } else if (r.attendanceStatus === 'declined') {
        declinedResponses += 1;
      } else {
        pendingResponses += 1;
      }
    }

    return {
      rsvps,
      summary: {
        totalResponses: rsvps.length,
        confirmedResponses,
        confirmedGuests,
        declinedResponses,
        pendingResponses,
        eventCounts,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function moderateFirebaseRsvpWish(
  invitationId: string,
  rsvpId: string,
  wishApproved: boolean
): Promise<RsvpRecord> {
  const path = `invitations/${invitationId}/rsvps/${rsvpId}`;
  try {
    const rsvpRef = doc(db, 'invitations', invitationId, 'rsvps', rsvpId);
    await updateDoc(rsvpRef, { wishApproved });
    const snap = await getDoc(rsvpRef);
    const data = snap.data() || {};

    const wishRef = doc(db, 'invitations', invitationId, 'publicWishes', rsvpId);
    if (wishApproved && data.message) {
      await setDoc(wishRef, {
        id: rsvpId,
        invitationId,
        guestName: clampString(data.guestName || 'Guest', 100),
        message: clampString(data.message, 800),
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(wishRef).catch(() => undefined);
    }

    return {
      id: rsvpId,
      invitationId,
      invitationSlug: String(data.invitationSlug || ''),
      guestName: String(data.guestName || ''),
      phone: data.phone ? String(data.phone) : undefined,
      attendanceStatus: (data.attendanceStatus as RsvpRecord['attendanceStatus']) || 'attending',
      guestCount: Number(data.guestCount || 0),
      eventResponses: (data.eventResponses as Record<string, boolean>) || {},
      dietaryPreferences: data.dietaryPreferences ? String(data.dietaryPreferences) : undefined,
      message: data.message ? String(data.message) : undefined,
      wishApproved,
      createdAt: toIsoString(data.createdAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirebaseRsvp(invitationId: string, rsvpId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'invitations', invitationId, 'rsvps', rsvpId));
    await deleteDoc(doc(db, 'invitations', invitationId, 'publicWishes', rsvpId)).catch(() => undefined);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `invitations/${invitationId}/rsvps/${rsvpId}`);
  }
}

// ---------- ORDERS ----------
export async function listMyFirebaseOrders(uid: string): Promise<OrderRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'orders'), where('userId', '==', uid), limit(50))
    );
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: String(data.userId || ''),
          userEmail: String(data.customerEmail || auth.currentUser?.email || ''),
          invitationId: String(data.invitationId || ''),
          invitationSlug: String(data.invitationSlug || ''),
          templateSlug: String(data.templateSlug || ''),
          templateName: data.templateName ? String(data.templateName) : undefined,
          customerName: data.customerName ? String(data.customerName) : undefined,
          customerEmail: data.customerEmail ? String(data.customerEmail) : undefined,
          customerPhone: data.customerPhone ? String(data.customerPhone) : undefined,
          packageTier: (data.packageTier as PackageTierId) || 'basic',
          amount: Number(data.amount || 0),
          currency: 'INR' as const,
          paymentStatus: (data.paymentStatus as OrderRecord['paymentStatus']) || 'created',
          paymentMode: (data.paymentMode as OrderRecord['paymentMode']) || 'test',
          paymentMethod: data.paymentMethod ? String(data.paymentMethod) : undefined,
          failureReason: data.failureReason ? String(data.failureReason) : undefined,
          gatewayOrderId: String(data.gatewayOrderId || ''),
          gatewayPaymentId: data.gatewayPaymentId ? String(data.gatewayPaymentId) : undefined,
          createdAt: toIsoString(data.createdAt),
          paidAt: data.paymentStatus === 'paid' ? toIsoString(data.updatedAt) : undefined,
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function createFirebaseOrder(
  uid: string,
  invitationId: string,
  packageTier: PackageTierId,
  options?: {
    gatewayOrderId?: string;
    gatewayPaymentId?: string;
    paymentMode?: 'razorpay' | 'test';
    paymentStatus?: 'created' | 'failed';
    templateName?: string;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
    paymentMethod?: string;
    failureReason?: string;
  }
): Promise<OrderRecord> {
  const inv = await getFirebaseInvitation(invitationId);
  const tpl = TEMPLATES_SEED.find((t) => t.slug === inv.templateSlug);
  const plan = PACKAGE_PLANS.find((p) => p.id === packageTier);
  const baseTemplatePrice = tpl && tpl.price > 0 ? Math.round(tpl.price) : 0;
  const effectiveTier: PackageTierId =
    plan && plan.price > baseTemplatePrice ? plan.id : tpl?.tier || packageTier || 'basic';
  const amount =
    plan && plan.price > baseTemplatePrice
      ? Math.round(plan.price)
      : baseTemplatePrice || Math.round(plan?.price || 499);

  const id = makeId('ord');
  const gatewayOrderId = clampString(options?.gatewayOrderId || `omt_${id}`, 120);
  const gatewayPaymentId = options?.gatewayPaymentId
    ? clampString(options.gatewayPaymentId, 120)
    : undefined;
  const paymentMode: 'razorpay' | 'test' = options?.paymentMode === 'razorpay' ? 'razorpay' : 'test';
  // Never allow client-side creation with 'paid' or 'refunded' status
  const paymentStatus: 'created' | 'failed' =
    options?.paymentStatus === 'failed' ? 'failed' : 'created';
  const templateName = options?.templateName
    ? clampString(options.templateName, 120)
    : tpl?.name
      ? clampString(tpl.name, 120)
      : undefined;
  const customerName = options?.customerName ? clampString(options.customerName, 120) : undefined;
  const customerEmail = options?.customerEmail
    ? clampString(options.customerEmail, 180)
    : auth.currentUser?.email
      ? clampString(auth.currentUser.email, 180)
      : undefined;
  const customerPhone = options?.customerPhone ? clampString(options.customerPhone, 30) : undefined;
  const paymentMethod = options?.paymentMethod ? clampString(options.paymentMethod, 40) : undefined;
  const failureReason = options?.failureReason ? clampString(options.failureReason, 300) : undefined;

  try {
    const orderDoc = stripUndefined({
      id,
      userId: uid,
      invitationId: inv.id,
      invitationSlug: inv.slug,
      templateSlug: inv.templateSlug,
      templateName,
      customerName,
      customerEmail,
      customerPhone,
      packageTier: effectiveTier,
      amount,
      currency: 'INR',
      paymentStatus,
      paymentMode,
      paymentMethod,
      failureReason,
      gatewayOrderId,
      gatewayPaymentId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'orders', id), orderDoc);
    return {
      id,
      userId: uid,
      userEmail: customerEmail || auth.currentUser?.email || '',
      invitationId: inv.id,
      invitationSlug: inv.slug,
      templateSlug: inv.templateSlug,
      templateName,
      customerName,
      customerEmail,
      customerPhone,
      packageTier: effectiveTier,
      amount,
      currency: 'INR',
      paymentStatus,
      paymentMode,
      paymentMethod,
      failureReason,
      gatewayOrderId,
      gatewayPaymentId,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
  }
}

// ---------- ADMIN OVERVIEW ----------
export async function getFirebaseAdminOverview(): Promise<{
  stats: AdminOverviewStats;
  users: UserProfile[];
  invitations: InvitationRecord[];
  orders: OrderRecord[];
  rsvps: RsvpRecord[];
  enquiries: CustomEnquiryRecord[];
  ratings: RatingRecord[];
  feedback: FeedbackRecord[];
  templates: TemplateConfig[];
  siteContent: SiteContentConfig;
  databaseEngine: 'firestore';
}> {
  try {
    const [usersSnap, invSnap, ordersSnap, enqSnap, ratSnap, fbSnap, templates, siteContent] =
      await Promise.all([
        getDocs(query(collection(db, 'users'), limit(100))),
        getDocs(query(collection(db, 'invitations'), limit(100))),
        getDocs(query(collection(db, 'orders'), limit(100))),
        getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'ratings'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'feedback'), orderBy('createdAt', 'desc'), limit(100))),
        listFirebaseTemplatesMerged(),
        getFirebaseSiteContent(),
      ]);

    const users: UserProfile[] = await Promise.all(
      usersSnap.docs.map(async (d) => {
        const data = d.data();
        let email = '';
        try {
          const pSnap = await getDoc(doc(db, 'users', d.id, 'private', 'info'));
          email = pSnap.exists() ? String(pSnap.data().email || '') : '';
        } catch {
          email = '';
        }
        return {
          id: d.id,
          fullName: String(data.fullName || 'Customer'),
          email,
          role: (data.role as UserProfile['role']) || 'customer',
          status: (data.status as UserProfile['status']) || 'active',
          emailVerified: Boolean(data.emailVerified),
          createdAt: toIsoString(data.createdAt),
        };
      })
    );

    const invitations = invSnap.docs
      .map((d) => mapInvitationDoc(d.id, d.data()))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

    const orders: OrderRecord[] = ordersSnap.docs
      .map((d) => {
        const data = d.data();
        const ownerEmail = users.find((u) => u.id === data.userId)?.email || '';
        return {
          id: d.id,
          userId: String(data.userId || ''),
          userEmail: String(data.customerEmail || ownerEmail || ''),
          invitationId: String(data.invitationId || ''),
          invitationSlug: String(data.invitationSlug || ''),
          templateSlug: String(data.templateSlug || ''),
          templateName: data.templateName ? String(data.templateName) : undefined,
          customerName: data.customerName ? String(data.customerName) : undefined,
          customerEmail: data.customerEmail ? String(data.customerEmail) : ownerEmail || undefined,
          customerPhone: data.customerPhone ? String(data.customerPhone) : undefined,
          packageTier: (data.packageTier as PackageTierId) || 'basic',
          amount: Number(data.amount || 0),
          currency: 'INR' as const,
          paymentStatus: (data.paymentStatus as OrderRecord['paymentStatus']) || 'created',
          paymentMode: (data.paymentMode as OrderRecord['paymentMode']) || 'test',
          paymentMethod: data.paymentMethod ? String(data.paymentMethod) : undefined,
          failureReason: data.failureReason ? String(data.failureReason) : undefined,
          gatewayOrderId: String(data.gatewayOrderId || ''),
          gatewayPaymentId: data.gatewayPaymentId ? String(data.gatewayPaymentId) : undefined,
          createdAt: toIsoString(data.createdAt),
          paidAt: data.paymentStatus === 'paid' ? toIsoString(data.updatedAt) : undefined,
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const enquiries: CustomEnquiryRecord[] = enqSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        referenceCode: String(data.referenceCode || ''),
        name: String(data.name || ''),
        phone: String(data.phone || ''),
        email: data.email ? String(data.email) : undefined,
        weddingDate: data.weddingDate ? String(data.weddingDate) : undefined,
        serviceType: (data.serviceType as CustomEnquiryService) || 'Custom Wedding Card',
        language: (data.language as InvitationLanguage) || 'en',
        preferredTheme: data.preferredTheme ? String(data.preferredTheme) : undefined,
        budgetRange: data.budgetRange ? String(data.budgetRange) : undefined,
        message: String(data.message || ''),
        status: (data.status as CustomEnquiryStatus) || 'new',
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });

    const ratings: RatingRecord[] = ratSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        city: data.city ? String(data.city) : undefined,
        eventType: data.eventType ? String(data.eventType) : undefined,
        templateName: data.templateName ? String(data.templateName) : undefined,
        rating: Number(data.rating || 5),
        comment: String(data.comment || ''),
        createdAt: toIsoString(data.createdAt),
      };
    });

    const feedback: FeedbackRecord[] = fbSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        referenceCode: String(data.referenceCode || ''),
        name: data.name ? String(data.name) : undefined,
        email: data.email ? String(data.email) : undefined,
        category: (data.category as FeedbackCategory) || 'General Feedback',
        pageOrTemplate: data.pageOrTemplate ? String(data.pageOrTemplate) : undefined,
        message: String(data.message || ''),
        status: (data.status as FeedbackStatus) || 'new',
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });

    const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
    const publishedInvitations = invitations.filter((i) => i.status === 'published');

    const stats: AdminOverviewStats = {
      totalUsers: users.length,
      totalInvitations: invitations.length,
      publishedInvitations: publishedInvitations.length,
      draftInvitations: invitations.filter((i) => i.status === 'draft').length,
      totalOrders: orders.length,
      paidOrders: paidOrders.length,
      totalRevenue: paidOrders.reduce((acc, o) => acc + o.amount, 0),
      totalRsvps: 0,
      totalEnquiries: enquiries.length,
      totalRatings: ratings.length,
      totalFeedback: feedback.length,
      conversionRate:
        invitations.length > 0 ? Math.round((paidOrders.length / invitations.length) * 100) : 0,
      templatePopularity: templates
        .map((t) => ({
          slug: t.slug,
          name: t.name,
          invitations: invitations.filter((i) => i.templateSlug === t.slug).length,
          revenue: paidOrders
            .filter((o) => o.templateSlug === t.slug)
            .reduce((acc, o) => acc + o.amount, 0),
        }))
        .filter((item) => item.invitations > 0)
        .sort((a, b) => b.invitations - a.invitations),
      dailyActivity: [],
    };

    return {
      stats,
      users,
      invitations,
      orders,
      rsvps: [],
      enquiries,
      ratings,
      feedback,
      templates,
      siteContent,
      databaseEngine: 'firestore',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin-overview');
  }
}

export async function updateFirebaseAdminUser(
  id: string,
  status: 'active' | 'suspended'
): Promise<UserProfile> {
  try {
    await updateDoc(doc(db, 'users', id), {
      status,
      updatedAt: serverTimestamp(),
    });
    const snap = await getDoc(doc(db, 'users', id));
    const data = snap.data() || {};
    return {
      id,
      fullName: String(data.fullName || ''),
      email: '',
      role: (data.role as UserProfile['role']) || 'customer',
      status,
      emailVerified: Boolean(data.emailVerified),
      createdAt: toIsoString(data.createdAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${id}`);
  }
}

export async function updateFirebaseAdminOrder(
  id: string,
  paymentStatus: OrderRecord['paymentStatus']
): Promise<OrderRecord> {
  try {
    const orderRef = doc(db, 'orders', id);
    await updateDoc(orderRef, {
      paymentStatus,
      updatedAt: serverTimestamp(),
    });
    const snap = await getDoc(orderRef);
    const data = snap.data() || {};
    if (paymentStatus === 'paid' && data.invitationId) {
      const invId = String(data.invitationId);
      const invRef = doc(db, 'invitations', invId);
      await updateDoc(invRef, {
        isPaid: true,
        packageTier: data.packageTier || 'premium',
        status: 'published',
        publishedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
      if (data.invitationSlug) {
        await updateDoc(doc(db, 'slugs', String(data.invitationSlug)), {
          status: 'published',
        }).catch(() => undefined);
      }
    }
    return {
      id,
      userId: String(data.userId || ''),
      userEmail: String(data.customerEmail || ''),
      invitationId: String(data.invitationId || ''),
      invitationSlug: String(data.invitationSlug || ''),
      templateSlug: String(data.templateSlug || ''),
      templateName: data.templateName ? String(data.templateName) : undefined,
      customerName: data.customerName ? String(data.customerName) : undefined,
      customerEmail: data.customerEmail ? String(data.customerEmail) : undefined,
      customerPhone: data.customerPhone ? String(data.customerPhone) : undefined,
      packageTier: (data.packageTier as PackageTierId) || 'basic',
      amount: Number(data.amount || 0),
      currency: 'INR',
      paymentStatus,
      paymentMode: (data.paymentMode as OrderRecord['paymentMode']) || 'test',
      paymentMethod: data.paymentMethod ? String(data.paymentMethod) : undefined,
      failureReason: data.failureReason ? String(data.failureReason) : undefined,
      gatewayOrderId: String(data.gatewayOrderId || ''),
      gatewayPaymentId: data.gatewayPaymentId ? String(data.gatewayPaymentId) : undefined,
      createdAt: toIsoString(data.createdAt),
      paidAt: paymentStatus === 'paid' ? toIsoString(data.updatedAt) : undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${id}`);
  }
}
