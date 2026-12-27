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

let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'OmtechoClient',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export const api = {
  // Public config & marketplace
  getSiteContent: () =>
    apiRequest<{
      content: SiteContentConfig;
      packages: PackagePlan[];
      paymentMode: 'razorpay' | 'test';
      adminSetupRequired: boolean;
      databaseEngine: 'mongodb' | 'local';
    }>('/api/site-content'),

  getTemplates: () => apiRequest<{ templates: TemplateConfig[] }>('/api/templates'),

  getTemplate: (slug: string) =>
    apiRequest<{ template: TemplateConfig; demoContent: InvitationContent }>(
      `/api/templates/${encodeURIComponent(slug)}`
    ),

  // Auth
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

  updateProfile: (fullName: string) =>
    apiRequest<{ user: UserProfile }>('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify({ fullName }),
    }),

  claimAdmin: () =>
    apiRequest<{ user: UserProfile }>('/api/auth/claim-admin', {
      method: 'POST',
    }),

  // Uploads
  uploadImage: (dataUrl: string) =>
    apiRequest<{ url: string }>('/api/uploads', {
      method: 'POST',
      body: JSON.stringify({ dataUrl }),
    }),

  // Customer invitations
  getMyInvitations: () =>
    apiRequest<{
      invitations: Array<
        InvitationRecord & { rsvpSummary: { totalResponses: number; confirmedGuests: number } }
      >;
    }>('/api/invitations'),

  createInvitation: (payload: {
    templateSlug: string;
    language: InvitationLanguage;
    brideName?: string;
    groomName?: string;
    weddingDate?: string;
  }) =>
    apiRequest<{ invitation: InvitationRecord }>('/api/invitations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getInvitation: (id: string) =>
    apiRequest<{ invitation: InvitationRecord }>(`/api/invitations/${encodeURIComponent(id)}`),

  updateInvitation: (
    id: string,
    payload: {
      slug?: string;
      language?: InvitationLanguage;
      templateSlug?: string;
      content?: InvitationContent;
      theme?: InvitationThemeConfig;
    }
  ) =>
    apiRequest<{ invitation: InvitationRecord }>(`/api/invitations/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  checkSlug: (slug: string, excludeId?: string) => {
    const qs = new URLSearchParams({ slug });
    if (excludeId) qs.set('excludeId', excludeId);
    return apiRequest<{ available: boolean; slug?: string; reason: string }>(
      `/api/invitations/check-slug?${qs.toString()}`
    );
  },

  publishInvitation: (id: string, action: 'publish' | 'unpublish' = 'publish') =>
    apiRequest<{ invitation: InvitationRecord }>(`/api/invitations/${encodeURIComponent(id)}/publish`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    }),

  deleteInvitation: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/invitations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Public invitation rendering & RSVP
  getPublicInvitation: (slug: string) =>
    apiRequest<{ invitation: PublicInvitationPayload }>(
      `/api/public/invitations/${encodeURIComponent(slug)}`
    ),

  submitRsvp: (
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
  ) =>
    apiRequest<{
      rsvp: { id: string; guestName: string; attendanceStatus: string; guestCount: number };
    }>(`/api/public/invitations/${encodeURIComponent(slug)}/rsvp`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Customer RSVP management
  getInvitationRsvps: (id: string) =>
    apiRequest<{
      rsvps: RsvpRecord[];
      summary: {
        totalResponses: number;
        confirmedResponses: number;
        confirmedGuests: number;
        declinedResponses: number;
        pendingResponses: number;
        eventCounts: Record<string, number>;
      };
    }>(`/api/invitations/${encodeURIComponent(id)}/rsvps`),

  moderateRsvpWish: (id: string, wishApproved: boolean) =>
    apiRequest<{ rsvp: RsvpRecord }>(`/api/rsvps/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ wishApproved }),
    }),

  deleteRsvp: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/rsvps/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Payments & orders
  getOrders: () => apiRequest<{ orders: OrderRecord[] }>('/api/orders'),

  createOrder: (invitationId: string, packageTier: PackageTierId) =>
    apiRequest<{ order: OrderRecord; razorpayKeyId?: string }>('/api/payments/orders', {
      method: 'POST',
      body: JSON.stringify({ invitationId, packageTier }),
    }),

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

  // Custom Bespoke Enquiries
  submitEnquiry: (payload: {
    name: string;
    phone: string;
    email?: string;
    weddingDate?: string;
    serviceType: CustomEnquiryService;
    language: InvitationLanguage;
    preferredTheme?: string;
    budgetRange?: string;
    message: string;
  }) =>
    apiRequest<{ enquiry: CustomEnquiryRecord }>('/api/enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Customer Ratings & Reviews
  getRatings: () =>
    apiRequest<{ ratings: RatingRecord[]; summary: RatingSummary }>('/api/ratings'),

  submitRating: (payload: {
    name: string;
    city?: string;
    eventType?: string;
    templateName?: string;
    rating: number;
    comment: string;
  }) =>
    apiRequest<{ rating: RatingRecord; summary: RatingSummary }>('/api/ratings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Customer Feedback
  submitFeedback: (payload: {
    name?: string;
    email?: string;
    category: FeedbackCategory;
    pageOrTemplate?: string;
    message: string;
  }) =>
    apiRequest<{ feedback: FeedbackRecord }>('/api/feedback', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin
  getAdminOverview: () =>
    apiRequest<{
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
      databaseEngine: 'mongodb' | 'local';
    }>('/api/admin/overview'),

  updateAdminFeedback: (id: string, status: FeedbackStatus) =>
    apiRequest<{ feedback: FeedbackRecord }>(`/api/admin/feedback/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  deleteAdminFeedback: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/feedback/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  deleteAdminRating: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/ratings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  updateAdminEnquiry: (id: string, status: CustomEnquiryStatus) =>
    apiRequest<{ enquiry: CustomEnquiryRecord }>(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  deleteAdminEnquiry: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  saveAdminTemplate: (template: Partial<TemplateConfig>) =>
    apiRequest<{ template: TemplateConfig }>('/api/admin/templates', {
      method: 'POST',
      body: JSON.stringify(template),
    }),

  deleteAdminTemplate: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/templates/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  updateAdminUser: (id: string, status: 'active' | 'suspended') =>
    apiRequest<{ user: UserProfile }>(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  updateAdminOrder: (id: string, paymentStatus: OrderRecord['paymentStatus']) =>
    apiRequest<{ order: OrderRecord }>(`/api/admin/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ paymentStatus }),
    }),

  saveAdminSiteContent: (content: Partial<SiteContentConfig>) =>
    apiRequest<{ siteContent: SiteContentConfig }>('/api/admin/site-content', {
      method: 'PATCH',
      body: JSON.stringify(content),
    }),
};
