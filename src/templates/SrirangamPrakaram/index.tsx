import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Compass, ExternalLink, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

type Direction = 'east' | 'south' | 'west' | 'north';

export default function SrirangamPrakaramTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  skipOpening = false,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [opened, setOpened] = useState(skipOpening);
  const [dir, setDir] = useState<Direction>('east');
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const directions: Array<{ id: Direction; label: string; sub: string }> = [
    { id: 'east', label: 'East Gate', sub: 'Welcome' },
    { id: 'south', label: 'South Gate', sub: 'Ceremonies' },
    { id: 'west', label: 'West Gate', sub: 'Story & Photos' },
    { id: 'north', label: 'North Gate', sub: 'RSVP Registry' },
  ];

  return (
    <div className="relative min-h-screen bg-[#FAF5EB] text-[#1D2540] font-sans overflow-x-clip">
      {/* Rotating Seven-Band Concentric Prakaram Iris Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="prakaram-iris"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.5 } }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B] overflow-hidden"
          >
            <motion.div
              exit={{ rotate: 45, scale: 2.3, opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-[380px] w-[380px] sm:h-[460px] sm:w-[460px] items-center justify-center"
            >
              {[100, 86, 72, 58, 44].map((pct, i) => (
                <div
                  key={pct}
                  style={{ width: `${pct}%`, height: `${pct}%` }}
                  className={`absolute rounded-full border ${
                    i % 2 === 0 ? 'border-[#D8B263]/65' : 'border-[#FAF5EB]/30 border-dashed'
                  }`}
                />
              ))}
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="relative z-10 flex h-32 w-32 flex-col items-center justify-center rounded-full bg-[#D8B263] text-[#18213B] text-center px-3 cursor-pointer transition-transform hover:scale-105 shadow-[0_0_50px_rgba(216,178,99,0.45)]"
              >
                <Compass className="h-5 w-5 mb-1" />
                <span className="font-editorial text-sm font-semibold">Enter</span>
                <span className="text-[9px] uppercase tracking-wider">Prakaram</span>
              </button>
            </motion.div>

            <div className="absolute bottom-10 text-center text-[#FAF5EB] px-6">
              <p className="font-tamil-script text-sm text-[#D8B263]">{template.tamilName}</p>
              <h1 className="font-editorial text-3xl mt-1">{content.groomName} &amp; {content.brideName}</h1>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Compass Header */}
      <header className="sticky top-0 z-30 border-b border-[#1D2540]/12 bg-[#FAF5EB]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-6 py-3.5">
          <span className="font-editorial text-xl font-medium text-[#1D2540]">{content.monogram} Prakaram</span>
          <button
            type="button"
            onClick={() => setOpened(false)}
            className="inline-flex items-center gap-1.5 border border-[#1D2540]/25 px-3 py-1.5 text-[11px] font-medium hover:border-[#B6882F]"
          >
            <RotateCcw className="h-3 w-3" />
            Replay Rings
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-6 py-12 space-y-12">
        {/* 4-Direction Gopuram Selector */}
        <nav className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {directions.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDir(d.id)}
              className={`border p-4 text-left transition-colors ${
                dir === d.id
                  ? 'border-[#1D2540] bg-[#1D2540] text-[#FAF5EB]'
                  : 'border-[#1D2540]/15 bg-white text-[#1D2540] hover:border-[#B6882F]'
              }`}
            >
              <span className={`block text-[10px] uppercase tracking-[0.18em] ${dir === d.id ? 'text-[#D8B263]' : 'text-[#B6882F]'}`}>
                {d.label}
              </span>
              <span className="font-editorial text-xl">{d.sub}</span>
            </button>
          ))}
        </nav>

        <AnimatePresence mode="wait">
          {dir === 'east' && (
            <motion.section
              key="east"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="bg-white border border-[#1D2540]/12 p-8 sm:p-14 text-center space-y-6"
            >
              <p className="font-tamil-script text-sm text-[#B6882F]">{content.blessingLine}</p>
              <h1 className="font-editorial text-[clamp(2.8rem,5.4vw,4.8rem)] font-medium leading-[1.04]">
                {content.groomName} <span className="italic text-[#B6882F]">&amp;</span> {content.brideName}
              </h1>
              <p className="mx-auto max-w-2xl text-sm sm:text-base leading-relaxed text-[#1D2540]/75">
                {content.invitationMessage}
              </p>
              <div className="mx-auto grid max-w-lg grid-cols-2 gap-6 border-y border-[#1D2540]/12 py-6 text-sm">
                <div>
                  <p className="font-editorial text-2xl">{content.brideName}</p>
                  <p className="text-xs text-[#1D2540]/65 mt-1">{content.brideParents}</p>
                </div>
                <div>
                  <p className="font-editorial text-2xl">{content.groomName}</p>
                  <p className="text-xs text-[#1D2540]/65 mt-1">{content.groomParents}</p>
                </div>
              </div>
              <p className="text-sm font-medium text-[#1D2540] tabular-nums">
                {formatReadableDate(content.weddingDate)} · {content.weddingTime} · {countdown.days} days remaining
              </p>
            </motion.section>
          )}

          {dir === 'south' && (
            <motion.section
              key="south"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="grid gap-6 md:grid-cols-3"
            >
              {content.events.map((ev, idx) => (
                <article key={ev.id} className="bg-white border border-[#1D2540]/12 p-7 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-xs text-[#B6882F] tabular-nums">Gopuram 0{idx + 1} · {formatShortDate(ev.date)}</p>
                    <h3 className="font-editorial mt-2 text-3xl font-medium">{ev.title}</h3>
                    {ev.tamilTitle && <p className="font-tamil-script text-xs mt-1 text-[#1D2540]/70">{ev.tamilTitle}</p>}
                    <p className="mt-3 text-sm leading-relaxed text-[#1D2540]/78">{ev.description}</p>
                  </div>
                  <div className="mt-6 border-t border-[#1D2540]/10 pt-4 text-xs space-y-1">
                    <p className="font-semibold tabular-nums">{ev.startTime}</p>
                    <p>{ev.venue}</p>
                    {safeExternalHref(ev.mapsUrl) && (
                      <a href={safeExternalHref(ev.mapsUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 pt-2 font-medium text-[#B6882F] underline underline-offset-4">
                        Directions <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </motion.section>
          )}

          {dir === 'west' && (
            <motion.section
              key="west"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-10"
            >
              <div className="grid gap-6 sm:grid-cols-2">
                {content.photos.map((photo) => (
                  <figure key={photo.id} className="bg-white border border-[#1D2540]/12 p-3">
                    <div className="aspect-[4/3] overflow-hidden">
                      <SafeImage src={photo.url} alt={photo.altText} className="h-full w-full object-cover" />
                    </div>
                    {photo.caption && <figcaption className="pt-3 text-center text-xs text-[#1D2540]/70">{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                {content.milestones.map((ms) => (
                  <div key={ms.id} className="bg-white border border-[#1D2540]/12 p-6">
                    <p className="font-mono text-xs text-[#B6882F] tabular-nums">{ms.year}</p>
                    <h4 className="font-editorial text-2xl mt-1">{ms.title}</h4>
                    <p className="text-xs text-[#1D2540]/75 mt-1">{ms.description}</p>
                  </div>
                ))}
              </div>
              {publicWishes.length > 0 && (
                <div className="grid gap-5 sm:grid-cols-3">
                  {publicWishes.map((w) => (
                    <blockquote key={w.id} className="bg-white border border-[#1D2540]/12 p-6">
                      <p className="font-editorial text-lg italic">“{w.message}”</p>
                      <footer className="mt-2 text-xs text-[#B6882F]">— {w.guestName}</footer>
                    </blockquote>
                  ))}
                </div>
              )}
            </motion.section>
          )}

          {dir === 'north' && (
            <motion.section
              key="north"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mx-auto max-w-2xl bg-white border border-[#1D2540]/15 p-8 sm:p-10"
            >
              <h2 className="font-editorial text-center text-4xl font-medium">Sanctum RSVP Registry</h2>
              {rsvp.submitted ? (
                <div className="mt-6 text-center py-6 space-y-2">
                  <Check className="mx-auto h-8 w-8 text-[#B6882F]" />
                  <p className="font-editorial text-3xl">Confirmed, {rsvp.guestName}</p>
                </div>
              ) : (
                <form onSubmit={rsvp.submit} className="mt-6 space-y-4">
                  {rsvp.error && <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2" role="alert">{rsvp.error}</p>}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input type="text" required value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Your name *" className="w-full border border-[#1D2540]/20 px-4 py-3 text-sm focus:outline-none" />
                    <input type="tel" value={rsvp.phone} onChange={(e) => rsvp.setPhone(e.target.value)} placeholder="Phone / WhatsApp" className="w-full border border-[#1D2540]/20 px-4 py-3 text-sm focus:outline-none" />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <select value={rsvp.status} onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')} className="w-full border border-[#1D2540]/20 px-4 py-3 text-sm focus:outline-none">
                      <option value="attending">Attending</option>
                      <option value="declined">Sending Blessings</option>
                    </select>
                    {rsvp.status === 'attending' && (
                      <select value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value))} className="w-full border border-[#1D2540]/20 px-4 py-3 text-sm tabular-nums focus:outline-none">
                        {[1, 2, 3, 4, 5, 6].map((n) => (<option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>))}
                      </select>
                    )}
                  </div>
                  <textarea rows={3} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Write a blessing..." className="w-full border border-[#1D2540]/20 px-4 py-3 text-sm focus:outline-none" />
                  <button type="submit" disabled={rsvp.submitting} className="w-full bg-[#1D2540] py-3.5 text-xs font-semibold uppercase tracking-wider text-[#FAF5EB] hover:bg-[#B6882F] transition-colors disabled:opacity-60">
                    {rsvp.submitting ? 'Saving...' : 'Confirm Attendance'}
                  </button>
                </form>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-[#1D2540]/12 py-8 text-center">
        <a href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D2540] hover:underline underline-offset-4">
          <Share2 className="h-3.5 w-3.5" />
          Share on WhatsApp
        </a>
      </footer>
    </div>
  );
}
