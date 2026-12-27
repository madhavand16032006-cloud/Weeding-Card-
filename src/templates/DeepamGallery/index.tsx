import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, Flame, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const FIVE_LAMPS = ['Blessing', 'Harmony', 'Joy', 'Family', 'Forever'];

export default function DeepamGalleryTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  skipOpening = false,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [opened, setOpened] = useState(skipOpening);
  const [litLamps, setLitLamps] = useState<Record<string, boolean>>({ Blessing: true });
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const litCount = Object.values(litLamps).filter(Boolean).length;
  const toggleLamp = (name: string) => setLitLamps((prev) => ({ ...prev, [name]: !prev[name] }));

  return (
    <div className="relative min-h-screen bg-[#160E09] text-[#FBF0DA] font-sans overflow-x-clip">
      {/* Tap-to-Light Brass Lamp Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="deepam-gate"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, delay: 0.35 } }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0C0704] px-6 text-center"
          >
            <motion.button
              type="button"
              onClick={() => setOpened(true)}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.96 }}
              className="flex h-32 w-32 flex-col items-center justify-center rounded-full border-2 border-[#E3A946] bg-[#1F120A] text-[#F7CA74] shadow-[0_0_60px_rgba(227,169,70,0.45)] cursor-pointer"
            >
              <Flame className="h-10 w-10 mb-1" />
              <span className="font-editorial text-sm font-semibold">Light Lamp</span>
            </motion.button>
            <p className="mt-7 font-tamil-script text-sm text-[#E3A946]">{template.tamilName}</p>
            <h1 className="font-editorial mt-2 text-4xl sm:text-5xl font-medium">
              {content.groomName} &amp; {content.brideName}
            </h1>
            <p className="mt-2 text-xs text-[#FBF0DA]/65">Tap the brass deepam to illuminate the hall</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Candlelit Header */}
      <header className="sticky top-0 z-30 border-b border-[#E3A946]/25 bg-[#160E09]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-6 py-3.5">
          <span className="font-editorial text-xl text-[#F7CA74]">{content.monogram} Deepam</span>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#F7CA74] tabular-nums">{litCount} / 5 Lamps Lit</span>
            <button
              type="button"
              onClick={() => setOpened(false)}
              className="inline-flex items-center gap-1 border border-[#E3A946]/35 px-3 py-1.5 text-[11px] text-[#F7CA74]"
            >
              <RotateCcw className="h-3 w-3" />
              Replay
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-6 py-16 space-y-20">
        {/* Warm Glow Hero + 5 Interactive Brass Lamps */}
        <section
          className="text-center space-y-7 py-10 rounded-3xl border border-[#E3A946]/25 px-6"
          style={{
            background: `radial-gradient(circle at 50% 35%, rgba(227,169,70,${0.08 + litCount * 0.04}) 0%, rgba(22,14,9,0.95) 68%)`,
          }}
        >
          <p className="font-tamil-script text-sm text-[#F7CA74]">{content.blessingLine}</p>
          <h1 className="font-editorial text-[clamp(2.8rem,5.4vw,5rem)] font-medium leading-[1.04]">
            {content.groomName} <span className="italic text-[#F7CA74]">&amp;</span> {content.brideName}
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base leading-relaxed text-[#FBF0DA]/80">
            {content.invitationMessage}
          </p>

          {/* 5 Symbolic Interactive Wedding Lamps */}
          <div className="pt-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#F7CA74] mb-4">
              Tap Each Lamp to Light a Blessing
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {FIVE_LAMPS.map((lamp) => {
                const isLit = !!litLamps[lamp];
                return (
                  <button
                    key={lamp}
                    type="button"
                    onClick={() => toggleLamp(lamp)}
                    className={`flex flex-col items-center gap-2 border px-5 py-4 transition-colors cursor-pointer ${
                      isLit
                        ? 'border-[#F7CA74] bg-[#2D1A0E] text-[#F7CA74]'
                        : 'border-[#E3A946]/25 bg-[#1B110B] text-[#FBF0DA]/60'
                    }`}
                  >
                    <Flame className={`h-5 w-5 ${isLit ? 'text-[#FFCA62]' : 'opacity-40'}`} />
                    <span className="text-xs font-medium">{lamp}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#F7CA74]/90 tabular-nums pt-2">
            {formatReadableDate(content.weddingDate)} · {countdown.days}d {String(countdown.hours).padStart(2, '0')}h {String(countdown.minutes).padStart(2, '0')}m
          </p>
        </section>

        {/* Events */}
        <section className="grid gap-6 md:grid-cols-3">
          {content.events.map((ev) => (
            <article key={ev.id} className="border border-[#E3A946]/30 bg-[#21150D] p-7 flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs text-[#F7CA74] tabular-nums">{formatShortDate(ev.date)} · {ev.startTime}</p>
                <h3 className="font-editorial mt-2 text-3xl">{ev.title}</h3>
                <p className="mt-3 text-sm text-[#FBF0DA]/78">{ev.description}</p>
              </div>
              <div className="mt-6 border-t border-[#E3A946]/15 pt-4 text-xs">
                <p className="font-semibold">{ev.venue}</p>
                {safeExternalHref(ev.mapsUrl) && (
                  <a href={safeExternalHref(ev.mapsUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 pt-2 text-[#F7CA74] underline underline-offset-4">
                    Directions <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </section>

        {/* Gallery */}
        <section className="grid gap-6 sm:grid-cols-2">
          {content.photos.map((photo) => (
            <figure key={photo.id} className="border border-[#E3A946]/30 bg-[#21150D] p-3">
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage src={photo.url} alt={photo.altText} className="h-full w-full object-cover" />
              </div>
              {photo.caption && <figcaption className="pt-3 text-center text-xs text-[#F7CA74]/85">{photo.caption}</figcaption>}
            </figure>
          ))}
        </section>

        {publicWishes.length > 0 && (
          <section className="grid gap-5 sm:grid-cols-3 border-t border-[#E3A946]/20 pt-12">
            {publicWishes.map((w) => (
              <blockquote key={w.id} className="border border-[#E3A946]/25 bg-[#21150D] p-6">
                <p className="font-editorial text-lg italic">“{w.message}”</p>
                <footer className="mt-2 text-xs text-[#F7CA74]">— {w.guestName}</footer>
              </blockquote>
            ))}
          </section>
        )}

        {/* Brass-Framed RSVP */}
        <section className="mx-auto max-w-2xl border-2 border-[#E3A946]/65 bg-[#21150D] p-8 sm:p-10">
          <h2 className="font-editorial text-center text-4xl text-[#F7CA74]">Confirm Your Attendance</h2>
          {rsvp.submitted ? (
            <div className="mt-6 text-center py-6 space-y-2">
              <Check className="mx-auto h-8 w-8 text-[#F7CA74]" />
              <p className="font-editorial text-3xl">Blessed to Host You, {rsvp.guestName}</p>
            </div>
          ) : (
            <form onSubmit={rsvp.submit} className="mt-6 space-y-4">
              {rsvp.error && <p className="text-xs text-red-100 border border-red-400 px-3 py-2" role="alert">{rsvp.error}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <input type="text" required value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Your name *" className="w-full border border-[#E3A946]/35 bg-[#160E09] px-4 py-3 text-sm text-white placeholder:text-[#FBF0DA]/45 focus:outline-none" />
                <input type="tel" value={rsvp.phone} onChange={(e) => rsvp.setPhone(e.target.value)} placeholder="Phone / WhatsApp" className="w-full border border-[#E3A946]/35 bg-[#160E09] px-4 py-3 text-sm text-white placeholder:text-[#FBF0DA]/45 focus:outline-none" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <select value={rsvp.status} onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')} className="w-full border border-[#E3A946]/35 bg-[#160E09] px-4 py-3 text-sm text-white focus:outline-none">
                  <option value="attending">Attending</option>
                  <option value="declined">Sending Blessings</option>
                </select>
                {rsvp.status === 'attending' && (
                  <select value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value))} className="w-full border border-[#E3A946]/35 bg-[#160E09] px-4 py-3 text-sm text-white tabular-nums focus:outline-none">
                    {[1, 2, 3, 4, 5, 6].map((n) => (<option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>))}
                  </select>
                )}
              </div>
              <textarea rows={3} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Write a blessing..." className="w-full border border-[#E3A946]/35 bg-[#160E09] px-4 py-3 text-sm text-white placeholder:text-[#FBF0DA]/45 focus:outline-none" />
              <button type="submit" disabled={rsvp.submitting} className="w-full bg-[#E3A946] py-3.5 text-xs font-semibold uppercase tracking-wider text-[#160E09] hover:bg-[#f6c76d] disabled:opacity-60">
                {rsvp.submitting ? 'Saving...' : 'Confirm Attendance'}
              </button>
            </form>
          )}
        </section>
      </main>

      <footer className="border-t border-[#E3A946]/20 py-8 text-center">
        <a href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-[#F7CA74] hover:underline underline-offset-4">
          <Share2 className="h-3.5 w-3.5" />
          Share on WhatsApp
        </a>
      </footer>
    </div>
  );
}
