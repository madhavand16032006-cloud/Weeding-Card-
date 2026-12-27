import { useState } from 'react';
import { Check, ExternalLink, Moon, Share2, Sparkles, Star } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const STAR_COORDS = [
  { x: 18, y: 38 },
  { x: 50, y: 24 },
  { x: 80, y: 42 },
  { x: 35, y: 72 },
  { x: 68, y: 70 },
];

export default function CelestialObservatoryTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [selectedEventIdx, setSelectedEventIdx] = useState(0);
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const activeEvent = content.events[selectedEventIdx] || content.events[0];

  return (
    <div className="min-h-screen bg-[#090F1D] text-[#F1ECE0] font-sans">
      {/* Midnight Observatory Dome Header */}
      <header className="relative overflow-hidden border-b border-[#E5C989]/20 py-14 sm:py-20 px-6">
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              'radial-gradient(1px 1px at 14% 22%, #fff, transparent), radial-gradient(1px 1px at 32% 68%, #E5C989, transparent), radial-gradient(1.5px 1.5px at 78% 18%, #fff, transparent), radial-gradient(1px 1px at 88% 58%, #E5C989, transparent), radial-gradient(1px 1px at 56% 42%, #fff, transparent)',
          }}
        />
        <div className="relative mx-auto max-w-[1160px] text-center">
          <div className="inline-flex items-center gap-2 text-xs tracking-[0.26em] uppercase text-[#E5C989]">
            <Moon className="h-3.5 w-3.5" />
            <span>{template.tamilName} · Written in the Stars</span>
          </div>

          <h1 className="font-editorial mt-5 text-[clamp(2.6rem,5.2vw,4.8rem)] font-medium leading-[1.04] text-balance">
            {content.groomName} <span className="italic text-[#E5C989]">&amp;</span> {content.brideName}
          </h1>

          <p className="mt-4 max-w-xl mx-auto text-sm leading-relaxed text-[#F1ECE0]/75">
            {formatReadableDate(content.weddingDate)} · {content.weddingTime} · {content.venueName}
          </p>

          {/* Concentric Orbital Countdown */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
            {[
              { label: 'Days', v: countdown.days },
              { label: 'Hours', v: countdown.hours },
              { label: 'Minutes', v: countdown.minutes },
              { label: 'Seconds', v: countdown.seconds },
            ].map((orb) => (
              <div
                key={orb.label}
                className="flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#E5C989]/40 bg-[#10192D]/80"
              >
                <span className="font-editorial text-3xl font-medium tabular-nums text-[#E5C989]">
                  {String(orb.v).padStart(2, '0')}
                </span>
                <span className="text-[10px] uppercase tracking-[0.16em] text-[#F1ECE0]/65">
                  {orb.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-6 py-16 space-y-20">
        {/* Interactive Constellation Event Star Map */}
        <section className="grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 border border-[#E5C989]/25 bg-[#0D1528] p-5 sm:p-7">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs tracking-[0.2em] uppercase text-[#E5C989]">
                Constellation Map · Select a Star
              </p>
              <Sparkles className="h-4 w-4 text-[#E5C989]" />
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#E5C989]/15 bg-[#070C17]">
              <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none">
                <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(229,201,137,0.14)" strokeWidth="0.3" />
                <circle cx="50" cy="50" r="24" fill="none" stroke="rgba(229,201,137,0.14)" strokeWidth="0.3" />
                {content.events.map((_, idx) => {
                  if (idx === content.events.length - 1) return null;
                  const a = STAR_COORDS[idx % STAR_COORDS.length];
                  const b = STAR_COORDS[(idx + 1) % STAR_COORDS.length];
                  return (
                    <line
                      key={idx}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="rgba(229,201,137,0.45)"
                      strokeWidth="0.35"
                      strokeDasharray="1.5 1.5"
                    />
                  );
                })}
              </svg>

              {content.events.map((ev, idx) => {
                const pos = STAR_COORDS[idx % STAR_COORDS.length];
                const active = idx === selectedEventIdx;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedEventIdx(idx)}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 transition-transform ${
                      active ? 'scale-110' : 'hover:scale-105'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full border ${
                        active
                          ? 'border-[#E5C989] bg-[#E5C989] text-[#090F1D]'
                          : 'border-[#E5C989]/60 bg-[#0D1528] text-[#E5C989]'
                      }`}
                    >
                      <Star className="h-4 w-4" />
                    </span>
                    <span className="whitespace-nowrap text-[11px] font-medium bg-[#090F1D]/90 px-2 py-0.5 text-[#F1ECE0]">
                      {ev.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Star Details */}
          <div className="lg:col-span-5 space-y-5 border border-[#E5C989]/25 bg-[#10192D] p-8">
            {activeEvent && (
              <>
                <p className="text-xs tracking-[0.2em] uppercase text-[#E5C989]">
                  Star 0{selectedEventIdx + 1} · {formatShortDate(activeEvent.date)}
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-medium">{activeEvent.title}</h2>
                {activeEvent.tamilTitle && (
                  <p className="font-tamil-script text-sm text-[#E5C989]/90">{activeEvent.tamilTitle}</p>
                )}
                <p className="text-sm leading-relaxed text-[#F1ECE0]/80">{activeEvent.description}</p>
                <div className="border-t border-[#E5C989]/20 pt-4 text-sm space-y-1">
                  <p className="font-medium tabular-nums">{activeEvent.startTime}</p>
                  <p className="text-[#F1ECE0]/85">{activeEvent.venue}</p>
                  <p className="text-xs text-[#F1ECE0]/60">{activeEvent.address}</p>
                </div>
                {safeExternalHref(activeEvent.mapsUrl) && (
                  <a
                    href={safeExternalHref(activeEvent.mapsUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-[#E5C989] px-5 py-2.5 text-xs font-medium text-[#E5C989] hover:bg-[#E5C989] hover:text-[#090F1D] transition-colors"
                  >
                    Navigate to Venue
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </>
            )}
          </div>
        </section>

        {/* Two Families & Orbit Story */}
        <section className="grid gap-10 lg:grid-cols-12 border-t border-[#E5C989]/15 pt-14">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-editorial text-3xl font-medium">Two Orbits United</h2>
            <p className="text-sm leading-relaxed text-[#F1ECE0]/75">{content.invitationMessage}</p>
            <div className="space-y-4 border-t border-[#E5C989]/20 pt-5">
              <div>
                <p className="font-editorial text-2xl text-[#E5C989]">{content.brideName}</p>
                <p className="text-xs text-[#F1ECE0]/70">{content.brideParents}</p>
              </div>
              <div>
                <p className="font-editorial text-2xl text-[#E5C989]">{content.groomName}</p>
                <p className="text-xs text-[#F1ECE0]/70">{content.groomParents}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid gap-5 sm:grid-cols-3">
            {content.milestones.map((ms) => (
              <div key={ms.id} className="border border-[#E5C989]/20 bg-[#10192D]/60 p-6">
                <p className="font-mono text-xs text-[#E5C989] tabular-nums">{ms.year}</p>
                <h3 className="font-editorial mt-2 text-2xl font-medium">{ms.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#F1ECE0]/72">{ms.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Telescope Circular-Framed Gallery */}
        <section className="grid gap-8 sm:grid-cols-2 border-t border-[#E5C989]/15 pt-14">
          {content.photos.map((photo) => (
            <figure key={photo.id} className="text-center">
              <div className="mx-auto aspect-[4/3] overflow-hidden rounded-full border-2 border-[#E5C989]/40 p-2">
                <SafeImage
                  src={photo.url}
                  alt={photo.altText}
                  className="h-full w-full rounded-full object-cover"
                  fallbackTitle={photo.caption || content.monogram}
                />
              </div>
              {photo.caption && (
                <figcaption className="mt-3 text-xs text-[#F1ECE0]/70">{photo.caption}</figcaption>
              )}
            </figure>
          ))}
        </section>

        {publicWishes.length > 0 && (
          <section className="border-t border-[#E5C989]/15 pt-14">
            <h2 className="font-editorial text-3xl text-center font-medium">Constellation of Wishes</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {publicWishes.map((w) => (
                <blockquote key={w.id} className="border border-[#E5C989]/20 bg-[#10192D]/60 p-6">
                  <p className="font-editorial text-lg italic">“{w.message}”</p>
                  <footer className="mt-3 text-xs text-[#E5C989]">— {w.guestName}</footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {/* Guest Star Log RSVP */}
        <section className="mx-auto max-w-2xl border border-[#E5C989]/35 bg-[#10192D] p-8 sm:p-10">
          <p className="text-center text-xs tracking-[0.22em] uppercase text-[#E5C989]">
            Observatory Guest Log
          </p>
          <h2 className="font-editorial mt-2 text-center text-4xl font-medium">Add Your Star to Our Sky</h2>

          {rsvp.submitted ? (
            <div className="mt-6 text-center py-6">
              <Check className="mx-auto h-8 w-8 text-[#E5C989]" />
              <p className="mt-3 text-sm">Thank you, {rsvp.guestName}. Your presence lights up our celebration.</p>
            </div>
          ) : (
            <form onSubmit={rsvp.submit} className="mt-6 space-y-4">
              {rsvp.error && (
                <p className="text-xs text-red-100 border border-red-400/60 bg-red-950/60 px-3 py-2" role="alert">
                  {rsvp.error}
                </p>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={rsvp.guestName}
                  onChange={(e) => rsvp.setGuestName(e.target.value)}
                  placeholder="Your name *"
                  className="w-full border border-[#E5C989]/30 bg-[#090F1D] px-4 py-3 text-sm text-white placeholder:text-[#F1ECE0]/45 focus:border-[#E5C989] focus:outline-none"
                />
                <input
                  type="tel"
                  value={rsvp.phone}
                  onChange={(e) => rsvp.setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp"
                  className="w-full border border-[#E5C989]/30 bg-[#090F1D] px-4 py-3 text-sm text-white placeholder:text-[#F1ECE0]/45 focus:border-[#E5C989] focus:outline-none"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <select
                  value={rsvp.status}
                  onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                  className="w-full border border-[#E5C989]/30 bg-[#090F1D] px-4 py-3 text-sm text-white focus:outline-none"
                >
                  <option value="attending">Joining Under the Stars</option>
                  <option value="declined">Sending Warm Wishes</option>
                </select>
                {rsvp.status === 'attending' && (
                  <select
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    className="w-full border border-[#E5C989]/30 bg-[#090F1D] px-4 py-3 text-sm text-white tabular-nums focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <textarea
                rows={3}
                value={rsvp.message}
                onChange={(e) => rsvp.setMessage(e.target.value)}
                placeholder="Write a blessing for the couple..."
                className="w-full border border-[#E5C989]/30 bg-[#090F1D] px-4 py-3 text-sm text-white placeholder:text-[#F1ECE0]/45 focus:outline-none"
              />
              <button
                type="submit"
                disabled={rsvp.submitting}
                className="w-full bg-[#E5C989] py-3.5 text-xs font-semibold uppercase tracking-wider text-[#090F1D] hover:bg-[#f0d89f] transition-colors disabled:opacity-60"
              >
                {rsvp.submitting ? 'Logging...' : 'Confirm Attendance'}
              </button>
            </form>
          )}
        </section>
      </main>

      <footer className="border-t border-[#E5C989]/15 py-8 px-6 text-center">
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-[#E5C989] hover:underline underline-offset-4"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share This Star Map on WhatsApp
        </a>
      </footer>
    </div>
  );
}
