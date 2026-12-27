import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const SILK_SWATCHES = [
  { name: 'Crimson Zari', primary: '#6C1222', border: '#D4A847', surface: '#FBF4EA' },
  { name: 'Peacock Silk', primary: '#0F4447', border: '#D8B154', surface: '#F2F7F6' },
  { name: 'Turmeric Gold', primary: '#8A4F11', border: '#E4BD5A', surface: '#FDF8EC' },
];

export default function KanchiCurtainTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  skipOpening = false,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [opened, setOpened] = useState(skipOpening);
  const [swatchIdx, setSwatchIdx] = useState(0);
  const [act, setAct] = useState<'welcome' | 'schedule' | 'story'>('welcome');
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const s = SILK_SWATCHES[swatchIdx];
  const silkArt = template.artworkUrl || '/src/assets/images/tpl_kanchi_silk_drapes_1798386853359.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="relative min-h-screen font-sans overflow-x-clip transition-colors duration-300" style={{ backgroundColor: s.surface, color: '#241418' }}>
      {/* Parting Kanchipuram Silk Sanctum Curtains (Thirai) */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="silk-curtain"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.6 } }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A070D] overflow-hidden"
          >
            {/* Left Drape */}
            <motion.div
              exit={{ x: '-102%', y: '-10%' }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r-4"
              style={{ borderColor: s.border, backgroundColor: s.primary }}
            >
              <SafeImage src={silkArt} alt="" className="h-full w-full object-cover opacity-80" />
            </motion.div>

            {/* Right Drape */}
            <motion.div
              exit={{ x: '102%', y: '-10%' }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l-4"
              style={{ borderColor: s.border, backgroundColor: s.primary }}
            >
              <SafeImage src={silkArt} alt="" className="h-full w-full object-cover opacity-80 scale-x-[-1]" />
            </motion.div>

            <motion.div
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative z-10 max-w-md px-8 py-10 text-center text-[#FFF6E5] bg-[#1D0509]/80 border-2 mx-4"
              style={{ borderColor: s.border }}
            >
              <p className="font-tamil-script text-sm" style={{ color: s.border }}>{template.tamilName}</p>
              <h1 className="font-editorial mt-3 text-4xl sm:text-5xl font-medium">
                {content.groomName} &amp; {content.brideName}
              </h1>
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-8 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#1D0509] cursor-pointer"
                style={{ backgroundColor: s.border }}
              >
                Part Silk Curtain
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Zari Header Bar with Live Silk Color Switcher */}
      <header className="sticky top-0 z-30 text-[#FFF8EB] border-b-4" style={{ backgroundColor: s.primary, borderColor: s.border }}>
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-3.5">
          <span className="font-editorial text-xl font-medium whitespace-nowrap">{content.monogram} Silk</span>
          <div className="flex items-center gap-2">
            {SILK_SWATCHES.map((sw, idx) => (
              <button
                key={sw.name}
                type="button"
                onClick={() => setSwatchIdx(idx)}
                title={sw.name}
                className={`h-6 w-6 rounded-full border-2 transition-transform ${swatchIdx === idx ? 'scale-110 border-white' : 'border-white/40'}`}
                style={{ backgroundColor: sw.primary }}
                aria-label={`Switch silk theme to ${sw.name}`}
              />
            ))}
            <button
              type="button"
              onClick={() => setOpened(false)}
              className="ml-2 inline-flex items-center gap-1 border border-white/35 px-2.5 py-1 text-[11px] text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Replay
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-6 py-12 space-y-16">
        {/* Three-Stage Act Navigation */}
        <div className="grid grid-cols-3 border-2 overflow-hidden" style={{ borderColor: s.primary }}>
          {([
            { id: 'welcome', label: 'Act I · Welcome' },
            { id: 'schedule', label: 'Act II · Events' },
            { id: 'story', label: 'Act III · Story' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setAct(item.id)}
              className="py-3.5 px-2 text-xs sm:text-sm font-medium transition-colors"
              style={{
                backgroundColor: act === item.id ? s.primary : 'transparent',
                color: act === item.id ? '#FFF8EB' : s.primary,
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {act === 'welcome' && (
            <motion.section
              key="welcome"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="grid gap-10 lg:grid-cols-12 items-center"
            >
              <div className="lg:col-span-6">
                <div className="border-4 p-2 bg-white" style={{ borderColor: s.border }}>
                  <div className="aspect-[4/3] overflow-hidden">
                    <SafeImage src={silkArt} alt="Kanchipuram silk drapes with jasmine garland" className="h-full w-full object-cover" />
                  </div>
                </div>
              </div>
              <div className="lg:col-span-6 space-y-5">
                <p className="font-tamil-script text-sm font-medium" style={{ color: s.primary }}>{content.blessingLine}</p>
                <h1 className="font-editorial text-5xl sm:text-6xl font-medium leading-[1.04]">
                  {content.groomName} &amp; {content.brideName}
                </h1>
                <p className="text-sm sm:text-base leading-relaxed opacity-80">{content.invitationMessage}</p>
                <p className="text-sm font-semibold tabular-nums" style={{ color: s.primary }}>
                  {formatReadableDate(content.weddingDate)} · {content.weddingTime}
                </p>
                <p className="text-xs opacity-70">{content.venueName}, {content.venueAddress}</p>
                <div className="flex gap-6 border-t pt-5 font-mono tabular-nums" style={{ borderColor: `${s.primary}30` }}>
                  <div><strong className="text-2xl">{countdown.days}</strong> <span className="text-[10px]">DAYS</span></div>
                  <div><strong className="text-2xl">{String(countdown.hours).padStart(2, '0')}</strong> <span className="text-[10px]">HRS</span></div>
                  <div><strong className="text-2xl">{String(countdown.minutes).padStart(2, '0')}</strong> <span className="text-[10px]">MIN</span></div>
                </div>
              </div>
            </motion.section>
          )}

          {act === 'schedule' && (
            <motion.section
              key="schedule"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="grid gap-6 md:grid-cols-3"
            >
              {content.events.map((ev) => (
                <article key={ev.id} className="bg-white border-t-4 p-7 flex flex-col justify-between shadow-xs" style={{ borderColor: s.primary }}>
                  <div>
                    <p className="font-mono text-xs tabular-nums" style={{ color: s.primary }}>{formatShortDate(ev.date)} · {ev.startTime}</p>
                    <h3 className="font-editorial mt-2 text-3xl font-medium">{ev.title}</h3>
                    {ev.tamilTitle && <p className="font-tamil-script text-xs mt-1 opacity-75">{ev.tamilTitle}</p>}
                    <p className="mt-3 text-sm leading-relaxed opacity-80">{ev.description}</p>
                  </div>
                  <div className="mt-6 border-t pt-4 text-xs" style={{ borderColor: `${s.primary}20` }}>
                    <p className="font-semibold">{ev.venue}</p>
                    <p className="opacity-70">{ev.address}</p>
                    {safeExternalHref(ev.mapsUrl) && (
                      <a href={safeExternalHref(ev.mapsUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 pt-2 font-medium underline underline-offset-4" style={{ color: s.primary }}>
                        Directions <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </motion.section>
          )}

          {act === 'story' && (
            <motion.section
              key="story"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-10"
            >
              <div className="grid gap-6 sm:grid-cols-2">
                {content.photos.map((photo) => (
                  <figure key={photo.id} className="bg-white border-2 p-2.5" style={{ borderColor: s.border }}>
                    <div className="aspect-[4/3] overflow-hidden">
                      <SafeImage src={photo.url} alt={photo.altText} className="h-full w-full object-cover" />
                    </div>
                    {photo.caption && <figcaption className="pt-2.5 text-center text-xs opacity-75">{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                {content.milestones.map((ms) => (
                  <div key={ms.id} className="border-t-2 pt-4" style={{ borderColor: s.border }}>
                    <p className="font-mono text-xs tabular-nums" style={{ color: s.primary }}>{ms.year}</p>
                    <h4 className="font-editorial text-2xl mt-1">{ms.title}</h4>
                    <p className="text-xs opacity-78 mt-1">{ms.description}</p>
                  </div>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {publicWishes.length > 0 && (
          <section className="grid gap-5 sm:grid-cols-3 border-t pt-12" style={{ borderColor: `${s.primary}20` }}>
            {publicWishes.map((w) => (
              <blockquote key={w.id} className="bg-white border p-6" style={{ borderColor: `${s.primary}20` }}>
                <p className="font-editorial text-lg italic">“{w.message}”</p>
                <footer className="mt-2 text-xs font-medium" style={{ color: s.primary }}>— {w.guestName}</footer>
              </blockquote>
            ))}
          </section>
        )}

        {/* Zari-Bordered RSVP */}
        <section className="mx-auto max-w-2xl bg-white border-4 p-8 sm:p-10" style={{ borderColor: s.border }}>
          <h2 className="font-editorial text-center text-4xl font-medium" style={{ color: s.primary }}>Kindly RSVP</h2>
          {rsvp.submitted ? (
            <div className="mt-6 text-center py-6 space-y-2">
              <Check className="mx-auto h-8 w-8" style={{ color: s.primary }} />
              <p className="font-editorial text-3xl">Thank you, {rsvp.guestName}</p>
            </div>
          ) : (
            <form onSubmit={rsvp.submit} className="mt-6 space-y-4">
              {rsvp.error && <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2" role="alert">{rsvp.error}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <input type="text" required value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Your name *" className="w-full border border-black/20 px-4 py-3 text-sm focus:outline-none" />
                <input type="tel" value={rsvp.phone} onChange={(e) => rsvp.setPhone(e.target.value)} placeholder="Phone / WhatsApp" className="w-full border border-black/20 px-4 py-3 text-sm focus:outline-none" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <select value={rsvp.status} onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')} className="w-full border border-black/20 px-4 py-3 text-sm focus:outline-none">
                  <option value="attending">Attending</option>
                  <option value="declined">Sending Blessings</option>
                </select>
                {rsvp.status === 'attending' && (
                  <select value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value))} className="w-full border border-black/20 px-4 py-3 text-sm tabular-nums focus:outline-none">
                    {[1, 2, 3, 4, 5, 6].map((n) => (<option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>))}
                  </select>
                )}
              </div>
              <textarea rows={3} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Leave a blessing..." className="w-full border border-black/20 px-4 py-3 text-sm focus:outline-none" />
              <button type="submit" disabled={rsvp.submitting} className="w-full py-3.5 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-60" style={{ backgroundColor: s.primary }}>
                {rsvp.submitting ? 'Saving...' : 'Confirm Attendance'}
              </button>
            </form>
          )}
        </section>
      </main>

      <footer className="py-8 text-center border-t" style={{ borderColor: `${s.primary}20` }}>
        <a href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4" style={{ color: s.primary }}>
          <Share2 className="h-3.5 w-3.5" />
          Share on WhatsApp
        </a>
      </footer>
    </div>
  );
}
