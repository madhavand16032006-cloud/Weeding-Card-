import { useState } from 'react';
import { Check, ExternalLink, Headphones, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

type RoomId = 'atrium' | 'schedule' | 'retrospective' | 'guestbook';

export default function GalleryRetrospectiveTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [room, setRoom] = useState<RoomId>('atrium');
  const [showAudioNote, setShowAudioNote] = useState(false);
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const heroArt = template.artworkUrl || '/src/assets/images/tpl_museum_gallery_hall_1798386310601.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const rooms: Array<{ id: RoomId; index: string; label: string }> = [
    { id: 'atrium', index: '01', label: 'Main Atrium' },
    { id: 'schedule', index: '02', label: 'Exhibition Hours' },
    { id: 'retrospective', index: '03', label: 'Works & Timeline' },
    { id: 'guestbook', index: '04', label: 'Private Viewing' },
  ];

  return (
    <div className="min-h-screen bg-white text-[#141414] font-sans">
      {/* Crisp Museum Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#141414]/12 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-6 px-6 py-4 lg:px-12">
          <span className="font-editorial text-xl font-medium tracking-tight whitespace-nowrap shrink-0">
            The {content.monogram} Exhibition
          </span>
          <nav className="hidden md:flex items-center gap-7">
            {rooms.map((rm) => (
              <button
                key={rm.id}
                type="button"
                onClick={() => setRoom(rm.id)}
                className={`whitespace-nowrap text-xs font-medium tracking-wide pb-1 transition-colors ${
                  room === rm.id
                    ? 'border-b-2 border-[#141414] text-[#141414]'
                    : 'text-[#141414]/55 hover:text-[#141414]'
                }`}
              >
                {rm.index}. {rm.label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setRoom('guestbook')}
            className="whitespace-nowrap shrink-0 bg-[#141414] px-4 py-2 text-xs font-medium text-white hover:bg-[#333] transition-colors"
          >
            Reserve Viewing
          </button>
        </div>

        {/* Mobile Room Switcher */}
        <div className="flex md:hidden overflow-x-auto border-t border-[#141414]/10 px-4 py-2 gap-2">
          {rooms.map((rm) => (
            <button
              key={rm.id}
              type="button"
              onClick={() => setRoom(rm.id)}
              className={`whitespace-nowrap shrink-0 px-3 py-1.5 text-xs font-medium border ${
                room === rm.id ? 'border-[#141414] bg-[#141414] text-white' : 'border-[#141414]/15 text-[#141414]/70'
              }`}
            >
              {rm.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] px-6 py-12 lg:px-12 lg:py-16">
        {room === 'atrium' && (
          <div className="space-y-16">
            {/* Museum Banner Spread */}
            <section className="grid gap-10 lg:grid-cols-12 items-end">
              <div className="lg:col-span-5 space-y-5">
                <p className="text-xs tracking-[0.2em] uppercase text-[#141414]/55">
                  Permanent Collection · {template.tamilName}
                </p>
                <h1 className="font-editorial text-[clamp(2.8rem,5vw,4.8rem)] font-medium leading-[1.03] tracking-tight text-balance">
                  {content.groomName} &amp; {content.brideName}
                </h1>
                <p className="text-sm leading-relaxed text-[#141414]/70 max-w-md">
                  {content.invitationMessage}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setShowAudioNote((v) => !v)}
                    className="inline-flex items-center gap-2 border border-[#141414]/25 px-4 py-2.5 text-xs font-medium hover:border-[#141414] transition-colors"
                  >
                    <Headphones className="h-3.5 w-3.5" />
                    {showAudioNote ? 'Hide Curator Note' : 'Read Curator Note'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoom('schedule')}
                    className="text-xs font-medium underline underline-offset-4"
                  >
                    View Schedule →
                  </button>
                </div>

                {showAudioNote && (
                  <p className="border-t border-[#141414]/15 pt-4 text-xs leading-relaxed text-[#141414]/75 italic">
                    “Curator’s audio-guide transcript: Bringing together {content.brideParents} and {content.groomParents}, this exhibition opens {formatReadableDate(content.weddingDate)} at {content.venueName}.”
                  </p>
                )}
              </div>

              <div className="lg:col-span-7">
                <div className="aspect-[16/9] overflow-hidden bg-[#F3F1ED]">
                  <SafeImage
                    src={heroArt}
                    alt="Contemporary museum gallery hall"
                    className="h-full w-full object-cover"
                    fallbackTitle={content.monogram}
                  />
                </div>
              </div>
            </section>

            {/* Plinth Metadata Strip */}
            <section className="grid grid-cols-2 gap-8 border-t border-[#141414]/15 pt-8 md:grid-cols-4">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#141414]/50">Opening Date</p>
                <p className="mt-1 font-editorial text-2xl">{formatShortDate(content.weddingDate)}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#141414]/50">Ceremony Time</p>
                <p className="mt-1 font-editorial text-2xl tabular-nums">{content.weddingTime}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#141414]/50">Gallery Hall</p>
                <p className="mt-1 font-editorial text-2xl">{content.venueName}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#141414]/50">Doors Open In</p>
                <p className="mt-1 font-editorial text-2xl tabular-nums">
                  {countdown.days}d {String(countdown.hours).padStart(2, '0')}h {String(countdown.minutes).padStart(2, '0')}m
                </p>
              </div>
            </section>
          </div>
        )}

        {room === 'schedule' && (
          <section className="space-y-10">
            <div className="border-b border-[#141414]/15 pb-6">
              <p className="text-xs tracking-[0.2em] uppercase text-[#141414]/55">Room 02</p>
              <h2 className="font-editorial mt-1 text-5xl font-medium">Exhibition Programme</h2>
            </div>

            <div className="divide-y divide-[#141414]/12">
              {content.events.map((ev, idx) => (
                <article key={ev.id} className="grid gap-6 py-10 md:grid-cols-12 items-start">
                  <div className="md:col-span-2 font-mono text-xs tabular-nums text-[#141414]/50">
                    Gallery 0{idx + 1}
                  </div>
                  <div className="md:col-span-6">
                    <h3 className="font-editorial text-4xl font-medium">{ev.title}</h3>
                    {ev.tamilTitle && <p className="font-tamil-script text-sm mt-1 text-[#141414]/65">{ev.tamilTitle}</p>}
                    <p className="mt-3 text-sm leading-relaxed text-[#141414]/70">{ev.description}</p>
                  </div>
                  <div className="md:col-span-4 space-y-1.5 text-sm md:text-right">
                    <p className="font-medium tabular-nums">{formatReadableDate(ev.date)}</p>
                    <p className="text-[#141414]/65 tabular-nums">{ev.startTime}</p>
                    <p className="text-xs text-[#141414]/65">{ev.venue}, {ev.address}</p>
                    {safeExternalHref(ev.mapsUrl) && (
                      <a
                        href={safeExternalHref(ev.mapsUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 pt-2 text-xs font-medium underline underline-offset-4"
                      >
                        Map Directions
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {room === 'retrospective' && (
          <section className="space-y-16">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#141414]/55">Room 03</p>
              <h2 className="font-editorial mt-1 text-5xl font-medium">Selected Plates &amp; Provenance</h2>
            </div>

            <div className="grid gap-12 md:grid-cols-2">
              {content.photos.map((photo, idx) => (
                <figure key={photo.id} className="space-y-4">
                  <div className="aspect-[4/3] overflow-hidden bg-[#F3F1ED] p-6 sm:p-10">
                    <SafeImage
                      src={photo.url}
                      alt={photo.altText}
                      className="h-full w-full object-cover shadow-sm"
                      fallbackTitle={photo.caption || content.monogram}
                    />
                  </div>
                  <figcaption className="border-t border-[#141414]/15 pt-3 flex items-baseline justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium">{photo.caption || `Plate No. 0${idx + 1}`}</p>
                      <p className="text-xs text-[#141414]/55">{content.groomName} &amp; {content.brideName}</p>
                    </div>
                    <span className="font-mono text-xs text-[#141414]/50 tabular-nums">
                      CAT. 0{idx + 1}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>

            <div className="border-t border-[#141414]/15 pt-12 grid gap-8 md:grid-cols-3">
              {content.milestones.map((ms) => (
                <div key={ms.id}>
                  <p className="font-mono text-xs text-[#141414]/50 tabular-nums">{ms.year}</p>
                  <h3 className="font-editorial mt-1 text-2xl font-medium">{ms.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#141414]/70">{ms.description}</p>
                </div>
              ))}
            </div>

            {publicWishes.length > 0 && (
              <div className="border-t border-[#141414]/15 pt-12 space-y-6">
                <h3 className="font-editorial text-3xl font-medium">Visitor Notes</h3>
                <div className="grid gap-6 md:grid-cols-3">
                  {publicWishes.map((w) => (
                    <blockquote key={w.id} className="border-t border-[#141414]/12 pt-4">
                      <p className="font-editorial text-xl italic">“{w.message}”</p>
                      <footer className="mt-2 text-xs text-[#141414]/60">— {w.guestName}</footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {room === 'guestbook' && (
          <section className="mx-auto max-w-2xl space-y-8">
            <div className="border-b border-[#141414]/15 pb-6">
              <p className="text-xs tracking-[0.2em] uppercase text-[#141414]/55">Room 04</p>
              <h2 className="font-editorial mt-1 text-5xl font-medium">Private Viewing Guestbook</h2>
            </div>

            {rsvp.submitted ? (
              <div className="bg-[#F6F5F2] p-10 text-center space-y-3">
                <Check className="mx-auto h-7 w-7 text-[#141414]" />
                <p className="font-editorial text-3xl font-medium">Thank You, {rsvp.guestName}</p>
                <p className="text-sm text-[#141414]/70">Your visit is recorded in the exhibition registry.</p>
              </div>
            ) : (
              <form onSubmit={rsvp.submit} className="space-y-5">
                {rsvp.error && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2" role="alert">
                    {rsvp.error}
                  </p>
                )}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-[#141414]/65 mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={rsvp.guestName}
                      onChange={(e) => rsvp.setGuestName(e.target.value)}
                      className="w-full border border-[#141414]/20 px-4 py-3 text-sm focus:border-[#141414] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#141414]/65 mb-1.5">Phone / WhatsApp</label>
                    <input
                      type="tel"
                      value={rsvp.phone}
                      onChange={(e) => rsvp.setPhone(e.target.value)}
                      className="w-full border border-[#141414]/20 px-4 py-3 text-sm focus:border-[#141414] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-[#141414]/65 mb-1.5">Attendance</label>
                    <select
                      value={rsvp.status}
                      onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                      className="w-full border border-[#141414]/20 px-4 py-3 text-sm focus:outline-none"
                    >
                      <option value="attending">Attending Opening</option>
                      <option value="declined">Sending Regards</option>
                    </select>
                  </div>
                  {rsvp.status === 'attending' && (
                    <div>
                      <label className="block text-xs text-[#141414]/65 mb-1.5">Guests</label>
                      <select
                        value={rsvp.guestCount}
                        onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                        className="w-full border border-[#141414]/20 px-4 py-3 text-sm tabular-nums focus:outline-none"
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
                  <label className="block text-xs text-[#141414]/65 mb-1.5">Guestbook Note</label>
                  <textarea
                    rows={3}
                    value={rsvp.message}
                    onChange={(e) => rsvp.setMessage(e.target.value)}
                    placeholder="Write a message for the couple..."
                    className="w-full border border-[#141414]/20 px-4 py-3 text-sm focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={rsvp.submitting}
                  className="w-full bg-[#141414] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#333] transition-colors disabled:opacity-60"
                >
                  {rsvp.submitting ? 'Signing...' : 'Sign Guestbook & Confirm'}
                </button>
              </form>
            )}
          </section>
        )}
      </main>

      <footer className="border-t border-[#141414]/12 py-8 px-6 lg:px-12">
        <div className="mx-auto max-w-[1360px] flex flex-wrap items-center justify-between gap-4 text-xs text-[#141414]/60">
          <span>{content.groomName} &amp; {content.brideName} · {content.venueName}</span>
          <a
            href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#141414]"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share Exhibition
          </a>
        </div>
      </footer>
    </div>
  );
}
