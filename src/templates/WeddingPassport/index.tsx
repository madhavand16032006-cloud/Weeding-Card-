import { useState } from 'react';
import { BookOpen, Check, ChevronLeft, ChevronRight, ExternalLink, MapPin, Share2, Stamp } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const SPREADS = [
  { id: 0, title: 'Identity & Cover', pages: 'Pages 01 – 02' },
  { id: 1, title: 'Visa Stamps (Events)', pages: 'Pages 03 – 04' },
  { id: 2, title: 'Travel Log & Photos', pages: 'Pages 05 – 06' },
  { id: 3, title: 'Arrival Declaration', pages: 'Pages 07 – 08' },
];

export default function WeddingPassportTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [spread, setSpread] = useState(0);
  const [stamped, setStamped] = useState<Record<string, boolean>>({});
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const stampEvent = (id: string) => setStamped((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="min-h-screen bg-[#111C2D] text-[#F5EFE0] font-sans py-8 px-4 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1160px] space-y-6">
        {/* Top Passport Navigation Strip */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D8B878]/25 pb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-[#D8B878]" />
            <span className="font-editorial text-xl tracking-wide text-[#F5EFE0]">
              Passport · {content.monogram}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {SPREADS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSpread(s.id)}
                className={`whitespace-nowrap px-3.5 py-1.5 text-xs font-medium transition-colors border ${
                  spread === s.id
                    ? 'border-[#D8B878] bg-[#D8B878] text-[#111C2D]'
                    : 'border-[#D8B878]/25 text-[#F5EFE0]/75 hover:border-[#D8B878]'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>
        </header>

        {/* Open Two-Page Passport Spread */}
        <main className="overflow-hidden border-4 border-[#1B2B45] bg-[#F7F1E3] text-[#1B2432] shadow-2xl">
          <div className="grid min-h-[560px] lg:grid-cols-2">
            {/* SPREAD 0: Identity Page */}
            {spread === 0 && (
              <>
                {/* Left Cover-Facing Gold Seal Page */}
                <div className="flex flex-col items-center justify-center bg-[#182942] p-10 text-center text-[#F5EFE0] border-b lg:border-b-0 lg:border-r-4 border-[#0E1826]">
                  <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#D8B878]">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#D8B878]/60">
                      <span className="font-editorial text-3xl text-[#D8B878]">{content.monogram}</span>
                    </div>
                  </div>
                  <p className="mt-6 text-xs tracking-[0.28em] uppercase text-[#D8B878]">
                    {template.tamilName}
                  </p>
                  <h1 className="font-editorial mt-3 text-4xl sm:text-5xl font-medium leading-tight">
                    {content.groomName}
                    <span className="block italic text-[#D8B878] my-1">&amp;</span>
                    {content.brideName}
                  </h1>
                  <p className="mt-4 text-xs tracking-[0.2em] uppercase text-[#F5EFE0]/70">
                    Wedding Passport · Valid Forever
                  </p>

                  <div className="mt-8 grid grid-cols-4 gap-3 border-t border-[#D8B878]/25 pt-5 w-full max-w-xs">
                    {[
                      { label: 'D', v: countdown.days },
                      { label: 'H', v: countdown.hours },
                      { label: 'M', v: countdown.minutes },
                      { label: 'S', v: countdown.seconds },
                    ].map((c) => (
                      <div key={c.label}>
                        <p className="font-mono text-xl font-semibold tabular-nums text-[#D8B878]">
                          {String(c.v).padStart(2, '0')}
                        </p>
                        <p className="text-[10px] uppercase text-[#F5EFE0]/55">{c.label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Photo Data Page */}
                <div className="flex flex-col justify-between p-8 sm:p-10 bg-[#F7F1E3]">
                  <div>
                    <div className="flex items-center justify-between border-b border-[#182942]/20 pb-3 text-[11px] font-mono uppercase tracking-wider text-[#182942]/70">
                      <span>Holder Data Page</span>
                      <span>No. {content.weddingDate.replaceAll('-', '') || '20270214'}</span>
                    </div>

                    <div className="mt-6 grid gap-6 sm:grid-cols-12 items-start">
                      <div className="sm:col-span-5 aspect-[3/4] overflow-hidden border border-[#182942]/25 bg-[#E8DFCC]">
                        <SafeImage
                          src={content.couplePhotoUrl || ''}
                          alt={`${content.groomName} and ${content.brideName}`}
                          className="h-full w-full object-cover"
                          fallbackTitle={content.monogram}
                        />
                      </div>
                      <dl className="sm:col-span-7 space-y-3.5 text-sm">
                        <div>
                          <dt className="text-[10px] font-mono uppercase tracking-wider text-[#182942]/60">Groom</dt>
                          <dd className="font-editorial text-2xl font-medium">{content.groomName}</dd>
                          <dd className="text-xs text-[#182942]/70">{content.groomParents}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] font-mono uppercase tracking-wider text-[#182942]/60">Bride</dt>
                          <dd className="font-editorial text-2xl font-medium">{content.brideName}</dd>
                          <dd className="text-xs text-[#182942]/70">{content.brideParents}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] font-mono uppercase tracking-wider text-[#182942]/60">Date of Issue</dt>
                          <dd className="font-medium">{formatReadableDate(content.weddingDate)}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] font-mono uppercase tracking-wider text-[#182942]/60">Port of Entry</dt>
                          <dd className="font-medium">{content.venueName}</dd>
                        </div>
                      </dl>
                    </div>

                    <p className="mt-6 text-sm leading-relaxed text-[#182942]/80 border-t border-[#182942]/12 pt-5">
                      {content.invitationMessage}
                    </p>
                  </div>

                  {/* Machine-Readable Zone Strip */}
                  <div className="mt-6 border-t border-[#182942]/15 pt-3 font-mono text-[11px] tracking-[0.14em] text-[#182942]/55 overflow-hidden whitespace-nowrap">
                    P&lt;IND{content.monogram.replaceAll(/[^A-Z]/g, '')}&lt;&lt;WEDDING&lt;&lt;{content.weddingDate.replaceAll('-', '')}&lt;&lt;&lt;&lt;&lt;&lt;&lt;
                  </div>
                </div>
              </>
            )}

            {/* SPREAD 1: Visa Stamps (Events) */}
            {spread === 1 && (
              <div className="lg:col-span-2 p-8 sm:p-10 bg-[#F7F1E3]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#182942]/20 pb-4">
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#7D2832]">
                      Visas &amp; Endorsements · Pages 03 – 04
                    </p>
                    <h2 className="font-editorial mt-1 text-3xl sm:text-4xl font-medium">
                      Tap Any Event to Stamp Your Passport
                    </h2>
                  </div>
                  <Stamp className="h-6 w-6 text-[#7D2832]" />
                </div>

                <div className="mt-8 grid gap-6 md:grid-cols-3">
                  {content.events.map((ev, idx) => {
                    const isStamped = !!stamped[ev.id];
                    return (
                      <div
                        key={ev.id}
                        className="relative flex flex-col justify-between border-2 border-dashed border-[#182942]/30 bg-[#FCF9F2] p-6"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-mono text-[11px] font-semibold uppercase text-[#182942]/65">
                              VISA 0{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => stampEvent(ev.id)}
                              className={`border px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider transition-colors ${
                                isStamped
                                  ? 'border-[#7D2832] bg-[#7D2832] text-[#F7F1E3]'
                                  : 'border-[#182942]/30 text-[#182942]/75 hover:border-[#7D2832]'
                              }`}
                            >
                              {isStamped ? 'Stamped ✓' : 'Stamp Page'}
                            </button>
                          </div>

                          <h3 className="font-editorial mt-3 text-2xl font-medium">{ev.title}</h3>
                          {ev.tamilTitle && (
                            <p className="font-tamil-script text-xs mt-1 text-[#7D2832]">{ev.tamilTitle}</p>
                          )}
                          <p className="mt-2 font-mono text-xs tabular-nums text-[#182942]/80">
                            {formatShortDate(ev.date)} · {ev.startTime}
                          </p>
                          <p className="mt-3 text-xs leading-relaxed text-[#182942]/75">
                            {ev.description}
                          </p>
                        </div>

                        <div className="mt-5 border-t border-[#182942]/12 pt-4 space-y-1">
                          <p className="flex items-center gap-1.5 text-xs font-medium">
                            <MapPin className="h-3.5 w-3.5 text-[#7D2832] shrink-0" />
                            {ev.venue}
                          </p>
                          <p className="text-[11px] text-[#182942]/65">{ev.address}</p>
                          {safeExternalHref(ev.mapsUrl) && (
                            <a
                              href={safeExternalHref(ev.mapsUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 pt-2 text-xs font-medium text-[#182942] underline underline-offset-4"
                            >
                              Open Map
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SPREAD 2: Travel Log & Photos */}
            {spread === 2 && (
              <>
                <div className="p-8 sm:p-10 border-b lg:border-b-0 lg:border-r border-[#182942]/15 bg-[#F7F1E3]">
                  <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#7D2832]">
                    Page 05 · Travel Log
                  </p>
                  <h2 className="font-editorial mt-2 text-3xl font-medium">Destinations Together</h2>
                  <div className="mt-6 space-y-6">
                    {content.milestones.map((ms) => (
                      <div key={ms.id} className="border-b border-[#182942]/12 pb-5 last:border-b-0">
                        <p className="font-mono text-xs font-semibold text-[#7D2832] tabular-nums">
                          Entry · {ms.year}
                        </p>
                        <h3 className="font-editorial mt-1 text-2xl font-medium">{ms.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#182942]/75">
                          {ms.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-8 sm:p-10 bg-[#FCF9F2] space-y-6">
                  <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#7D2832]">
                    Page 06 · Souvenir Photographs
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {content.photos.map((photo) => (
                      <figure key={photo.id} className="border border-[#182942]/15 bg-white p-2.5">
                        <div className="aspect-[4/3] overflow-hidden">
                          <SafeImage
                            src={photo.url}
                            alt={photo.altText}
                            className="h-full w-full object-cover"
                            fallbackTitle={photo.caption || content.monogram}
                          />
                        </div>
                        {photo.caption && (
                          <figcaption className="pt-2 text-[11px] text-[#182942]/70">{photo.caption}</figcaption>
                        )}
                      </figure>
                    ))}
                  </div>

                  {publicWishes.length > 0 && (
                    <div className="border-t border-[#182942]/12 pt-5 space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#182942]/65">
                        Fellow Traveller Notes
                      </p>
                      {publicWishes.slice(0, 3).map((w) => (
                        <blockquote key={w.id} className="border border-[#182942]/12 bg-white p-3.5 text-xs">
                          <p className="italic">“{w.message}”</p>
                          <footer className="mt-1 font-medium text-[#7D2832]">— {w.guestName}</footer>
                        </blockquote>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* SPREAD 3: Arrival Declaration (RSVP) */}
            {spread === 3 && (
              <div className="lg:col-span-2 p-8 sm:p-12 bg-[#F7F1E3]">
                <div className="mx-auto max-w-2xl">
                  <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#7D2832]">
                    Pages 07 – 08 · Official Arrival Declaration
                  </p>
                  <h2 className="font-editorial mt-2 text-3xl sm:text-4xl font-medium">
                    Confirm Your Arrival
                  </h2>

                  {rsvp.submitted ? (
                    <div className="mt-8 border-2 border-[#182942] bg-white p-8 text-center">
                      <Check className="mx-auto h-8 w-8 text-[#1E5B32]" />
                      <h3 className="font-editorial mt-3 text-3xl font-medium">Entry Approved</h3>
                      <p className="mt-2 text-sm text-[#182942]/75">
                        Thank you, {rsvp.guestName}. Your declaration is recorded in our wedding passport.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={rsvp.submit} className="mt-6 space-y-4 border border-[#182942]/20 bg-white p-7">
                      {rsvp.error && (
                        <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2" role="alert">
                          {rsvp.error}
                        </p>
                      )}
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="text-[11px] font-mono uppercase text-[#182942]/70">Full Name *</label>
                          <input
                            type="text"
                            required
                            value={rsvp.guestName}
                            onChange={(e) => rsvp.setGuestName(e.target.value)}
                            className="mt-1 w-full border border-[#182942]/25 px-3.5 py-2.5 text-sm focus:border-[#182942] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-mono uppercase text-[#182942]/70">Contact Number</label>
                          <input
                            type="tel"
                            value={rsvp.phone}
                            onChange={(e) => rsvp.setPhone(e.target.value)}
                            className="mt-1 w-full border border-[#182942]/25 px-3.5 py-2.5 text-sm focus:border-[#182942] focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="text-[11px] font-mono uppercase text-[#182942]/70">Status</label>
                          <select
                            value={rsvp.status}
                            onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                            className="mt-1 w-full border border-[#182942]/25 px-3.5 py-2.5 text-sm focus:outline-none"
                          >
                            <option value="attending">Arriving for Celebration</option>
                            <option value="declined">Unable to Travel</option>
                          </select>
                        </div>
                        {rsvp.status === 'attending' && (
                          <div>
                            <label className="text-[11px] font-mono uppercase text-[#182942]/70">Travellers</label>
                            <select
                              value={rsvp.guestCount}
                              onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                              className="mt-1 w-full border border-[#182942]/25 px-3.5 py-2.5 text-sm tabular-nums focus:outline-none"
                            >
                              {[1, 2, 3, 4, 5, 6].map((n) => (
                                <option key={n} value={n}>
                                  {n} {n === 1 ? 'Guest' : 'Guests'}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="text-[11px] font-mono uppercase text-[#182942]/70">Blessings / Note</label>
                        <textarea
                          rows={3}
                          value={rsvp.message}
                          onChange={(e) => rsvp.setMessage(e.target.value)}
                          placeholder="Share a note with the couple..."
                          className="mt-1 w-full border border-[#182942]/25 px-3.5 py-2.5 text-sm focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={rsvp.submitting}
                        className="w-full bg-[#182942] py-3.5 text-xs font-semibold uppercase tracking-wider text-[#F7F1E3] hover:bg-[#7D2832] transition-colors disabled:opacity-60"
                      >
                        {rsvp.submitting ? 'Filing Declaration...' : 'Submit Arrival Declaration'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Page Turner Footer Controls */}
        <footer className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            disabled={spread === 0}
            onClick={() => setSpread((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1.5 border border-[#D8B878]/35 px-4 py-2.5 text-xs font-medium text-[#F5EFE0] disabled:opacity-35 hover:border-[#D8B878]"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous Spread
          </button>

          <a
            href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-[#D8B878] hover:underline underline-offset-4"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share Passport on WhatsApp
          </a>

          <button
            type="button"
            disabled={spread === SPREADS.length - 1}
            onClick={() => setSpread((s) => Math.min(SPREADS.length - 1, s + 1))}
            className="inline-flex items-center gap-1.5 border border-[#D8B878]/35 px-4 py-2.5 text-xs font-medium text-[#F5EFE0] disabled:opacity-35 hover:border-[#D8B878]"
          >
            Next Spread
            <ChevronRight className="h-4 w-4" />
          </button>
        </footer>
      </div>
    </div>
  );
}
