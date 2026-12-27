import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, Flame, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function TeppakulamLotusTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  skipOpening = false,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [opened, setOpened] = useState(skipOpening);
  const [litDiyas, setLitDiyas] = useState<Record<string, boolean>>({});
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const toggleDiya = (id: string) => setLitDiyas((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="relative min-h-screen bg-[#0D2E35] text-[#F7ECEF] font-sans overflow-x-clip">
      {/* Unfurling Sacred Lotus Pond Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="lotus-bloom"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.5, delay: 0.5 } }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#081F24] px-6 text-center overflow-hidden"
          >
            {/* Expanding Water Ripple Rings */}
            <motion.div
              exit={{ scale: 2.6, opacity: 0 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              className="relative flex h-64 w-64 items-center justify-center"
            >
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <div
                  key={deg}
                  style={{ transform: `rotate(${deg}deg)` }}
                  className="absolute inset-0 flex justify-center"
                >
                  <div className="h-28 w-14 rounded-full bg-gradient-to-b from-[#F4A6B8] via-[#D96C8C] to-[#7D2B4C] opacity-85 border border-[#FCE1E8]/40" />
                </div>
              ))}
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[#F5C56B] text-[#081F24] shadow-[0_0_40px_rgba(245,197,107,0.55)] cursor-pointer transition-transform hover:scale-105"
              >
                <span className="font-editorial text-sm font-semibold">Bloom</span>
                <span className="text-[10px] tracking-[0.14em] uppercase">Enter</span>
              </button>
            </motion.div>

            <p className="mt-8 font-tamil-script text-sm text-[#F4B8C6]">{template.tamilName}</p>
            <h1 className="font-editorial mt-1 text-3xl sm:text-4xl text-[#FFF5F7]">
              {content.groomName} &amp; {content.brideName}
            </h1>
            <p className="mt-2 text-xs text-[#F7ECEF]/65">Tap the lotus heart to float inside</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quiet Reflection Header */}
      <header className="sticky top-0 z-30 border-b border-[#F4B8C6]/15 bg-[#0D2E35]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-6 py-3.5">
          <span className="font-editorial text-xl text-[#F5C56B]">{content.monogram} Teppakulam</span>
          <button
            type="button"
            onClick={() => setOpened(false)}
            className="inline-flex items-center gap-1.5 border border-[#F4B8C6]/35 px-3 py-1.5 text-[11px] font-medium text-[#F4B8C6] hover:bg-[#F4B8C6]/10"
          >
            <RotateCcw className="h-3 w-3" />
            Replay Bloom
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-6 py-14 space-y-20">
        {/* Hero */}
        <section className="text-center space-y-6 py-8">
          <p className="font-tamil-script text-sm text-[#F4B8C6]">{content.blessingLine}</p>
          <h1 className="font-editorial text-[clamp(2.8rem,5.4vw,5rem)] font-medium leading-[1.04] text-[#FFF6F8] text-balance">
            {content.groomName} <span className="italic text-[#F5C56B]">&amp;</span> {content.brideName}
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base leading-relaxed text-[#F7ECEF]/80">
            {content.invitationMessage}
          </p>
          <p className="text-xs tracking-[0.2em] uppercase text-[#F5C56B]">
            {formatReadableDate(content.weddingDate)} · {content.venueName}
          </p>

          <div className="mx-auto grid max-w-md grid-cols-4 gap-3 pt-4">
            {[
              { l: 'Days', v: countdown.days },
              { l: 'Hrs', v: countdown.hours },
              { l: 'Min', v: countdown.minutes },
              { l: 'Sec', v: countdown.seconds },
            ].map((c) => (
              <div key={c.l} className="rounded-full border border-[#F4B8C6]/30 bg-[#123D46] py-3">
                <p className="font-editorial text-2xl text-[#F5C56B] tabular-nums">
                  {String(c.v).padStart(2, '0')}
                </p>
                <p className="text-[10px] uppercase text-[#F7ECEF]/65">{c.l}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Floating Diya Lamps for Each Event */}
        <section className="space-y-8">
          <div className="text-center">
            <p className="text-xs tracking-[0.22em] uppercase text-[#F5C56B]">Tap a Diya to Float It Lit</p>
            <h2 className="font-editorial mt-1 text-4xl font-medium">Celebrations on the Water</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {content.events.map((ev) => {
              const isLit = !!litDiyas[ev.id];
              return (
                <article
                  key={ev.id}
                  className={`flex flex-col justify-between rounded-2xl border p-7 transition-colors ${
                    isLit
                      ? 'border-[#F5C56B] bg-[#164A54]'
                      : 'border-[#F4B8C6]/25 bg-[#103840]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-xs text-[#F4B8C6] tabular-nums">
                        {formatShortDate(ev.date)}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleDiya(ev.id)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                          isLit
                            ? 'bg-[#F5C56B] text-[#0D2E35]'
                            : 'border border-[#F5C56B]/50 text-[#F5C56B]'
                        }`}
                      >
                        <Flame className="h-3 w-3" />
                        {isLit ? 'Lit' : 'Light Diya'}
                      </button>
                    </div>
                    <h3 className="font-editorial mt-4 text-3xl font-medium">{ev.title}</h3>
                    {ev.tamilTitle && <p className="font-tamil-script text-xs mt-1 text-[#F4B8C6]">{ev.tamilTitle}</p>}
                    <p className="mt-3 text-sm leading-relaxed text-[#F7ECEF]/80">{ev.description}</p>
                  </div>

                  <div className="mt-6 border-t border-[#F4B8C6]/15 pt-4 text-xs space-y-1">
                    <p className="font-medium tabular-nums">{ev.startTime}</p>
                    <p>{ev.venue}</p>
                    <p className="text-[#F7ECEF]/65">{ev.address}</p>
                    {safeExternalHref(ev.mapsUrl) && (
                      <a
                        href={safeExternalHref(ev.mapsUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 pt-2 text-[#F5C56B] underline underline-offset-4"
                      >
                        Open Map
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Lily-Pad Family & Story */}
        <section className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-6 grid gap-5 sm:grid-cols-2">
            {content.photos.map((photo) => (
              <figure key={photo.id} className="overflow-hidden rounded-2xl border border-[#F4B8C6]/25 bg-[#103840] p-2.5">
                <div className="aspect-[4/3] overflow-hidden rounded-xl">
                  <SafeImage src={photo.url} alt={photo.altText} className="h-full w-full object-cover" fallbackTitle={content.monogram} />
                </div>
                {photo.caption && <figcaption className="pt-2.5 text-center text-xs text-[#F4B8C6]">{photo.caption}</figcaption>}
              </figure>
            ))}
          </div>

          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-editorial text-4xl font-medium">Ripples of Our Journey</h2>
            {content.milestones.map((ms) => (
              <div key={ms.id} className="border-t border-[#F4B8C6]/20 pt-4">
                <p className="font-mono text-xs text-[#F5C56B] tabular-nums">{ms.year}</p>
                <h3 className="font-editorial mt-1 text-2xl">{ms.title}</h3>
                <p className="mt-1 text-sm text-[#F7ECEF]/78">{ms.description}</p>
              </div>
            ))}
          </div>
        </section>

        {publicWishes.length > 0 && (
          <section className="grid gap-5 sm:grid-cols-3 border-t border-[#F4B8C6]/15 pt-12">
            {publicWishes.map((w) => (
              <blockquote key={w.id} className="rounded-2xl border border-[#F4B8C6]/20 bg-[#103840] p-6">
                <p className="font-editorial text-lg italic">“{w.message}”</p>
                <footer className="mt-2 text-xs text-[#F5C56B]">— {w.guestName}</footer>
              </blockquote>
            ))}
          </section>
        )}

        {/* Ripple-Ring RSVP */}
        <section className="mx-auto max-w-2xl rounded-2xl border border-[#F4B8C6]/35 bg-[#123D46] p-8 sm:p-10">
          <p className="text-center text-xs tracking-[0.22em] uppercase text-[#F5C56B]">Temple Tank Guestbook</p>
          <h2 className="font-editorial mt-2 text-center text-4xl font-medium">Join Us by the Waters</h2>

          {rsvp.submitted ? (
            <div className="mt-6 text-center py-6 space-y-2">
              <Check className="mx-auto h-8 w-8 text-[#F5C56B]" />
              <p className="font-editorial text-3xl">Blessed to Welcome You, {rsvp.guestName}</p>
            </div>
          ) : (
            <form onSubmit={rsvp.submit} className="mt-6 space-y-4">
              {rsvp.error && <p className="text-xs text-red-100 border border-red-400 px-3 py-2" role="alert">{rsvp.error}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={rsvp.guestName}
                  onChange={(e) => rsvp.setGuestName(e.target.value)}
                  placeholder="Your name *"
                  className="w-full rounded-lg border border-[#F4B8C6]/30 bg-[#0D2E35] px-4 py-3 text-sm text-white placeholder:text-[#F7ECEF]/50 focus:border-[#F5C56B] focus:outline-none"
                />
                <input
                  type="tel"
                  value={rsvp.phone}
                  onChange={(e) => rsvp.setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp"
                  className="w-full rounded-lg border border-[#F4B8C6]/30 bg-[#0D2E35] px-4 py-3 text-sm text-white placeholder:text-[#F7ECEF]/50 focus:border-[#F5C56B] focus:outline-none"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <select
                  value={rsvp.status}
                  onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                  className="w-full rounded-lg border border-[#F4B8C6]/30 bg-[#0D2E35] px-4 py-3 text-sm text-white focus:outline-none"
                >
                  <option value="attending">Attending</option>
                  <option value="declined">Sending Warm Wishes</option>
                </select>
                {rsvp.status === 'attending' && (
                  <select
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#F4B8C6]/30 bg-[#0D2E35] px-4 py-3 text-sm text-white tabular-nums focus:outline-none"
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
                className="w-full rounded-lg border border-[#F4B8C6]/30 bg-[#0D2E35] px-4 py-3 text-sm text-white placeholder:text-[#F7ECEF]/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={rsvp.submitting}
                className="w-full rounded-lg bg-[#F5C56B] py-3.5 text-xs font-semibold uppercase tracking-wider text-[#0D2E35] hover:bg-[#f9d58f] disabled:opacity-60"
              >
                {rsvp.submitting ? 'Sending...' : 'Confirm Attendance'}
              </button>
            </form>
          )}
        </section>
      </main>

      <footer className="border-t border-[#F4B8C6]/15 py-8 text-center">
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-[#F5C56B] hover:underline underline-offset-4"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Invitation on WhatsApp
        </a>
      </footer>
    </div>
  );
}
