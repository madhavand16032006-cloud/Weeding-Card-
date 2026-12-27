import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronRight, ExternalLink, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function RameswaramCorridorTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  skipOpening = false,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [opened, setOpened] = useState(skipOpening);
  const [bayIdx, setBayIdx] = useState(0);
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const corridorArt = template.artworkUrl || '/src/assets/images/tpl_rameswaram_corridor_1798386852425.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="relative min-h-screen bg-[#F2E9DA] text-[#2C2017] font-sans overflow-x-clip">
      {/* Zooming Perspective Corridor Arch Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="corridor-portal"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.45 } }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A120C] overflow-hidden"
          >
            <motion.div
              exit={{ scale: 1.9, opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <SafeImage src={corridorArt} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-[#1A120C]/55" />
            </motion.div>

            {/* Nested Arch Frame */}
            <motion.div
              exit={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-[380px] w-[280px] sm:h-[440px] sm:w-[340px] flex-col items-center justify-center rounded-t-full border-4 border-[#DEB267]/80 bg-[#1A120C]/70 px-6 text-center text-[#FBF2E1] backdrop-blur-xs"
            >
              <p className="font-tamil-script text-sm text-[#DEB267]">{template.tamilName}</p>
              <h1 className="font-editorial mt-3 text-3xl sm:text-4xl font-medium">
                {content.groomName}
                <span className="block italic text-[#DEB267]">&amp;</span>
                {content.brideName}
              </h1>
              <p className="mt-2 text-xs text-[#FBF2E1]/75">{formatShortDate(content.weddingDate)}</p>
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-7 inline-flex items-center gap-1.5 bg-[#DEB267] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#1A120C] hover:bg-[#f0c880] cursor-pointer"
              >
                Walk Inside
                <ChevronRight className="h-4 w-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Corridor Strip */}
      <header className="sticky top-0 z-30 border-b border-[#2C2017]/15 bg-[#F2E9DA]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-6 py-3.5 lg:px-10">
          <span className="font-editorial text-xl font-medium">{content.monogram} Corridor</span>
          <button
            type="button"
            onClick={() => setOpened(false)}
            className="inline-flex items-center gap-1.5 border border-[#2C2017]/25 px-3 py-1.5 text-[11px] font-medium hover:border-[#8E3524] hover:text-[#8E3524]"
          >
            <RotateCcw className="h-3 w-3" />
            Replay Walk
          </button>
        </div>
      </header>

      {/* Vanishing-Point Banner */}
      <section className="relative h-[420px] overflow-hidden bg-[#1E150E]">
        <SafeImage src={corridorArt} alt="Symmetrical pillared temple corridor" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E150E]/92 via-[#1E150E]/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1240px] px-6 pb-10 lg:px-10 text-[#FAF2E4]">
          <p className="text-xs tracking-[0.22em] uppercase text-[#E4B86E]">{content.blessingLine}</p>
          <h1 className="font-editorial mt-2 text-[clamp(2.5rem,5vw,4.6rem)] font-medium leading-[1.05]">
            {content.groomName} &amp; {content.brideName}
          </h1>
          <p className="mt-2 text-sm text-[#FAF2E4]/85">
            {formatReadableDate(content.weddingDate)} · {content.weddingTime} · {content.venueName}
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-[1240px] px-6 py-16 space-y-20 lg:px-10">
        {/* Horizontal Pillared Counting Bays */}
        <section className="grid gap-8 lg:grid-cols-12 items-center border-b border-[#2C2017]/15 pb-14">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-editorial text-4xl font-medium">{content.greetingHeading}</h2>
            <p className="text-[15px] leading-relaxed text-[#2C2017]/80">{content.invitationMessage}</p>
            <div className="grid sm:grid-cols-2 gap-6 pt-4 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#8E3524]">Bride</p>
                <p className="font-editorial text-2xl mt-1">{content.brideName}</p>
                <p className="text-xs text-[#2C2017]/70">{content.brideParents}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-[#8E3524]">Groom</p>
                <p className="font-editorial text-2xl mt-1">{content.groomName}</p>
                <p className="text-xs text-[#2C2017]/70">{content.groomParents}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-4 gap-3 bg-[#2C2017] p-6 text-center text-[#FAF2E4]">
            {[
              { l: 'Days', v: countdown.days },
              { l: 'Hrs', v: countdown.hours },
              { l: 'Min', v: countdown.minutes },
              { l: 'Sec', v: countdown.seconds },
            ].map((item) => (
              <div key={item.l}>
                <p className="font-editorial text-3xl text-[#E4B86E] tabular-nums">
                  {String(item.v).padStart(2, '0')}
                </p>
                <p className="text-[10px] uppercase text-[#FAF2E4]/65">{item.l}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Scrollable Stone-Pillar Event Bays */}
        <section className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#8E3524]">
                Walk Through the Bays
              </p>
              <h2 className="font-editorial mt-1 text-4xl font-medium">Ceremony Schedule</h2>
            </div>
            <div className="flex items-center gap-2">
              {content.events.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setBayIdx(idx)}
                  className={`h-8 w-8 font-mono text-xs tabular-nums border transition-colors ${
                    bayIdx === idx
                      ? 'border-[#8E3524] bg-[#8E3524] text-white'
                      : 'border-[#2C2017]/25 bg-white/70 text-[#2C2017]'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {content.events.map((ev, idx) => (
              <article
                key={ev.id}
                onClick={() => setBayIdx(idx)}
                className={`cursor-pointer border p-7 flex flex-col justify-between transition-colors ${
                  bayIdx === idx
                    ? 'border-[#8E3524] bg-[#FAF5EA]'
                    : 'border-[#2C2017]/15 bg-[#EAE0CE]/70 hover:bg-[#FAF5EA]'
                }`}
              >
                <div>
                  <p className="font-mono text-[11px] uppercase text-[#8E3524] tabular-nums">
                    Bay 0{idx + 1} · {formatShortDate(ev.date)}
                  </p>
                  <h3 className="font-editorial mt-2 text-3xl font-medium">{ev.title}</h3>
                  {ev.tamilTitle && <p className="font-tamil-script text-xs mt-1 text-[#8E3524]">{ev.tamilTitle}</p>}
                  <p className="mt-3 text-sm leading-relaxed text-[#2C2017]/78">{ev.description}</p>
                </div>
                <div className="mt-6 border-t border-[#2C2017]/12 pt-4 text-xs space-y-1">
                  <p className="font-semibold tabular-nums">{ev.startTime}</p>
                  <p>{ev.venue}</p>
                  {safeExternalHref(ev.mapsUrl) && (
                    <a
                      href={safeExternalHref(ev.mapsUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 pt-2 font-medium text-[#8E3524] underline underline-offset-4"
                    >
                      Directions
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Gallery & Story */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 grid gap-5 sm:grid-cols-2">
            {content.photos.map((photo) => (
              <figure key={photo.id} className="overflow-hidden rounded-t-full border border-[#2C2017]/15 bg-[#FAF5EA] p-2">
                <div className="aspect-[4/3] overflow-hidden rounded-t-full">
                  <SafeImage src={photo.url} alt={photo.altText} className="h-full w-full object-cover" fallbackTitle={content.monogram} />
                </div>
                {photo.caption && <figcaption className="py-2.5 text-center text-xs text-[#2C2017]/70">{photo.caption}</figcaption>}
              </figure>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-editorial text-3xl font-medium">Milestones Along the Hall</h2>
            {content.milestones.map((ms) => (
              <div key={ms.id} className="border-t border-[#2C2017]/15 pt-4">
                <p className="font-mono text-xs text-[#8E3524] tabular-nums">{ms.year}</p>
                <h3 className="font-editorial text-2xl mt-1">{ms.title}</h3>
                <p className="text-xs leading-relaxed text-[#2C2017]/75 mt-1">{ms.description}</p>
              </div>
            ))}
          </div>
        </section>

        {publicWishes.length > 0 && (
          <section className="grid gap-5 sm:grid-cols-3 border-t border-[#2C2017]/15 pt-12">
            {publicWishes.map((w) => (
              <blockquote key={w.id} className="bg-[#FAF5EA] border border-[#2C2017]/12 p-6">
                <p className="font-editorial text-lg italic">“{w.message}”</p>
                <footer className="mt-2 text-xs text-[#8E3524]">— {w.guestName}</footer>
              </blockquote>
            ))}
          </section>
        )}

        {/* Arched Stone Doorway RSVP */}
        <section className="mx-auto max-w-2xl rounded-t-[120px] border-2 border-[#8E3524]/45 bg-[#FAF5EA] px-8 pb-10 pt-14 sm:px-12">
          <p className="text-center text-xs uppercase tracking-[0.22em] text-[#8E3524]">Sanctum Entry</p>
          <h2 className="font-editorial mt-2 text-center text-4xl font-medium">Confirm Your Arrival</h2>

          {rsvp.submitted ? (
            <div className="mt-6 text-center py-6 space-y-2">
              <Check className="mx-auto h-8 w-8 text-[#8E3524]" />
              <p className="font-editorial text-3xl">We Await You, {rsvp.guestName}</p>
            </div>
          ) : (
            <form onSubmit={rsvp.submit} className="mt-8 space-y-4">
              {rsvp.error && <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2" role="alert">{rsvp.error}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={rsvp.guestName}
                  onChange={(e) => rsvp.setGuestName(e.target.value)}
                  placeholder="Your full name *"
                  className="w-full border border-[#2C2017]/20 bg-white px-4 py-3 text-sm focus:border-[#8E3524] focus:outline-none"
                />
                <input
                  type="tel"
                  value={rsvp.phone}
                  onChange={(e) => rsvp.setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp"
                  className="w-full border border-[#2C2017]/20 bg-white px-4 py-3 text-sm focus:border-[#8E3524] focus:outline-none"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <select
                  value={rsvp.status}
                  onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                  className="w-full border border-[#2C2017]/20 bg-white px-4 py-3 text-sm focus:outline-none"
                >
                  <option value="attending">Joyfully Attending</option>
                  <option value="declined">Sending Blessings</option>
                </select>
                {rsvp.status === 'attending' && (
                  <select
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    className="w-full border border-[#2C2017]/20 bg-white px-4 py-3 text-sm tabular-nums focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                )}
              </div>
              <textarea
                rows={3}
                value={rsvp.message}
                onChange={(e) => rsvp.setMessage(e.target.value)}
                placeholder="Write a blessing..."
                className="w-full border border-[#2C2017]/20 bg-white px-4 py-3 text-sm focus:outline-none"
              />
              <button
                type="submit"
                disabled={rsvp.submitting}
                className="w-full bg-[#8E3524] py-3.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#6d271a] disabled:opacity-60"
              >
                {rsvp.submitting ? 'Confirming...' : 'Confirm Attendance'}
              </button>
            </form>
          )}
        </section>
      </main>

      <footer className="border-t border-[#2C2017]/15 py-8 text-center">
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8E3524] hover:underline underline-offset-4"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Invitation on WhatsApp
        </a>
      </footer>
    </div>
  );
}
