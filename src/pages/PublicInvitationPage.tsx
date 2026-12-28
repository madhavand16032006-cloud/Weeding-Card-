import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api.ts';
import { TemplateRenderer } from '../templates/TemplateRenderer.tsx';
import type { PublicInvitationPayload } from '../types/index.ts';
import { formatReadableDate } from '../utils/format.ts';
import { getPublicInvitationUrl, isValidInviteSlug, normalizeInviteSlug } from '../utils/shareUrl.ts';

export function PublicInvitationPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<PublicInvitationPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cleanSlug = normalizeInviteSlug(slug);
    if (!cleanSlug || !isValidInviteSlug(cleanSlug)) {
      setData(null);
      setError('This invitation link appears to be incomplete or invalid. Please verify the URL shared by the family.');
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError('');
    setData(null);

    api
      .getPublicInvitation(cleanSlug)
      .then((res) => {
        if (!active) return;
        setData(res.invitation);
        const title = `${res.invitation.content.groomName} & ${res.invitation.content.brideName} — Wedding Invitation`;
        document.title = title;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) {
          metaDesc.setAttribute(
            'content',
            `You are warmly invited to the wedding of ${res.invitation.content.groomName} & ${res.invitation.content.brideName} on ${formatReadableDate(res.invitation.content.weddingDate)} at ${res.invitation.content.venueName}.`
          );
        }
        const canonicalHref = getPublicInvitationUrl(res.invitation.slug);
        const ogUrl = document.querySelector('meta[property="og:url"]');
        if (ogUrl) {
          ogUrl.setAttribute('content', canonicalHref);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Invitation not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      document.title = 'Omtecho Wedding Cards — Make Your Moment Timeless';
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F4EC] px-6 text-center">
        <p className="font-editorial text-3xl text-[#171717]">Preparing your invitation...</p>
        <p className="mt-2 text-xs tracking-[0.2em] uppercase text-[#702C38]">
          Omtecho Wedding Cards
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F4EC] px-6 text-center">
        <p className="text-xs tracking-[0.22em] uppercase text-[#702C38]">
          {error.toLowerCase().includes('locked until payment') ? 'Payment Required' : 'Invitation Unavailable'}
        </p>
        <h1 className="font-editorial mt-3 text-4xl font-medium text-[#171717] sm:text-5xl">
          {error.toLowerCase().includes('locked until payment')
            ? 'This invitation link is locked'
            : 'This invitation could not be found'}
        </h1>
        <p className="mt-3 max-w-md text-sm text-[#171717]/70">
          {error || 'The link may be unpublished or mistyped. Please verify the address shared by the family.'}
        </p>
        <Link
          to="/"
          className="mt-8 bg-[#171717] px-6 py-3 text-xs font-medium tracking-wider uppercase text-[#F8F4EC] hover:bg-[#702C38]"
        >
          Visit Omtecho Wedding Cards
        </Link>
      </div>
    );
  }

  return (
    <TemplateRenderer
      template={data.template}
      content={data.content}
      theme={data.theme}
      language={data.language}
      publicWishes={data.publicWishes}
      invitationSlug={data.slug}
      mode="live"
    />
  );
}
