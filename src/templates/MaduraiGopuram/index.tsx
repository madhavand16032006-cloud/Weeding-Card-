import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const TIERS = [
  { id: 'sanctum', label: 'Inner Sanctum', tamil: 'கர்ப்பகிரகம்' },
  { id: 'mandapam', label: 'Events Tier', tamil: 'மண்டபம்' },
  { id: 'gallery', label: 'Sacred Frames', tamil: 'காட்சி' },
  { id: 'rsvp', label: 'Blessing Registry', tamil: 'பதிவு' },
] as const;

type TierId = (typeof TIERS)[number]['id'];

export default function MaduraiGopuramTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  skipOpening = false,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [opened, setOpened] = useState(skipOpening);
  const [tier, setTier] = useState<TierId>('sanctum');
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const doorArt = template.artworkUrl || '/src/assets/images/tpl_madurai_gopuram_1798386851268.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="relative min-h-screen bg-[#1A0D0E] text-[#FBF2E0] font-sans overflow-x-clip">
      {/* Bespoke 3D Carved Teakwood Gopuram Doors Opening Overlay */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="gopuram-gate"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.55 } }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#120809] overflow-hidden"
            style={{ perspective: '1400px' }}
          >
            {/* Left Swinging Door */}
            <motion.div
              exit={{ rotateY: -88, x: '-14%', opacity: 0.4 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r-2 border-[#D9A74A]/60 bg-[#23100E]"
            >
              <SafeImage src={doorArt} alt="" className="h-full w-[200%] max-w-none object-cover object-left" />
              <div className="absolute inset-0 bg-[#140708]/45" />
            </motion.div>

            {/* Right Swinging Door */}
            <motion.div
              exit={{ rotateY: 88, x: '14%', opacity: 0.4 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'right center' }}
              className="absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l-2 border-[#D9A74A]/60 bg-[#23100E]"
            >
              <SafeImage src={doorArt} alt="" className="h-full w-[200%] max-w-none -translate-x-1/2 object-cover object-right" />
              <div className="absolute inset-0 bg-[#140708]/45" />
            </motion.div>

            {/* Center Brass Lotus Knocker CTA */}
            <motion.div
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative z-10 flex flex-col items-center px-6 text-center max-w-md"
            >
              <p className="font-tamil-script text-sm tracking-wide text-[#F3C873]">
                {template.tamilName}
              </p>
              <h1 className="font-editorial mt-2 text-4xl sm:text-5xl font-medium text-[#FFF6E5]">
                {content.groomName} &amp; {content.brideName}
              </h1>
              <p className="mt-2 text-xs tracking-[0.22em] uppercase text-[#F3C873]/85">
                {formatShortDate(content.weddingDate)}
              </p>

              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-8 flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-[#F3C873] bg-[#2D1214]/90 text-[#F3C873] shadow-[0_0_40px_rgba(243,200,115,0.4)] transition-transform hover:scale-105 cursor-pointer"
              >
                <span className="font-editorial text-sm font-semibold">Open</span>
                <span className="text-[10px] tracking-[0.18em] uppercase">Doors</span>
              </button>
              <p className="mt-4 text-xs text-[#FBF2E0]/70">Tap to open the temple doors</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inner Madurai Temple Tier Experience */}
      <header className="sticky top-0 z-30 border-b border-[#D9A74A]/25 bg-[#1A0D0E]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-3.5 lg:px-10">
          <span className="font-editorial text-xl text-[#F3C873] whitespace-nowrap shrink-0">
            {content.monogram}
          </span>
          <nav className="hidden sm:flex items-center gap-6">
            {TIERS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTier(t.id)}
                className={`whitespace-nowrap text-xs font-medium pb-1 transition-colors ${
                  tier === t.id
                    ? 'border-b-2 border-[#F3C873] text-[#F3C873]'
                    : 'text-[#FBF2E0]/70 hover:text-[#FBF2E0]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setOpened(false)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-[#D9A74A]/40 px-3 py-1.5 text-[11px] font-medium text-[#F3C873] hover:bg-[#D9A74A]/15"
          >
            <RotateCcw className="h-3 w-3" />
            Replay Doors
          </button>
        </div>

        {/* Mobile Tier Bar */}
        <div className="flex sm:hidden overflow-x-auto gap-2 border-t border-[#D9A74A]/15 px-4 py-2">
          {TIERS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTier(t.id)}
              className={`whitespace-nowrap shrink-0 px-3 py-1.5 text-xs border ${
                tier === t.id ? 'border-[#F3C873] bg-[#6E1F27] text-white' : 'border-[#D9A74A]/20 text-[#FBF2E0]/75'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-5 py-12 lg:px-10 lg:py-16">
        <AnimatePresence mode="wait">
          {tier === 'sanctum' && (
            <motion.section
              key="sanctum"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="space-y-14"
            >
              {/* Stepped Gopuram Sanctum Hero */}
              <div className="grid gap-10 lg:grid-cols-12 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <p className="font-tamil-script text-sm text-[#F3C873]">{content.blessingLine}</p>
                  <h1 className="font-editorial text-[clamp(2.8rem,5.2vw,4.8rem)] font-medium leading-[1.04] text-[#FFF6E5] text-balance">
                    {content.groomName} <span className="italic text-[#F3C873]">&amp;</span> {content.brideName}
                  </h1>
                  <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#FBF2E0]/80">
                    {content.invitationMessage}
                  </p>

                  <div className="grid grid-cols-4 gap-3 max-w-md pt-3">
                    {[
                      { l: 'Days', v: countdown.days },
                      { l: 'Hrs', v: countdown.hours },
                      { l: 'Min', v: countdown.minutes },
                      { l: 'Sec', v: countdown.seconds },
                    ].map((c) => (
                      <div key={c.l} className="border border-[#D9A74A]/35 bg-[#2A1315] py-3 text-center">
                        <p className="font-editorial text-2xl font-semibold tabular-nums text-[#F3C873]">
                          {String(c.v).padStart(2, '0')}
                        </p>
                        <p className="text-[10px] uppercase tracking-wider text-[#FBF2E0]/60">{c.l}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setTier('mandapam')}
                      className="bg-[#D9A74A] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#1A0D0E] hover:bg-[#efc473]"
                    >
                      Explore Ceremonies
                    </button>
                    <button
                      type="button"
                      onClick={() => setTier('rsvp')}
                      className="border border-[#D9A74A]/50 px-6 py-3 text-xs font-medium text-[#F3C873] hover:bg-[#D9A74A]/10"
                    >
                      Register Blessing
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="overflow-hidden rounded-t-full border-4 border-[#D9A74A]/65 bg-[#2A1315] p-2">
                    <div className="aspect-[3/4] overflow-hidden rounded-t-full">
                      <SafeImage
                        src={content.couplePhotoUrl || doorArt}
                        alt={`${content.groomName} and ${content.brideName}`}
                        className="h-full w-full object-cover"
                        fallbackTitle={content.monogram}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Dual Family Plaques */}
              <div className="grid gap-6 md:grid-cols-2 border-t border-[#D9A74A]/20 pt-10">
                <div className="border border-[#D9A74A]/30 bg-[#261113] p-7">
                  <p className="text-xs tracking-[0.2em] uppercase text-[#F3C873]">Bride</p>
                  <h2 className="font-editorial mt-2 text-3xl">{content.brideName}</h2>
                  <p className="mt-1.5 text-sm text-[#FBF2E0]/75">{content.brideParents}</p>
                </div>
                <div className="border border-[#D9A74A]/30 bg-[#261113] p-7">
                  <p className="text-xs tracking-[0.2em] uppercase text-[#F3C873]">Groom</p>
                  <h2 className="font-editorial mt-2 text-3xl">{content.groomName}</h2>
                  <p className="mt-1.5 text-sm text-[#FBF2E0]/75">{content.groomParents}</p>
                </div>
              </div>
            </motion.section>
          )}

          {tier === 'mandapam' && (
            <motion.section
              key="mandapam"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="space-y-8"
            >
              <div>
                <p className="font-tamil-script text-sm text-[#F3C873]">சுப முகூர்த்த மண்டபம்</p>
                <h2 className="font-editorial mt-1 text-4xl sm:text-5xl font-medium">Ceremonies &amp; Timings</h2>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                {content.events.map((ev, idx) => (
                  <article key={ev.id} className="border-t-4 border-[#D9A74A] bg-[#281214] p-7 flex flex-col justify-between">
                    <div>
                      <p className="font-mono text-xs text-[#F3C873] tabular-nums">
                        Tier 0{idx + 1} · {formatShortDate(ev.date)}
                      </p>
                      <h3 className="font-editorial mt-2 text-3xl font-medium">{ev.title}</h3>
                      {ev.tamilTitle && <p className="font-tamil-script text-xs mt-1 text-[#F3C873]/90">{ev.tamilTitle}</p>}
                      <p className="mt-3 text-sm leading-relaxed text-[#FBF2E0]/78">{ev.description}</p>
                    </div>
                    <div className="mt-6 border-t border-[#D9A74A]/20 pt-4 text-xs space-y-1">
                      <p className="font-semibold tabular-nums">{ev.startTime}</p>
                      <p>{ev.venue}</p>
                      <p className="text-[#FBF2E0]/60">{ev.address}</p>
                      {safeExternalHref(ev.mapsUrl) && (
                        <a
                          href={safeExternalHref(ev.mapsUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 pt-2 text-[#F3C873] underline underline-offset-4"
                        >
                          Google Maps
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </motion.section>
          )}

          {tier === 'gallery' && (
            <motion.section
              key="gallery"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="space-y-12"
            >
              <h2 className="font-editorial text-4xl sm:text-5xl font-medium">Sacred Frames &amp; Story</h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {content.photos.map((photo) => (
                  <figure key={photo.id} className="border border-[#D9A74A]/35 bg-[#281214] p-3">
                    <div className="aspect-[4/3] overflow-hidden">
                      <SafeImage src={photo.url} alt={photo.altText} className="h-full w-full object-cover" fallbackTitle={content.monogram} />
                    </div>
                    {photo.caption && (
                      <figcaption className="pt-3 text-center text-xs text-[#F3C873]/85">{photo.caption}</figcaption>
                    )}
                  </figure>
                ))}
              </div>

              <div className="grid gap-5 md:grid-cols-3 border-t border-[#D9A74A]/20 pt-10">
                {content.milestones.map((ms) => (
                  <div key={ms.id} className="border border-[#D9A74A]/25 bg-[#241012] p-6">
                    <p className="font-mono text-xs text-[#F3C873] tabular-nums">{ms.year}</p>
                    <h3 className="font-editorial mt-2 text-2xl">{ms.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#FBF2E0]/75">{ms.description}</p>
                  </div>
                ))}
              </div>

              {publicWishes.length > 0 && (
                <div className="grid gap-5 sm:grid-cols-2 border-t border-[#D9A74A]/20 pt-10">
                  {publicWishes.map((w) => (
                    <blockquote key={w.id} className="border border-[#D9A74A]/25 bg-[#241012] p-6">
                      <p className="font-editorial text-xl italic">“{w.message}”</p>
                      <footer className="mt-2 text-xs text-[#F3C873]">— {w.guestName}</footer>
                    </blockquote>
                  ))}
                </div>
              )}
            </motion.section>
          )}

          {tier === 'rsvp' && (
            <motion.section
              key="rsvp"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="mx-auto max-w-2xl border-2 border-[#D9A74A]/50 bg-[#281214] p-8 sm:p-10"
            >
              <p className="font-tamil-script text-center text-sm text-[#F3C873]">ஆசிர்வாதப் பதிவு</p>
              <h2 className="font-editorial mt-1 text-center text-4xl font-medium">Confirm Your Presence</h2>
              <p className="mt-2 text-center text-xs text-[#FBF2E0]/65">
                {formatReadableDate(content.weddingDate)} · {content.venueName}
              </p>

              {rsvp.submitted ? (
                <div className="mt-8 text-center py-6 space-y-2">
                  <Check className="mx-auto h-8 w-8 text-[#F3C873]" />
                  <p className="font-editorial text-3xl">Vanakkam, {rsvp.guestName}</p>
                  <p className="text-sm text-[#FBF2E0]/75">Your blessing and RSVP have been received.</p>
                </div>
              ) : (
                <form onSubmit={rsvp.submit} className="mt-8 space-y-4">
                  {rsvp.error && (
                    <p className="text-xs text-red-100 border border-red-400/50 bg-red-950/60 px-3 py-2" role="alert">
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
                      className="w-full border border-[#D9A74A]/35 bg-[#1A0D0E] px-4 py-3 text-sm text-white placeholder:text-[#FBF2E0]/45 focus:border-[#F3C873] focus:outline-none"
                    />
                    <input
                      type="tel"
                      value={rsvp.phone}
                      onChange={(e) => rsvp.setPhone(e.target.value)}
                      placeholder="Phone / WhatsApp"
                      className="w-full border border-[#D9A74A]/35 bg-[#1A0D0E] px-4 py-3 text-sm text-white placeholder:text-[#FBF2E0]/45 focus:border-[#F3C873] focus:outline-none"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <select
                      value={rsvp.status}
                      onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                      className="w-full border border-[#D9A74A]/35 bg-[#1A0D0E] px-4 py-3 text-sm text-white focus:outline-none"
                    >
                      <option value="attending">Joyfully Attending</option>
                      <option value="declined">Sending Blessings</option>
                    </select>
                    {rsvp.status === 'attending' && (
                      <select
                        value={rsvp.guestCount}
                        onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                        className="w-full border border-[#D9A74A]/35 bg-[#1A0D0E] px-4 py-3 text-sm text-white tabular-nums focus:outline-none"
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
                    placeholder="Write your blessings..."
                    className="w-full border border-[#D9A74A]/35 bg-[#1A0D0E] px-4 py-3 text-sm text-white placeholder:text-[#FBF2E0]/45 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={rsvp.submitting}
                    className="w-full bg-[#D9A74A] py-3.5 text-xs font-semibold uppercase tracking-wider text-[#1A0D0E] hover:bg-[#efc473] disabled:opacity-60"
                  >
                    {rsvp.submitting ? 'Saving...' : 'Confirm Attendance'}
                  </button>
                </form>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-[#D9A74A]/15 py-8 text-center text-xs text-[#FBF2E0]/65">
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[#F3C873] hover:underline underline-offset-4"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Invitation on WhatsApp
        </a>
      </footer>
    </div>
  );
}
