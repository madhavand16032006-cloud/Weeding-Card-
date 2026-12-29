export type UserRole = 'customer' | 'admin';

export type InvitationLanguage = 'en' | 'ta' | 'hi' | 'te' | 'kn' | 'ml';

export type TemplateCategory =
  | 'Traditional Tamil'
  | 'Royal Heritage'
  | 'Floral & Romantic'
  | 'Modern Minimal'
  | 'Devotional'
  | 'Multi-Faith'
  | 'Storytelling'
  | 'Luxury Evening'
  | 'Editorial Print'
  | 'Destination'
  | 'Coastal Heritage'
  | 'Karaikudi Heritage'
  | 'Grand Interactive'
  | 'Temple Architecture';

export type PackageTierId = 'basic' | 'premium' | 'luxury' | 'custom';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: 'active' | 'suspended';
  emailVerified: boolean;
  createdAt: string;
}

export interface TemplateColorPalette {
  background: string;
  surface: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
}

export interface TemplateConfig {
  id: string;
  slug: string;
  number: string;
  name: string;
  tamilName: string;
  category: TemplateCategory;
  themeTags: string[];
  description: string;
  price: number;
  currency: 'INR';
  tier: PackageTierId;
  artworkUrl?: string;
  previewImageUrl: string;
  palette: TemplateColorPalette;
  headingFont: 'cormorant' | 'cinzel' | 'playfair' | 'lora' | 'tamil';
  bodyFont: 'sans' | 'lora' | 'tamil';
  openingStyle: 'envelope' | 'doors' | 'curtain' | 'bloom' | 'arch' | 'editorial';
  isFeatured: boolean;
  isActive: boolean;
  demoSlug: string;
  createdAt: string;
}

export interface InvitationEvent {
  id: string;
  title: string;
  tamilTitle?: string;
  date: string;
  startTime: string;
  endTime?: string;
  venue: string;
  address: string;
  description: string;
  mapsUrl?: string;
  dressCode?: string;
  sortOrder: number;
}

export interface InvitationPhoto {
  id: string;
  url: string;
  altText: string;
  caption?: string;
  sortOrder: number;
}

export interface StoryMilestone {
  id: string;
  year: string;
  title: string;
  description: string;
}

export type SectionType =
  | 'hero'
  | 'message'
  | 'couple'
  | 'countdown'
  | 'story'
  | 'events'
  | 'gallery'
  | 'venue'
  | 'rsvp'
  | 'wishes';

export interface InvitationSectionConfig {
  type: SectionType;
  label: string;
  enabled: boolean;
  sortOrder: number;
}

export interface InvitationContent {
  brideName: string;
  brideParents: string;
  bridePhotoUrl?: string;
  groomName: string;
  groomParents: string;
  groomPhotoUrl?: string;
  couplePhotoUrl?: string;
  monogram: string;
  blessingLine: string;
  greetingHeading: string;
  invitationMessage: string;
  weddingDate: string;
  weddingTime: string;
  muhurthamNote?: string;
  venueName: string;
  venueAddress: string;
  venueMapsUrl: string;
  hashtag?: string;
  musicUrl?: string;
  musicLabel?: string;
  showCountdown: boolean;
  allowRsvp: boolean;
  rsvpDeadline?: string;
  askDietary: boolean;
  events: InvitationEvent[];
  photos: InvitationPhoto[];
  milestones: StoryMilestone[];
  sections: InvitationSectionConfig[];
}

export interface InvitationThemeConfig {
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  headingFont: 'cormorant' | 'cinzel' | 'playfair' | 'lora' | 'tamil';
  bodyFont: 'sans' | 'lora' | 'tamil';
}

export interface InvitationRecord {
  id: string;
  userId: string;
  templateId: string;
  templateSlug: string;
  slug: string;
  language: InvitationLanguage;
  status: 'draft' | 'published' | 'unpublished';
  isPaid: boolean;
  packageTier: PackageTierId;
  content: InvitationContent;
  theme: InvitationThemeConfig;
  views: number;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicInvitationPayload {
  id: string;
  slug: string;
  templateSlug: string;
  language: InvitationLanguage;
  status: 'published';
  content: InvitationContent;
  theme: InvitationThemeConfig;
  publishedAt?: string;
  template: Pick<
    TemplateConfig,
    'id' | 'slug' | 'name' | 'tamilName' | 'palette' | 'headingFont' | 'bodyFont' | 'openingStyle' | 'artworkUrl' | 'category'
  >;
  publicWishes: Array<{
    id: string;
    guestName: string;
    message: string;
    createdAt: string;
  }>;
}

export type AttendanceStatus = 'attending' | 'declined' | 'pending';

export interface RsvpRecord {
  id: string;
  invitationId: string;
  invitationSlug: string;
  guestName: string;
  phone?: string;
  attendanceStatus: AttendanceStatus;
  guestCount: number;
  eventResponses: Record<string, boolean>;
  dietaryPreferences?: string;
  message?: string;
  wishApproved: boolean;
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  userId: string;
  userEmail: string;
  invitationId: string;
  invitationSlug: string;
  templateSlug: string;
  templateName?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  packageTier: PackageTierId;
  amount: number;
  currency: 'INR';
  paymentStatus: 'created' | 'paid' | 'failed' | 'refunded';
  paymentMode: 'razorpay' | 'test';
  paymentMethod?: string;
  failureReason?: string;
  gatewayOrderId: string;
  gatewayPaymentId?: string;
  createdAt: string;
  paidAt?: string;
}

export interface PackagePlan {
  id: PackageTierId;
  name: string;
  audience: string;
  price: number;
  currency: 'INR';
  features: string[];
  limits: {
    maxEvents: number;
    maxPhotos: number;
    customSlug: boolean;
    music: boolean;
    removeWatermark: boolean;
    analytics: boolean;
  };
  highlighted?: boolean;
}

export interface SiteContentConfig {
  heroTitle: string;
  heroSubtitle: string;
  heroAnnouncement: string;
  testimonials: Array<{
    id: string;
    name: string;
    city: string;
    event: string;
    quote: string;
  }>;
  faqs: Array<{
    id: string;
    question: string;
    answer: string;
  }>;
}

export type CustomEnquiryService =
  | 'Custom Wedding Card'
  | 'Full Wedding Website'
  | 'Card + Website Suite';

export type CustomEnquiryStatus = 'new' | 'contacted' | 'completed';

export interface CustomEnquiryRecord {
  id: string;
  referenceCode: string;
  name: string;
  phone: string;
  email?: string;
  weddingDate?: string;
  serviceType: CustomEnquiryService;
  language: InvitationLanguage;
  preferredTheme?: string;
  budgetRange?: string;
  message: string;
  status: CustomEnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface RatingRecord {
  id: string;
  name: string;
  city?: string;
  eventType?: string;
  templateName?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface RatingSummary {
  average: number;
  total: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export type FeedbackCategory =
  | 'New Feature Idea'
  | 'Template Design'
  | 'Colour & Motion'
  | 'Bug Report'
  | 'General Feedback';

export type FeedbackStatus = 'new' | 'reviewed' | 'resolved';

export interface FeedbackRecord {
  id: string;
  referenceCode: string;
  name?: string;
  email?: string;
  category: FeedbackCategory;
  pageOrTemplate?: string;
  message: string;
  status: FeedbackStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOverviewStats {
  totalUsers: number;
  totalInvitations: number;
  publishedInvitations: number;
  draftInvitations: number;
  totalOrders: number;
  paidOrders: number;
  totalRevenue: number;
  totalRsvps: number;
  totalEnquiries?: number;
  totalRatings?: number;
  totalFeedback?: number;
  conversionRate: number;
  templatePopularity: Array<{
    slug: string;
    name: string;
    invitations: number;
    revenue: number;
  }>;
  dailyActivity: Array<{
    date: string;
    registrations: number;
    invitations: number;
    orders: number;
  }>;
}
