import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Lock,
  MessageCircle,
  Pencil,
  QrCode,
  Users,
} from 'lucide-react';
import { QrCodeCard } from '../components/QrCodeCard.tsx';
import { TEMPLATES_SEED, isFreeTemplateSlug } from '../config/templates.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../services/api.ts';
import type { InvitationRecord, TemplateConfig } from '../types/index.ts';
import { buildWhatsappShareUrl, formatINR, formatReadableDate } from '../utils/format.ts';
import { getPublicInvitationUrl } from '../utils/shareUrl.ts';

export function ShareLinkQrPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [templates, setTemplates] = useState<TemplateConfig[]>(TEMPLATES_SEED);
  const [invitation, setInvitation] = useState<InvitationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate(`/auth?next=${encodeURIComponent(`/share/${id || ''}`)}`, { replace: true });
    }
  }, [authLoading, user, navigate, id]);

  useEffect(() => {
    api.getTemplates().then((r) => setTemplates(r.templates)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!id || !user) return;
    setLoading(true);
    setError('');
    api
      .getInvitation(id)
      .then((res) => setInvitation(res.invitation))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load invitation.'))
      .finally(() => setLoading(false));
  }, [id, user]);

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F4EC]">
        <p className="font-editorial text-3xl text-[#171717]">Preparing your Link &amp; QR...</p>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F4EC] px-6 text-center">
        <h1 className="font-editorial text-3xl text-[#171717]">Invitation unavailable</h1>
        <p className="mt-2 text-sm text-[#171717]/65">{error || 'Invitation not found.'}</p>
        <Link to="/dashboard" className="mt-6 bg-[#171717] px-6 py-2.5 text-xs font-medium text-[#F8F4EC]">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const activeTemplate =
    templates.find((t) => t.slug === invitation.templateSlug) || templates[0];
  const isFree = isFreeTemplateSlug(invitation.templateSlug);
  const isUnlocked = isFree || invitation.isPaid || user?.role === 'admin';

  // Strictly lock Link & QR page before payment on templates 06-50
  if (!isUnlocked) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F4EC] px-6 text-center text-[#171717]">
        <div className="max-w-md border border-[#D8B878]/60 bg-white p-8">
          <Lock className="mx-auto h-8 w-8 text-[#702C38]" />
          <h1 className="font-editorial mt-4 text-3xl font-medium">Link &amp; QR Locked</h1>
          <p className="mt-2 text-xs leading-relaxed text-[#171717]/70">
            Complete payment for <strong>{activeTemplate.name}</strong> ({formatINR(activeTemplate.price || 499)}) to unlock your shareable invitation link and printable QR code card.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              to={`/checkout/${invitation.id}`}
              className="bg-[#702C38] px-5 py-2.5 text-xs font-semibold text-[#F8F4EC] hover:bg-[#521E28]"
            >
              Go to Preview &amp; Payment
            </Link>
            <Link
              to={`/editor/${invitation.id}`}
              className="border border-[#171717]/20 px-5 py-2.5 text-xs font-medium hover:border-[#171717]"
            >
              Back to Customize
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const liveUrl = getPublicInvitationUrl(invitation.slug);
  const whatsappUrl = buildWhatsappShareUrl(
    liveUrl,
    invitation.content.brideName,
    invitation.content.groomName,
    invitation.content.weddingDate
  );

  return (
    <div className="min-h-screen bg-[#F8F4EC] text-[#171717]">
      <header className="border-b border-[#171717]/12 bg-white">
        <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between gap-4 px-4 lg:px-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717]/70 hover:text-[#171717]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            My Invitations
          </Link>
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2A5842]">
            Step 3 of 3
          </span>
        </div>

        <div className="grid grid-cols-3 border-t border-[#171717]/10 bg-[#F8F4EC]/60 text-[11px]">
          <Link
            to={`/editor/${invitation.id}`}
            className="flex items-center justify-center gap-1.5 border-r border-[#171717]/10 px-2 py-2.5 font-medium text-[#2A5842] hover:bg-white"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>1. Customize</span>
          </Link>
          <Link
            to={`/checkout/${invitation.id}`}
            className="flex items-center justify-center gap-1.5 border-r border-[#171717]/10 px-2 py-2.5 font-medium text-[#2A5842] hover:bg-white"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>2. Preview &amp; Payment</span>
          </Link>
          <div className="flex items-center justify-center gap-1.5 bg-[#2A5842]/10 px-2 py-2.5 font-semibold text-[#2A5842]">
            <QrCode className="h-3.5 w-3.5 shrink-0" />
            <span>3. Link &amp; QR</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1040px] px-4 py-10 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2A5842]">
            Ready to Share
          </p>
          <h1 className="font-editorial mt-2 text-4xl font-medium sm:text-5xl">
            {invitation.content.groomName} &amp; {invitation.content.brideName}
          </h1>
          <p className="mt-2 text-sm text-[#171717]/68">
            {activeTemplate.name} (#{activeTemplate.number}) · Share your live link or download your printable wedding QR card.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-[1.25fr_0.95fr]">
          {/* Share Link Card */}
          <section className="flex flex-col justify-between border border-[#171717]/12 bg-white p-6 sm:p-8">
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#702C38]">
                  Live Invitation Link
                </p>
                <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    readOnly
                    value={liveUrl}
                    aria-label="Live invitation URL"
                    className="w-full border border-[#171717]/20 bg-[#F8F4EC]/50 px-3.5 py-2.5 font-mono text-xs text-[#171717]"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(liveUrl);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1800);
                    }}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 bg-[#171717] px-5 py-2.5 text-xs font-semibold text-[#F8F4EC] hover:bg-[#702C38]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy Link'}
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#702C38] px-5 py-3 text-xs font-semibold text-[#F8F4EC] hover:bg-[#521E28]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Share on WhatsApp
                </a>
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 border border-[#171717]/20 px-5 py-3 text-xs font-semibold text-[#171717] hover:border-[#171717]"
                >
                  Open Live Website
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>

              {invitation.status !== 'published' && (
                <div className="border border-[#D8B878]/70 bg-[#FFF9EC] px-4 py-3 text-xs text-[#5F4121]">
                  Your invitation is currently <strong>{invitation.status}</strong>. Click <strong>Publish Live</strong> in the editor so guests can open this link.
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-wrap gap-2.5 border-t border-[#171717]/10 pt-5">
              <Link
                to={`/rsvp/${invitation.id}`}
                className="inline-flex items-center gap-1.5 border border-[#171717]/20 px-4 py-2 text-xs font-medium text-[#171717] hover:border-[#171717]"
              >
                <Users className="h-3.5 w-3.5" />
                Manage RSVPs
              </Link>
              <Link
                to={`/editor/${invitation.id}`}
                className="inline-flex items-center gap-1.5 border border-[#171717]/20 px-4 py-2 text-xs font-medium text-[#171717] hover:border-[#171717]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Details
              </Link>
            </div>
          </section>

          {/* Downloadable QR Card */}
          <section>
            <QrCodeCard
              url={liveUrl}
              coupleLabel={`${invitation.content.groomName.split(' ')[0]} & ${invitation.content.brideName.split(' ')[0]}`}
              dateLabel={formatReadableDate(invitation.content.weddingDate)}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
