import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Check, ExternalLink, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function ChidambaramArchTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  skipOpening = false,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [opened, setOpened] = useState(skipOpening);
  const [bellCount, setBellCount] = useState(0);
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="relative min-h-screen bg-[#150E0B] text-[#F7E9CE] font-sans overflow-x-clip">
      {/* Golden Flaming Thiruvachi Bronze Arch Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="bronze-arch"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.45 } }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0E0907] px-6 text-center overflow-hidden"
          >
            <motion.div
              exit={{ scale: 2.4, opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-[320px] w-[320px] sm:h-[380px] sm:w-[380px] items-center justify-center"
            >
              <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full" aria-hidden="true">
                <circle cx="120" cy="120" r="106" fill="none" stroke="#D9A146" strokeWidth="3" />
                <circle cx="120" cy="120" r="94" fill="none" stroke="#F6CE7B" strokeWidth="1" strokeDasharray="4 6" />
                {Array.from({ length: 24 }).map((_, i) => {
                  const angle = (i * 15 * Math.PI) / 180;
                  const x1 = 120 + Math.cos(angle) * 106;
                  const y1 = 120 + Math.sin(angle) * 106;
                  const x2 = 120 + Math.cos(angle) * 116;
                  const y2 = 120 + Math.sin(angle) * 116;
                  return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#F6CE7B" strokeWidth="2.5" strokeLinecap="round" />;
                })}
              </svg>

              <div className="relative z-10 flex flex-col items-center px-6">
                <p className="font-tamil-script text-xs text-[#F6CE7B]">{template.tamilName}</p>
                <h1 className="font-editorial mt-2 text-3xl sm:text-4xl font-medium">
                  {content.groomName} &amp; {content.brideName}
                </h1>
                <button
                  type="button"
                  onClick={() => setOpened(true)}
                  className="mt-6 rounded-full border-2 border-[#F6CE7B] bg-[#2D1A12] px-7 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F6CE7B] hover:bg-[#F6CE7B] hover:text-[#150E0B] cursor-pointer"
                >
                  Enter Hall of Gold
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#D9A146]/25 bg-[#150E0B]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-6 py-3.5">
          <span className="font-editorial text-xl text-[#F6CE7B]">{content.monogram} Hall of Gold</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBellCount((c) => c + 1)}
              className="inline-flex items-center gap-1.5 border border-[#D9A146]/45 px-3 py-1.5 text-[11px] font-medium text-[#F6CE7B] hover:bg-[#D9A146]/15"
            >
              <Bell className="h-3.5 w-3.5" />
              Ring Bell {bellCount > 0 ? `(${bellCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setOpened(false)}
              className="inline-flex items-center gap-1 border border-[#D9A146]/30 px-2.5 py-1.5 text-[11px] text-[#F7E9CE]/80"
            >
              <RotateCcw className="h-3 w-3" />
              Replay
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-6 py-16 space-y-20">
        {/* Circular Bronze Halo Hero */}
        <section className="grid gap-12 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 text-center lg:text-left space-y-5">
            <p className="font-tamil-script text-sm text-[#F6CE7B]">{content.blessingLine}</p>
            <h1 className="font-editorial text-[clamp(2.8rem,5.2vw,4.8rem)] font-medium leading-[1.04]">
              {content.groomName} <span className="italic text-[#F6CE7B]">&amp;</span> {content.brideName}
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#F7E9CE]/80">{content.invitationMessage}</p>
            <p className="text-xs tracking-[0.18em] uppercase text-[#F6CE7B]">
              {formatReadableDate(content.weddingDate)} · {content.venueName}
            </p>
            <div className="flex flex-wrap justify-center lg:justify-start gap-6 pt-3 font-mono tabular-nums border-t border-[#D9A146]/25">
              <div><strong className="text-2xl text-[#F6CE7B]">{countdown.days}</strong> <span className="text-[10px] opacity-65">DAYS</span></div>
              <div><strong className="text-2xl text-[#F6CE7B]">{String(countdown.hours).padStart(2, '0')}</strong> <span className="text-[10px] opacity-65">HRS</span></div>
              <div><strong className="text-2xl text-[#F6CE7B]">{String(countdown.minutes).padStart(2, '0')}</strong> <span className="text-[10px] opacity-65">MIN</span></div>
              <div><strong className="text-2xl text-[#F6CE7B]">{String(countdown.seconds).padStart(2, '0')}</strong> <span className="text-[10px] opacity-65">SEC</span></div>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <div className="relative h-80 w-80 sm:h-96 sm:w-96 rounded-full border-4 border-[#D9A146] p-3">
              <div className="h-full w-full overflow-hidden rounded-full border border-[#F6CE7B]/50">
                <SafeImage src={content.couplePhotoUrl || ''} alt={content.monogram} className="h-full w-full object-cover" fallbackTitle={content.monogram} />
              </div>
            </div>
          </div>
        </section>

        {/* Events in Copper Plates */}
        <section className="grid gap-6 md:grid-cols-3">
          {content.events.map((ev, idx) => (
            <article key={ev.id} className="border border-[#D9A146]/40 bg-[#22150F] p-7 flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs text-[#F6CE7B] tabular-nums">Beat 0{idx + 1} · {formatShortDate(ev.date)}</p>
                <h3 className="font-editorial mt-2 text-3xl">{ev.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#F7E9CE]/78">{ev.description}</p>
              </div>
              <div className="mt-6 border-t border-[#D9A146]/20 pt-4 text-xs">
                <p className="font-semibold tabular-nums">{ev.startTime}</p>
                <p>{ev.venue}</p>
                {safeExternalHref(ev.mapsUrl) && (
                  <a href={safeExternalHref(ev.mapsUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 pt-2 text-[#F6CE7B] underline underline-offset-4">
                    Directions <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </section>

        <section className="grid gap-6 sm:grid-cols-2">
          {content.photos.map((photo) => (
            <figure key={photo.id} className="border border-[#D9A146]/35 bg-[#22150F] p-3">
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage src={photo.url} alt={photo.altText} className="h-full w-full object-cover" />
              </div>
              {photo.caption && <figcaption className="pt-3 text-center text-xs text-[#F6CE7B]/85">{photo.caption}</figcaption>}
            </figure>
          ))}
        </section>

        {publicWishes.length > 0 && (
          <section className="grid gap-5 sm:grid-cols-3 border-t border-[#D9A146]/20 pt-12">
            {publicWishes.map((w) => (
              <blockquote key={w.id} className="border border-[#D9A146]/25 bg-[#22150F] p-6">
                <p className="font-editorial text-lg italic">“{w.message}”</p>
                <footer className="mt-2 text-xs text-[#F6CE7B]">— {w.guestName}</footer>
              </blockquote>
            ))}
          </section>
        )}

        {/* Copper-Plate RSVP */}
        <section className="mx-auto max-w-2xl border-2 border-[#D9A146] bg-[#22150F] p-8 sm:p-10">
          <h2 className="font-editorial text-center text-4xl text-[#F6CE7B]">Engrave Your Blessing</h2>
          {rsvp.submitted ? (
            <div className="mt-6 text-center py-6 space-y-2">
              <Check className="mx-auto h-8 w-8 text-[#F6CE7B]" />
              <p className="font-editorial text-3xl">Recorded, {rsvp.guestName}</p>
            </div>
          ) : (
            <form onSubmit={rsvp.submit} className="mt-6 space-y-4">
              {rsvp.error && <p className="text-xs text-red-100 border border-red-400 px-3 py-2" role="alert">{rsvp.error}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <input type="text" required value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Your name *" className="w-full border border-[#D9A146]/35 bg-[#150E0B] px-4 py-3 text-sm text-white placeholder:text-[#F7E9CE]/45 focus:outline-none" />
                <input type="tel" value={rsvp.phone} onChange={(e) => rsvp.setPhone(e.target.value)} placeholder="Phone / WhatsApp" className="w-full border border-[#D9A146]/35 bg-[#150E0B] px-4 py-3 text-sm text-white placeholder:text-[#F7E9CE]/45 focus:outline-none" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <select value={rsvp.status} onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')} className="w-full border border-[#D9A146]/35 bg-[#150E0B] px-4 py-3 text-sm text-white focus:outline-none">
                  <option value="attending">Attending</option>
                  <option value="declined">Sending Blessings</option>
                </select>
                {rsvp.status === 'attending' && (
                  <select value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value))} className="w-full border border-[#D9A146]/35 bg-[#150E0B] px-4 py-3 text-sm text-white tabular-nums focus:outline-none">
                    {[1, 2, 3, 4, 5, 6].map((n) => (<option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>))}
                  </select>
                )}
              </div>
              <textarea rows={3} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Write a blessing..." className="w-full border border-[#D9A146]/35 bg-[#150E0B] px-4 py-3 text-sm text-white placeholder:text-[#F7E9CE]/45 focus:outline-none" />
              <button type="submit" disabled={rsvp.submitting} className="w-full bg-[#D9A146] py-3.5 text-xs font-semibold uppercase tracking-wider text-[#150E0B] hover:bg-[#efc26f] disabled:opacity-60">
                {rsvp.submitting ? 'Saving...' : 'Confirm Attendance'}
              </button>
            </form>
          )}
        </section>
      </main>

      <footer className="border-t border-[#D9A146]/20 py-8 text-center">
        <a href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-[#F6CE7B] hover:underline underline-offset-4">
          <Share2 className="h-3.5 w-3.5" />
          Share on WhatsApp
        </a>
      </footer>
    </div>
  );
}
