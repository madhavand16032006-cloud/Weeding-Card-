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
  PackagePlan,
  PackageTierId,
  PublicInvitationPayload,
  RatingRecord,
  RatingSummary,
  RsvpRecord,
  SiteContentConfig,
  TemplateConfig,
  UserProfile,
} from '../types/index.ts';
import { auth } from '../lib/firebase.ts';
import {
  PACKAGE_PLANS,
  TEMPLATES_SEED,
  buildDemoContent,
} from '../config/templates.ts';
import {
  checkFirebaseSlug,
  createFirebaseInvitation,
  createFirebaseOrder,
  deleteFirebaseEnquiry,
  deleteFirebaseFeedback,
  deleteFirebaseInvitation,
  deleteFirebaseRating,
  deleteFirebaseRsvp,
  deleteFirebaseTemplateOverride,
  getFirebaseAdminOverview,
  getFirebaseInvitation,
  getFirebaseInvitationRsvps,
  getFirebaseRatings,
  getFirebaseSiteContent,
  listFirebaseTemplatesMerged,
  listMyFirebaseInvitations,
  listMyFirebaseOrders,
  lookupPublicFirebaseInvitation,
  moderateFirebaseRsvpWish,
  publishFirebaseInvitation,
  saveFirebaseSiteContent,
  saveFirebaseTemplateOverride,
  submitFirebaseEnquiry,
  submitFirebaseFeedback,
  submitFirebaseRating,
  submitFirebaseRsvp,
  updateFirebaseAdminOrder,
  updateFirebaseAdminUser,
  updateFirebaseEnquiryStatus,
  updateFirebaseFeedbackStatus,
  updateFirebaseInvitation,
  updateFirebaseUserName,
} from './firebaseDb.ts';
import { isValidInviteSlug, normalizeInviteSlug } from '../utils/shareUrl.ts';

let inMemoryToken: string | null = null;
let activeFirebaseUid: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

export function setFirebaseAuthUserId(uid: string | null): void {
  activeFirebaseUid = uid;
}

export function isFirebaseSessionActive(): boolean {
  return Boolean(activeFirebaseUid);
}

const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

function resolveApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath;
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = resolveApiUrl(path);
  const headers: Record<string, string> = {
    'X-Requested-With': 'OmtechoClient',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (inMemoryToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  let isCrossOrigin = false;
  if (API_BASE_URL && typeof window !== 'undefined') {
    try {
      isCrossOrigin = new URL(url, window.location.origin).origin !== window.location.origin;
    } catch {
      isCrossOrigin = false;
    }
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: options.credentials ?? (isCrossOrigin && headers.Authorization ? 'omit' : 'include'),
  });

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('text/html')) {
    const err = new Error(
      `Payment API endpoint (${path}) returned HTML instead of JSON. Ensure Vercel /api/* routes are deployed and excluded from SPA rewrites.`
    ) as Error & { status?: number };
    err.status = res.status || 502;
    throw err;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`) as Error & {
      status?: number;
      mode?: string;
    };
    err.status = res.status;
    if (typeof data?.mode === 'string') err.mode = data.mode;
    throw err;
  }
  return data as T;
}

export const api = {
  // Public config & marketplace (Spark Plan Firestore + static bundled catalog for zero wasted reads)
  getSiteContent: async (): Promise<{
    content: SiteContentConfig;
    packages: PackagePlan[];
    paymentMode: 'razorpay' | 'test';
    adminSetupRequired: boolean;
    databaseEngine: 'mongodb' | 'local' | 'firestore';
  }> => {
    const content = await getFirebaseSiteContent();
    return {
      content,
      packages: PACKAGE_PLANS,
      paymentMode: 'test',
      adminSetupRequired: false,
      databaseEngine: 'firestore',
    };
  },

  getTemplates: async () => {
    const templates = await listFirebaseTemplatesMerged();
    return { templates: templates.filter((t) => t.isActive) };
  },

  getTemplate: async (slug: string) => {
    const templates = await listFirebaseTemplatesMerged();
    const template = templates.find((t) => t.slug === slug) || TEMPLATES_SEED[0];
    return {
      template,
      demoContent: buildDemoContent(template.slug),
    };
  },

  // Studio Auth (legacy fallback; primary login is Firebase Google Sign-In in AuthContext)
  register: (payload: { fullName: string; email: string; password: string }) =>
    apiRequest<{ token: string; user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    apiRequest<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),

  getMe: () =>
    apiRequest<{ user: UserProfile; adminSetupRequired: boolean }>('/api/auth/me'),

  updateProfile: async (fullName: string) => {
    if (activeFirebaseUid) {
      return { user: await updateFirebaseUserName(activeFirebaseUid, fullName) };
    }
    return apiRequest<{ user: UserProfile }>('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify({ fullName }),
    });
  },

  claimAdmin: () =>
    apiRequest<{ user: UserProfile }>('/api/auth/claim-admin', {
      method: 'POST',
    }),

  // Uploads (kept on Express server to avoid storing large base64 blobs in Firestore Spark Plan)
  uploadImage: (dataUrl: string) =>
    apiRequest<{ url: string }>('/api/uploads', {
      method: 'POST',
      body: JSON.stringify({ dataUrl }),
    }),

  // Customer invitations
  getMyInvitations: async () => {
    if (activeFirebaseUid) {
      return { invitations: await listMyFirebaseInvitations(activeFirebaseUid) };
    }
    return apiRequest<{
      invitations: Array<
        InvitationRecord & { rsvpSummary: { totalResponses: number; confirmedGuests: number } }
      >;
    }>('/api/invitations');
  },

  createInvitation: async (payload: {
    templateSlug: string;
    language: InvitationLanguage;
    brideName?: string;
    groomName?: string;
    weddingDate?: string;
  }) => {
    if (activeFirebaseUid) {
      return { invitation: await createFirebaseInvitation(activeFirebaseUid, payload) };
    }
    return apiRequest<{ invitation: InvitationRecord }>('/api/invitations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getInvitation: async (id: string) => {
    if (activeFirebaseUid) {
      return { invitation: await getFirebaseInvitation(id) };
    }
    return apiRequest<{ invitation: InvitationRecord }>(`/api/invitations/${encodeURIComponent(id)}`);
  },

  updateInvitation: async (
    id: string,
    payload: {
      slug?: string;
      language?: InvitationLanguage;
      templateSlug?: string;
      content?: InvitationContent;
      theme?: InvitationThemeConfig;
    }
  ) => {
    if (activeFirebaseUid) {
      return { invitation: await updateFirebaseInvitation(activeFirebaseUid, id, payload) };
    }
    return apiRequest<{ invitation: InvitationRecord }>(`/api/invitations/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  checkSlug: async (slug: string, excludeId?: string) => {
    if (activeFirebaseUid) {
      return checkFirebaseSlug(slug, excludeId);
    }
    const qs = new URLSearchParams({ slug });
    if (excludeId) qs.set('excludeId', excludeId);
    return apiRequest<{ available: boolean; slug?: string; reason: string }>(
      `/api/invitations/check-slug?${qs.toString()}`
    );
  },

  publishInvitation: async (id: string, action: 'publish' | 'unpublish' = 'publish') => {
    if (activeFirebaseUid) {
      return { invitation: await publishFirebaseInvitation(id, action) };
    }
    return apiRequest<{ invitation: InvitationRecord }>(`/api/invitations/${encodeURIComponent(id)}/publish`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    });
  },

  deleteInvitation: async (id: string) => {
    if (activeFirebaseUid) {
      await deleteFirebaseInvitation(id);
      return { ok: true };
    }
    return apiRequest<{ ok: boolean }>(`/api/invitations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  // Public invitation rendering & RSVP (checks Firestore Spark Plan first, then backend/bundled sample)
  getPublicInvitation: async (slug: string) => {
    const cleanSlug = normalizeInviteSlug(slug);
    if (!isValidInviteSlug(cleanSlug)) {
      throw new Error('This invitation link is invalid. Please double-check the URL shared by the family.');
    }

    try {
      const lookup = await lookupPublicFirebaseInvitation(cleanSlug);
      if (lookup.status === 'found') {
        return { invitation: lookup.invitation };
      }
      if (lookup.status === 'unpublished') {
        throw new Error('This wedding invitation is not published yet. Please check back once the couple publishes it.');
      }
      if (lookup.status === 'payment_required') {
        throw new Error('This wedding invitation link is locked until payment is completed.');
      }
    } catch (err) {
      if (
        err instanceof Error &&
        (err.message.includes('not published yet') || err.message.includes('locked until payment'))
      ) {
        throw err;
      }
      // Fall through cleanly if Firestore query is temporarily unreachable
    }

    // Check Express backend when available (local/full-stack deployments)
    try {
      return await apiRequest<{ invitation: PublicInvitationPayload }>(
        `/api/public/invitations/${encodeURIComponent(cleanSlug)}`
      );
    } catch {
      // Static hosting (e.g. Vercel) fallback for the bundled sample invitation link
      if (cleanSlug === 'madhavan-priya') {
        const sampleTemplate = TEMPLATES_SEED[0];
        const sampleContent = buildDemoContent(sampleTemplate.slug);
        return {
          invitation: {
            id: 'inv-sample-madhavan-priya',
            slug: 'madhavan-priya',
            templateSlug: sampleTemplate.slug,
            language: 'en' as const,
            status: 'published' as const,
            content: sampleContent,
            theme: {
              backgroundColor: sampleTemplate.palette.background,
              textColor: sampleTemplate.palette.text,
              accentColor: sampleTemplate.palette.accent,
              headingFont: sampleTemplate.headingFont,
              bodyFont: sampleTemplate.bodyFont,
            },
            template: {
              id: sampleTemplate.id,
              slug: sampleTemplate.slug,
              name: sampleTemplate.name,
              tamilName: sampleTemplate.tamilName,
              palette: sampleTemplate.palette,
              headingFont: sampleTemplate.headingFont,
              bodyFont: sampleTemplate.bodyFont,
              openingStyle: sampleTemplate.openingStyle,
              artworkUrl: sampleTemplate.artworkUrl,
              category: sampleTemplate.category,
            },
            publicWishes: [
              {
                id: 'demo-wish-1',
                guestName: 'Aravind & Meera Subramanian',
                message: 'Wishing Madhavan and Priya a lifetime of laughter, harmony, and blessings.',
                createdAt: new Date().toISOString(),
              },
              {
                id: 'demo-wish-2',
                guestName: 'Dr. Lakshmi Narayanan',
                message: 'Looking forward to celebrating this auspicious morning with both families.',
                createdAt: new Date().toISOString(),
              },
            ],
          },
        };
      }
      throw new Error('This invitation could not be found or is no longer published. Please verify the link shared by the family.');
    }
  },

  submitRsvp: async (
    slug: string,
    payload: {
      guestName: string;
      phone?: string;
      attendanceStatus: 'attending' | 'declined' | 'pending';
      guestCount: number;
      eventResponses: Record<string, boolean>;
      dietaryPreferences?: string;
      message?: string;
    }
  ) => {
    try {
      const rsvp = await submitFirebaseRsvp(slug, payload);
      return { rsvp };
    } catch (err) {
      if (err instanceof Error && err.message.includes('Published invitation not found')) {
        return apiRequest<{
          rsvp: { id: string; guestName: string; attendanceStatus: string; guestCount: number };
        }>(`/api/public/invitations/${encodeURIComponent(slug)}/rsvp`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      throw err;
    }
  },

  // Customer RSVP management
  getInvitationRsvps: async (id: string) => {
    if (activeFirebaseUid) {
      return getFirebaseInvitationRsvps(id);
    }
    return apiRequest<{
      rsvps: RsvpRecord[];
      summary: {
        totalResponses: number;
        confirmedResponses: number;
        confirmedGuests: number;
        declinedResponses: number;
        pendingResponses: number;
        eventCounts: Record<string, number>;
      };
    }>(`/api/invitations/${encodeURIComponent(id)}/rsvps`);
  },

  moderateRsvpWish: async (id: string, wishApproved: boolean, invitationId?: string) => {
    if (activeFirebaseUid && invitationId) {
      return { rsvp: await moderateFirebaseRsvpWish(invitationId, id, wishApproved) };
    }
    return apiRequest<{ rsvp: RsvpRecord }>(`/api/rsvps/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ wishApproved }),
    });
  },

  deleteRsvp: async (id: string, invitationId?: string) => {
    if (activeFirebaseUid && invitationId) {
      await deleteFirebaseRsvp(invitationId, id);
      return { ok: true };
    }
    return apiRequest<{ ok: boolean }>(`/api/rsvps/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  // Payments & orders
  getOrders: async () => {
    if (activeFirebaseUid) {
      return { orders: await listMyFirebaseOrders(activeFirebaseUid) };
    }
    return apiRequest<{ orders: OrderRecord[] }>('/api/orders');
  },

  getPaymentConfig: () =>
    apiRequest<{
      enabled: boolean;
      mode: 'razorpay' | 'setup_required';
      keyId?: string;
      webhookConfigured?: boolean;
      methods?: string[];
    }>('/api/payments/config'),

  createRazorpayOrder: async (payload: {
    invitationId: string;
    templateSlug: string;
    packageTier: PackageTierId;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
  }) => {
    const headers: Record<string, string> = {};
    if (activeFirebaseUid && auth.currentUser) {
      const idToken = await auth.currentUser.getIdToken();
      headers.Authorization = `Bearer ${idToken}`;
    }
    return apiRequest<{
      razorpayOrderId: string;
      razorpayKeyId: string;
      amount: number;
      currency: 'INR';
      packageTier: PackageTierId;
      templateName?: string;
      receipt: string;
    }>('/api/payments/razorpay/order', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
  },

  verifyRazorpayPayment: async (payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    invitationId?: string;
  }) => {
    const headers: Record<string, string> = {};
    if (activeFirebaseUid && auth.currentUser) {
      const idToken = await auth.currentUser.getIdToken();
      headers.Authorization = `Bearer ${idToken}`;
    }
    return apiRequest<{
      verified: boolean;
      gatewayOrderId: string;
      gatewayPaymentId: string;
      invitationId?: string;
      amount?: number;
      currency?: 'INR';
      method?: string;
      paymentStatus?: 'captured' | 'authorized';
      unlockToken?: string;
    }>('/api/payments/razorpay/verify', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
  },

  checkPaymentUnlock: async (invitationId: string, unlockToken: string) => {
    const headers: Record<string, string> = {};
    if (activeFirebaseUid && auth.currentUser) {
      const idToken = await auth.currentUser.getIdToken();
      headers.Authorization = `Bearer ${idToken}`;
    }
    return apiRequest<{
      unlocked: boolean;
      gatewayOrderId?: string;
      gatewayPaymentId?: string;
      amount?: number;
      method?: string;
    }>('/api/payments/razorpay/status', {
      method: 'POST',
      headers,
      body: JSON.stringify({ invitationId, unlockToken }),
    });
  },

  createOrder: async (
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
  ) => {
    if (activeFirebaseUid) {
      const order = await createFirebaseOrder(activeFirebaseUid, invitationId, packageTier, options);
      return { order };
    }
    return apiRequest<{ order: OrderRecord; razorpayKeyId?: string }>('/api/payments/orders', {
      method: 'POST',
      body: JSON.stringify({ invitationId, packageTier }),
    });
  },

  verifyPayment: (payload: {
    orderId: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    testOutcome?: 'success' | 'fail';
  }) =>
    apiRequest<{ order: OrderRecord; invitation: InvitationRecord }>('/api/payments/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Custom Bespoke Enquiries (Always persisted on Firebase Firestore Spark Plan)
  submitEnquiry: async (payload: {
    name: string;
    phone: string;
    email?: string;
    weddingDate?: string;
    serviceType: CustomEnquiryService;
    language: InvitationLanguage;
    preferredTheme?: string;
    budgetRange?: string;
    message: string;
  }) => ({
    enquiry: await submitFirebaseEnquiry(payload),
  }),

  // Customer Ratings & Reviews (Always persisted on Firebase Firestore Spark Plan)
  getRatings: async () => getFirebaseRatings(),

  submitRating: async (payload: {
    name: string;
    city?: string;
    eventType?: string;
    templateName?: string;
    rating: number;
    comment: string;
  }) => submitFirebaseRating(payload),

  // Customer Feedback (Always persisted on Firebase Firestore Spark Plan)
  submitFeedback: async (payload: {
    name?: string;
    email?: string;
    category: FeedbackCategory;
    pageOrTemplate?: string;
    message: string;
  }) => ({
    feedback: await submitFirebaseFeedback(payload),
  }),

  // Admin
  getAdminOverview: async (): Promise<{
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
    databaseEngine: 'mongodb' | 'local' | 'firestore';
  }> => {
    if (activeFirebaseUid) {
      return getFirebaseAdminOverview();
    }
    return apiRequest('/api/admin/overview');
  },

  updateAdminFeedback: async (id: string, status: FeedbackStatus) => {
    if (activeFirebaseUid) {
      return { feedback: await updateFirebaseFeedbackStatus(id, status) };
    }
    return apiRequest<{ feedback: FeedbackRecord }>(`/api/admin/feedback/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  deleteAdminFeedback: async (id: string) => {
    if (activeFirebaseUid) {
      await deleteFirebaseFeedback(id);
      return { ok: true };
    }
    return apiRequest<{ ok: boolean }>(`/api/admin/feedback/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  deleteAdminRating: async (id: string) => {
    if (activeFirebaseUid) {
      await deleteFirebaseRating(id);
      return { ok: true };
    }
    return apiRequest<{ ok: boolean }>(`/api/admin/ratings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  updateAdminEnquiry: async (id: string, status: CustomEnquiryStatus) => {
    if (activeFirebaseUid) {
      return { enquiry: await updateFirebaseEnquiryStatus(id, status) };
    }
    return apiRequest<{ enquiry: CustomEnquiryRecord }>(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  deleteAdminEnquiry: async (id: string) => {
    if (activeFirebaseUid) {
      await deleteFirebaseEnquiry(id);
      return { ok: true };
    }
    return apiRequest<{ ok: boolean }>(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  saveAdminTemplate: async (template: Partial<TemplateConfig>) => {
    if (activeFirebaseUid) {
      return { template: await saveFirebaseTemplateOverride(template) };
    }
    return apiRequest<{ template: TemplateConfig }>('/api/admin/templates', {
      method: 'POST',
      body: JSON.stringify(template),
    });
  },

  deleteAdminTemplate: async (id: string) => {
    if (activeFirebaseUid) {
      await deleteFirebaseTemplateOverride(id);
      return { ok: true };
    }
    return apiRequest<{ ok: boolean }>(`/api/admin/templates/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  updateAdminUser: async (id: string, status: 'active' | 'suspended') => {
    if (activeFirebaseUid) {
      return { user: await updateFirebaseAdminUser(id, status) };
    }
    return apiRequest<{ user: UserProfile }>(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  updateAdminOrder: async (id: string, paymentStatus: OrderRecord['paymentStatus']) => {
    if (activeFirebaseUid) {
      return { order: await updateFirebaseAdminOrder(id, paymentStatus) };
    }
    return apiRequest<{ order: OrderRecord }>(`/api/admin/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ paymentStatus }),
    });
  },

  saveAdminSiteContent: async (content: Partial<SiteContentConfig>) => {
    if (activeFirebaseUid) {
      return { siteContent: await saveFirebaseSiteContent(content) };
    }
    return apiRequest<{ siteContent: SiteContentConfig }>('/api/admin/site-content', {
      method: 'PATCH',
      body: JSON.stringify(content),
    });
  },

  generateAiWeddingCopy: (payload: {
    groomName?: string;
    brideName?: string;
    groomParents?: string;
    brideParents?: string;
    weddingDate?: string;
    venueName?: string;
    language?: InvitationLanguage;
    tone?: 'traditional' | 'royal' | 'modern' | 'poetic';
    notes?: string;
  }) =>
    apiRequest<{
      copy: {
        blessingLine: string;
        greetingHeading: string;
        invitationMessage: string;
        hashtag: string;
        whatsappCaption: string;
      };
    }>('/api/ai/wedding-copy', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  recommendTemplatesWithAi: (query: string) =>
    apiRequest<{
      recommendations: Array<{
        slug: string;
        reason: string;
      }>;
    }>('/api/ai/recommend', {
      method: 'POST',
      body: JSON.stringify({ query }),
    }),

  askAiAssistant: (messages: Array<{ role: 'user' | 'assistant'; text: string }>) =>
    apiRequest<{ reply: string }>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ messages }),
    }),
};
