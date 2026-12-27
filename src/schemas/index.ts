import { z } from 'zod';

const safeUrlSchema = z
  .string()
  .trim()
  .max(600)
  .optional()
  .refine((val) => {
    if (!val) return true;
    if (val.startsWith('/')) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'URL must start with https://, http://, or /');

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(80),
  email: z.string().trim().email('Enter a valid email address').max(120),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Slug must be at least 3 characters')
  .max(64, 'Slug must be 64 characters or fewer')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only');

export const eventSchema = z.object({
  id: z.string().min(1).max(60),
  title: z.string().trim().min(1, 'Event title is required').max(80),
  tamilTitle: z.string().trim().max(120).optional(),
  date: z.string().trim().min(1, 'Event date is required').max(40),
  startTime: z.string().trim().min(1, 'Start time is required').max(40),
  endTime: z.string().trim().max(40).optional(),
  venue: z.string().trim().min(1, 'Venue is required').max(120),
  address: z.string().trim().max(260),
  description: z.string().trim().max(500),
  mapsUrl: safeUrlSchema,
  dressCode: z.string().trim().max(100).optional(),
  sortOrder: z.number().int().min(0).max(100),
});

export const photoSchema = z.object({
  id: z.string().min(1).max(60),
  url: z.string().trim().min(1).max(600),
  altText: z.string().trim().max(140),
  caption: z.string().trim().max(180).optional(),
  sortOrder: z.number().int().min(0).max(100),
});

export const milestoneSchema = z.object({
  id: z.string().min(1).max(60),
  year: z.string().trim().max(20),
  title: z.string().trim().max(80),
  description: z.string().trim().max(320),
});

export const sectionConfigSchema = z.object({
  type: z.enum(['hero', 'message', 'couple', 'countdown', 'story', 'events', 'gallery', 'venue', 'rsvp', 'wishes']),
  label: z.string().trim().max(40),
  enabled: z.boolean(),
  sortOrder: z.number().int().min(0).max(50),
});

export const invitationContentSchema = z.object({
  brideName: z.string().trim().min(1, 'Bride name is required').max(80),
  brideParents: z.string().trim().max(160),
  bridePhotoUrl: safeUrlSchema,
  groomName: z.string().trim().min(1, 'Groom name is required').max(80),
  groomParents: z.string().trim().max(160),
  groomPhotoUrl: safeUrlSchema,
  couplePhotoUrl: safeUrlSchema,
  monogram: z.string().trim().max(8),
  blessingLine: z.string().trim().max(160),
  greetingHeading: z.string().trim().max(140),
  invitationMessage: z.string().trim().max(1000),
  weddingDate: z.string().trim().min(1).max(40),
  weddingTime: z.string().trim().max(60),
  muhurthamNote: z.string().trim().max(160).optional(),
  venueName: z.string().trim().max(160),
  venueAddress: z.string().trim().max(280),
  venueMapsUrl: safeUrlSchema.transform((v) => v ?? ''),
  hashtag: z.string().trim().max(60).optional(),
  musicUrl: safeUrlSchema,
  musicLabel: z.string().trim().max(80).optional(),
  showCountdown: z.boolean(),
  allowRsvp: z.boolean(),
  rsvpDeadline: z.string().trim().max(40).optional(),
  askDietary: z.boolean(),
  events: z.array(eventSchema).max(12),
  photos: z.array(photoSchema).max(20),
  milestones: z.array(milestoneSchema).max(12),
  sections: z.array(sectionConfigSchema).max(15),
});

export const invitationThemeSchema = z.object({
  backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  textColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  headingFont: z.enum(['cormorant', 'cinzel', 'playfair', 'lora', 'tamil']),
  bodyFont: z.enum(['sans', 'lora', 'tamil']),
});

export const createInvitationSchema = z.object({
  templateSlug: z.string().trim().min(1).max(80),
  language: z.enum(['en', 'ta', 'hi', 'te', 'kn', 'ml']).default('en'),
  brideName: z.string().trim().min(1).max(80).optional(),
  groomName: z.string().trim().min(1).max(80).optional(),
  weddingDate: z.string().trim().max(40).optional(),
});

export const updateInvitationSchema = z.object({
  slug: slugSchema.optional(),
  language: z.enum(['en', 'ta', 'hi', 'te', 'kn', 'ml']).optional(),
  templateSlug: z.string().trim().min(1).max(80).optional(),
  content: invitationContentSchema.optional(),
  theme: invitationThemeSchema.optional(),
});

export const rsvpSubmissionSchema = z.object({
  guestName: z.string().trim().min(2, 'Please enter your name').max(80),
  phone: z
    .string()
    .trim()
    .max(20)
    .optional()
    .refine((v) => !v || /^[+\d\s()-]{7,20}$/.test(v), 'Enter a valid phone number'),
  attendanceStatus: z.enum(['attending', 'declined', 'pending']),
  guestCount: z.number().int().min(1, 'At least 1 guest').max(20, 'Maximum 20 guests per RSVP'),
  eventResponses: z.record(z.string(), z.boolean()).default({}),
  dietaryPreferences: z.string().trim().max(120).optional(),
  message: z.string().trim().max(500).optional(),
});

export const createOrderSchema = z.object({
  invitationId: z.string().trim().min(1).max(80),
  packageTier: z.enum(['basic', 'premium', 'luxury', 'custom']),
});
