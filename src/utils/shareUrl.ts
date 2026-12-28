/**
 * Resolves the canonical public origin for shared wedding invitation links and WhatsApp messages.
 * Set VITE_PUBLIC_SITE_URL in Vercel / production environment variables so links created from
 * preview deployments always point to your live production domain.
 */
export function getPublicSiteOrigin(): string {
  const configured =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_PUBLIC_SITE_URL
      ? String(import.meta.env.VITE_PUBLIC_SITE_URL).trim()
      : '';

  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Ignore invalid env value and fall back to current browser origin
    }
  }

  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }

  return '';
}

export function normalizeInviteSlug(rawSlug?: string): string {
  if (!rawSlug) return '';
  let decoded = rawSlug;
  try {
    decoded = decodeURIComponent(rawSlug);
  } catch {
    decoded = rawSlug;
  }
  return decoded.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
}

export function isValidInviteSlug(slug: string): boolean {
  return /^[a-z0-9-]{2,80}$/.test(slug) && !slug.startsWith('-') && !slug.endsWith('-') && !slug.includes('--');
}

export function getPublicInvitationUrl(slug: string): string {
  const cleanSlug = normalizeInviteSlug(slug);
  const origin = getPublicSiteOrigin();
  if (!cleanSlug) return origin;
  return `${origin}/invite/${encodeURIComponent(cleanSlug)}`;
}
