import { useState } from 'react';
import { Check, Compass, ExternalLink, Layers, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function ArchitectBlueprintTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [layers, setLayers] = useState({
    schedule: true,
    story: true,
    gallery: true,
    wishes: true,
  });
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const toggleLayer = (key: keyof typeof layers) =>
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div
      className="min-h-screen bg-[#133658] text-[#EEF5FC] font-sans"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(238,245,252,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(238,245,252,0.08) 1px, transparent 1px)',
        backgroundSize: '36px 36px',
      }}
    >
      <div className="mx-auto max-w-[1280px] px-5 py-8 lg:px-10 lg:py-12">
        {/* Outer Drafting Border Sheet */}
        <div className="border-2 border-[#EEF5FC]/70 p-6 sm:p-10 space-y-12">
          {/* Title Block Header */}
          <header className="grid gap-6 border-b border-[#EEF5FC]/40 pb-8 lg:grid-cols-12 items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#B5D6F4]">
                Architectural Drawing Sheet A-01 · {template.tamilName}
              </p>
              <h1 className="font-editorial mt-3 text-[clamp(2.6rem,4.8vw,4.5rem)] font-medium leading-[1.04] text-balance">
                {content.groomName} &amp; {content.brideName}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#EEF5FC]/80">
                {content.invitationMessage}
              </p>
            </div>

            {/* Technical Title Block */}
            <div className="lg:col-span-4 border border-[#EEF5FC]/50 bg-[#0F2B47]/80 p-5 font-mono text-xs space-y-2.5">
              <div className="flex justify-between border-b border-[#EEF5FC]/20 pb-2">
                <span className="text-[#B5D6F4]">PROJECT</span>
                <span>UNION {content.monogram}</span>
              </div>
              <div className="flex justify-between border-b border-[#EEF5FC]/20 pb-2">
                <span className="text-[#B5D6F4]">DATE</span>
                <span className="tabular-nums">{formatShortDate(content.weddingDate)}</span>
              </div>
              <div className="flex justify-between border-b border-[#EEF5FC]/20 pb-2">
                <span className="text-[#B5D6F4]">TIME</span>
                <span className="tabular-nums">{content.weddingTime}</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="flex items-center gap-1.5 text-[#B5D6F4]">
                  <Compass className="h-3.5 w-3.5" />
                  SITE
                </span>
                <span className="truncate max-w-[180px] text-right">{content.venueName}</span>
              </div>
            </div>
          </header>

          {/* Scale-Bar Countdown + Interactive Layer Toggle Toolbar */}
          <section className="flex flex-col gap-6 border-b border-[#EEF5FC]/30 pb-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-6 font-mono">
              {[
                { label: 'DAYS', v: countdown.days },
                { label: 'HRS', v: countdown.hours },
                { label: 'MIN', v: countdown.minutes },
                { label: 'SEC', v: countdown.seconds },
              ].map((item) => (
                <div key={item.label} className="border-r border-[#EEF5FC]/20 pr-6 last:border-r-0">
                  <p className="text-2xl sm:text-3xl font-semibold tabular-nums text-white">
                    {String(item.v).padStart(2, '0')}
                  </p>
                  <p className="text-[10px] tracking-[0.18em] text-[#B5D6F4]">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#B5D6F4] mr-1">
                <Layers className="h-3.5 w-3.5" />
                Layers:
              </span>
              {([
                { key: 'schedule', label: 'Events' },
                { key: 'story', label: 'Dimensions' },
                { key: 'gallery', label: 'Elevations' },
                { key: 'wishes', label: 'Notes' },
              ] as const).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleLayer(item.key)}
                  className={`border px-3 py-1.5 font-mono text-xs transition-colors ${
                    layers[item.key]
                      ? 'border-white bg-white text-[#133658] font-semibold'
                      : 'border-[#EEF5FC]/35 text-[#EEF5FC]/70 hover:border-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </section>

          {/* Elevation SVG Diagram + Family Specs */}
          <section className="grid gap-8 lg:grid-cols-12 items-center border-b border-[#EEF5FC]/30 pb-12">
            <div className="lg:col-span-5 flex items-center justify-center border border-[#EEF5FC]/30 bg-[#0F2B47]/60 p-8">
              <svg viewBox="0 0 280 180" className="w-full max-w-[280px]" aria-label="Architectural mandapam elevation drawing">
                <rect x="20" y="148" width="240" height="2" fill="#EEF5FC" />
                <line x1="20" y1="162" x2="260" y2="162" stroke="#B5D6F4" strokeDasharray="4 4" />
                <rect x="44" y="64" width="12" height="84" fill="none" stroke="#EEF5FC" strokeWidth="1.5" />
                <rect x="224" y="64" width="12" height="84" fill="none" stroke="#EEF5FC" strokeWidth="1.5" />
                <path d="M56 148 V86 Q140 24 224 86 V148" fill="none" stroke="#EEF5FC" strokeWidth="1.8" />
                <path d="M74 148 V94 Q140 44 206 94 V148" fill="none" stroke="#B5D6F4" strokeWidth="1" strokeDasharray="5 3" />
                <polygon points="140,18 148,34 132,34" fill="none" stroke="#EEF5FC" strokeWidth="1.5" />
                <text x="140" y="114" textAnchor="middle" fill="#EEF5FC" fontSize="14" fontFamily="serif">
                  {content.monogram}
                </text>
                <text x="140" y="176" textAnchor="middle" fill="#B5D6F4" fontSize="9" fontFamily="monospace">
                  MANDAPAM ELEVATION · SCALE 1:50
                </text>
              </svg>
            </div>
            <div className="lg:col-span-7 grid gap-6 sm:grid-cols-2">
              <div className="border border-[#EEF5FC]/30 p-6">
                <p className="font-mono text-[11px] text-[#B5D6F4]">ELEVATION 01 · BRIDE</p>
                <h2 className="font-editorial mt-2 text-3xl font-medium">{content.brideName}</h2>
                <p className="mt-2 text-sm text-[#EEF5FC]/75">{content.brideParents}</p>
              </div>
              <div className="border border-[#EEF5FC]/30 p-6">
                <p className="font-mono text-[11px] text-[#B5D6F4]">ELEVATION 02 · GROOM</p>
                <h2 className="font-editorial mt-2 text-3xl font-medium">{content.groomName}</h2>
                <p className="mt-2 text-sm text-[#EEF5FC]/75">{content.groomParents}</p>
              </div>
            </div>
          </section>

          {/* Layer: Schedule */}
          {layers.schedule && (
            <section className="space-y-6">
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#B5D6F4]">
                Layer A · Structural Schedule
              </p>
              <div className="grid gap-6 md:grid-cols-3">
                {content.events.map((ev, idx) => (
                  <article key={ev.id} className="border border-[#EEF5FC]/40 bg-[#0F2B47]/65 p-6 flex flex-col justify-between">
                    <div>
                      <p className="font-mono text-[11px] text-[#B5D6F4] tabular-nums">
                        PLAN 0{idx + 1} · {formatShortDate(ev.date)}
                      </p>
                      <h3 className="font-editorial mt-2 text-2xl font-medium">{ev.title}</h3>
                      <p className="mt-1 font-mono text-xs text-[#EEF5FC]/80">{ev.startTime}</p>
                      <p className="mt-3 text-xs leading-relaxed text-[#EEF5FC]/75">{ev.description}</p>
                    </div>
                    <div className="mt-5 border-t border-[#EEF5FC]/20 pt-3.5 text-xs">
                      <p className="font-medium">{ev.venue}</p>
                      <p className="text-[#B5D6F4] mt-0.5">{ev.address}</p>
                      {safeExternalHref(ev.mapsUrl) && (
                        <a
                          href={safeExternalHref(ev.mapsUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] underline underline-offset-4 text-white"
                        >
                          SITE COORDINATES
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Layer: Timeline Dimensions */}
          {layers.story && (
            <section className="space-y-6 border-t border-[#EEF5FC]/30 pt-10">
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#B5D6F4]">
                Layer B · Foundation Dimensions
              </p>
              <div className="grid gap-6 md:grid-cols-3">
                {content.milestones.map((ms) => (
                  <div key={ms.id} className="border-t border-dashed border-[#EEF5FC]/45 pt-4">
                    <p className="font-mono text-xs tabular-nums text-[#B5D6F4]">{ms.year}</p>
                    <h3 className="font-editorial mt-1 text-2xl font-medium">{ms.title}</h3>
                    <p className="mt-2 text-sm text-[#EEF5FC]/75">{ms.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Layer: Gallery */}
          {layers.gallery && (
            <section className="space-y-6 border-t border-[#EEF5FC]/30 pt-10">
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#B5D6F4]">
                Layer C · Photographic Elevations
              </p>
              <div className="grid gap-6 sm:grid-cols-2">
                {content.photos.map((photo, idx) => (
                  <figure key={photo.id} className="border border-[#EEF5FC]/40 p-3 bg-[#0F2B47]/60">
                    <div className="aspect-[16/10] overflow-hidden">
                      <SafeImage
                        src={photo.url}
                        alt={photo.altText}
                        className="h-full w-full object-cover"
                        fallbackTitle={photo.caption || content.monogram}
                      />
                    </div>
                    <figcaption className="mt-2.5 flex justify-between font-mono text-[11px] text-[#B5D6F4]">
                      <span>FIG. 0{idx + 1}</span>
                      <span>{photo.caption || content.monogram}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* Layer: Wishes */}
          {layers.wishes && publicWishes.length > 0 && (
            <section className="space-y-5 border-t border-[#EEF5FC]/30 pt-10">
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#B5D6F4]">
                Layer D · Margin Annotations
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {publicWishes.map((w) => (
                  <blockquote key={w.id} className="border border-[#EEF5FC]/25 p-5 text-sm">
                    <p className="italic">“{w.message}”</p>
                    <footer className="mt-2 font-mono text-[11px] text-[#B5D6F4]">— {w.guestName}</footer>
                  </blockquote>
                ))}
              </div>
            </section>
          )}

          {/* Client Sign-Off RSVP Sheet */}
          <section className="border-t-2 border-[#EEF5FC]/55 pt-10">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#B5D6F4]">
                  Approval Block · RSVP
                </p>
                <h2 className="font-editorial mt-2 text-3xl sm:text-4xl font-medium">
                  Sign Off Your Attendance
                </h2>
                <p className="mt-3 text-sm text-[#EEF5FC]/75">
                  Please confirm before {content.rsvpDeadline ? formatReadableDate(content.rsvpDeadline) : formatShortDate(content.weddingDate)}.
                </p>
                <a
                  href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 border border-[#EEF5FC]/40 px-4 py-2.5 font-mono text-xs text-white hover:bg-white hover:text-[#133658] transition-colors"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share Sheet on WhatsApp
                </a>
              </div>

              <div className="lg:col-span-7">
                {rsvp.submitted ? (
                  <div className="border border-white bg-[#0F2B47] p-8 flex items-center gap-4">
                    <Check className="h-6 w-6 shrink-0 text-[#B5D6F4]" />
                    <p className="text-sm">
                      Blueprint approved by {rsvp.guestName}. We look forward to celebrating together!
                    </p>
                  </div>
                ) : (
                  <form onSubmit={rsvp.submit} className="space-y-4 border border-[#EEF5FC]/40 bg-[#0F2B47]/80 p-7">
                    {rsvp.error && (
                      <p className="text-xs text-red-100 border border-red-300 bg-red-900/40 px-3 py-2" role="alert">
                        {rsvp.error}
                      </p>
                    )}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={rsvp.guestName}
                        onChange={(e) => rsvp.setGuestName(e.target.value)}
                        placeholder="Full name *"
                        className="w-full border border-[#EEF5FC]/35 bg-[#133658] px-3.5 py-2.5 text-sm text-white placeholder:text-[#B5D6F4]/60 focus:border-white focus:outline-none"
                      />
                      <input
                        type="tel"
                        value={rsvp.phone}
                        onChange={(e) => rsvp.setPhone(e.target.value)}
                        placeholder="Phone number"
                        className="w-full border border-[#EEF5FC]/35 bg-[#133658] px-3.5 py-2.5 text-sm text-white placeholder:text-[#B5D6F4]/60 focus:border-white focus:outline-none"
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <select
                        value={rsvp.status}
                        onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                        className="w-full border border-[#EEF5FC]/35 bg-[#133658] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      >
                        <option value="attending">Approved — Attending</option>
                        <option value="declined">Regret — Unable to Join</option>
                      </select>
                      {rsvp.status === 'attending' && (
                        <select
                          value={rsvp.guestCount}
                          onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                          className="w-full border border-[#EEF5FC]/35 bg-[#133658] px-3.5 py-2.5 text-sm text-white tabular-nums focus:outline-none"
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
                      rows={2}
                      value={rsvp.message}
                      onChange={(e) => rsvp.setMessage(e.target.value)}
                      placeholder="Annotations or wishes..."
                      className="w-full border border-[#EEF5FC]/35 bg-[#133658] px-3.5 py-2.5 text-sm text-white placeholder:text-[#B5D6F4]/60 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={rsvp.submitting}
                      className="w-full bg-white py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#133658] hover:bg-[#DCEBFA] transition-colors disabled:opacity-60"
                    >
                      {rsvp.submitting ? 'Recording...' : 'Confirm Attendance'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
