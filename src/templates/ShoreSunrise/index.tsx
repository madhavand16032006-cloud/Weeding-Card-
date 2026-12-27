import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, RotateCcw, Share2, Sun } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function ShoreSunriseTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  skipOpening = false,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [opened, setOpened] = useState(skipOpening);
  const [sky, setSky] = useState<'dawn' | 'day' | 'dusk'>('dawn');
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const shoreArt = template.artworkUrl || '/src/assets/images/tpl_shore_temple_dawn_1798386851990.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const theme =
    sky === 'dawn'
      ? { bg: '#F7EDE2', text: '#2B2220', accent: '#B85D32', tint: 'from-[#F7B267]/25 to-transparent' }
      : sky === 'day'
        ? { bg: '#EEF4F4', text: '#1C2B2D', accent: '#1E636B', tint: 'from-[#7FC8D1]/20 to-transparent' }
        : { bg: '#182430', text: '#F4EAE0', accent: '#E8A866', tint: 'from-[#0D1620]/65 to-transparent' };

  return (
    <div className="relative min-h-screen font-sans overflow-x-clip transition-colors duration-300" style={{ backgroundColor: theme.bg, color: theme.text }}>
      {/* Rising Sun & Coastal Haze Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="shore-dawn"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.55 } }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#1D242C]"
          >
            <motion.div exit={{ scale: 1.08, opacity: 0 }} transition={{ duration: 0.9 }} className="absolute inset-0">
              <SafeImage src={shoreArt} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-[#1B222A]/45" />
            </motion.div>

            <motion.div
              exit={{ y: -90, opacity: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex flex-col items-center text-center px-6 text-[#FFF6EA]"
            >
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-gradient-to-b from-[#FFE3A3] via-[#F2AE5B] to-[#C86432] text-[#2B1B12] shadow-[0_0_60px_rgba(242,174,91,0.6)] cursor-pointer transition-transform hover:scale-105"
              >
                <Sun className="h-5 w-5 mb-0.5" />
                <span className="font-editorial text-sm font-semibold">Sunrise</span>
                <span className="text-[9px] uppercase tracking-wider">Open</span>
              </button>
              <p className="mt-6 font-tamil-script text-sm text-[#FFE3A3]">{template.tamilName}</p>
              <h1 className="font-editorial mt-2 text-4xl sm:text-5xl font-medium">
                {content.groomName} &amp; {content.brideName}
              </h1>
              <p className="mt-2 text-xs text-white/80">Tap the rising sun to begin</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Shore Panorama */}
      <header className="relative h-[470px] overflow-hidden">
        <SafeImage src={shoreArt} alt="Coastal granite temple at sunrise" className="h-full w-full object-cover" />
        <div className={`absolute inset-0 bg-gradient-to-b ${theme.tint}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/25 to-transparent" />

        <div className="absolute top-5 inset-x-5 flex items-center justify-between gap-2 z-10">
          <div className="flex items-center gap-1 bg-black/45 p-1 backdrop-blur-sm">
            {(['dawn', 'day', 'dusk'] as const).map((modeKey) => (
              <button
                key={modeKey}
                type="button"
                onClick={() => setSky(modeKey)}
                className={`px-3 py-1 text-[11px] font-medium capitalize ${
                  sky === modeKey ? 'bg-white text-[#1C242B]' : 'text-white/80'
                }`}
              >
                {modeKey}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setOpened(false)}
            className="inline-flex items-center gap-1 bg-black/45 px-3 py-1.5 text-[11px] text-white backdrop-blur-sm"
          >
            <RotateCcw className="h-3 w-3" />
            Replay
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1200px] px-6 pb-10 text-[#FFF7EC]">
          <p className="text-xs tracking-[0.22em] uppercase text-[#F7CA84]">{content.blessingLine}</p>
          <h1 className="font-editorial mt-2 text-[clamp(2.8rem,5.2vw,4.8rem)] font-medium leading-[1.04]">
            {content.groomName} &amp; {content.brideName}
          </h1>
          <p className="mt-2 text-sm text-white/85">
            {formatReadableDate(content.weddingDate)} · {content.venueName}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-16 space-y-16">
        <section className="grid gap-10 lg:grid-cols-12 items-center border-b border-current/12 pb-12">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-editorial text-4xl font-medium">{content.greetingHeading}</h2>
            <p className="text-[15px] leading-relaxed opacity-80">{content.invitationMessage}</p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-4 gap-3 text-center">
            {[
              { l: 'Days', v: countdown.days },
              { l: 'Hrs', v: countdown.hours },
              { l: 'Min', v: countdown.minutes },
              { l: 'Sec', v: countdown.seconds },
            ].map((item) => (
              <div key={item.l} className="border border-current/15 py-3">
                <p className="font-editorial text-3xl font-semibold tabular-nums" style={{ color: theme.accent }}>
                  {String(item.v).padStart(2, '0')}
                </p>
                <p className="text-[10px] uppercase opacity-65">{item.l}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          {content.events.map((ev) => (
            <article key={ev.id} className="border border-current/15 p-7 flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs tabular-nums" style={{ color: theme.accent }}>{formatShortDate(ev.date)} · {ev.startTime}</p>
                <h3 className="font-editorial mt-2 text-3xl font-medium">{ev.title}</h3>
                <p className="mt-3 text-sm leading-relaxed opacity-78">{ev.description}</p>
              </div>
              <div className="mt-6 border-t border-current/12 pt-4 text-xs">
                <p className="font-semibold">{ev.venue}</p>
                <p className="opacity-70">{ev.address}</p>
                {safeExternalHref(ev.mapsUrl) && (
                  <a href={safeExternalHref(ev.mapsUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 pt-2 font-medium underline underline-offset-4" style={{ color: theme.accent }}>
                    Directions <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </section>

        <section className="grid gap-6 sm:grid-cols-2">
          {content.photos.map((photo) => (
            <figure key={photo.id} className="border border-current/12 p-2.5">
              <div className="aspect-[16/10] overflow-hidden">
                <SafeImage src={photo.url} alt={photo.altText} className="h-full w-full object-cover" />
              </div>
              {photo.caption && <figcaption className="pt-2.5 text-xs opacity-70">{photo.caption}</figcaption>}
            </figure>
          ))}
        </section>

        {publicWishes.length > 0 && (
          <section className="grid gap-5 sm:grid-cols-3 border-t border-current/12 pt-12">
            {publicWishes.map((w) => (
              <blockquote key={w.id} className="border border-current/12 p-6">
                <p className="font-editorial text-lg italic">“{w.message}”</p>
                <footer className="mt-2 text-xs font-medium" style={{ color: theme.accent }}>— {w.guestName}</footer>
              </blockquote>
            ))}
          </section>
        )}

        <section className="mx-auto max-w-2xl border border-current/20 p-8 sm:p-10">
          <h2 className="font-editorial text-center text-4xl font-medium">Coastal Wedding RSVP</h2>
          {rsvp.submitted ? (
            <div className="mt-6 text-center py-6 space-y-2">
              <Check className="mx-auto h-8 w-8" style={{ color: theme.accent }} />
              <p className="font-editorial text-3xl">See You by the Shore, {rsvp.guestName}</p>
            </div>
          ) : (
            <form onSubmit={rsvp.submit} className="mt-6 space-y-4">
              {rsvp.error && <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2" role="alert">{rsvp.error}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <input type="text" required value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Your name *" className="w-full border border-current/25 bg-transparent px-4 py-3 text-sm focus:outline-none" />
                <input type="tel" value={rsvp.phone} onChange={(e) => rsvp.setPhone(e.target.value)} placeholder="Phone / WhatsApp" className="w-full border border-current/25 bg-transparent px-4 py-3 text-sm focus:outline-none" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <select value={rsvp.status} onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')} className="w-full border border-current/25 bg-transparent px-4 py-3 text-sm focus:outline-none">
                  <option value="attending">Joining at the Shore</option>
                  <option value="declined">Sending Blessings</option>
                </select>
                {rsvp.status === 'attending' && (
                  <select value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value))} className="w-full border border-current/25 bg-transparent px-4 py-3 text-sm tabular-nums focus:outline-none">
                    {[1, 2, 3, 4, 5, 6].map((n) => (<option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>))}
                  </select>
                )}
              </div>
              <textarea rows={3} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Share a wish..." className="w-full border border-current/25 bg-transparent px-4 py-3 text-sm focus:outline-none" />
              <button type="submit" disabled={rsvp.submitting} className="w-full py-3.5 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-60" style={{ backgroundColor: theme.accent }}>
                {rsvp.submitting ? 'Saving...' : 'Confirm Attendance'}
              </button>
            </form>
          )}
        </section>
      </main>

      <footer className="border-t border-current/12 py-8 text-center">
        <a href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4" style={{ color: theme.accent }}>
          <Share2 className="h-3.5 w-3.5" />
          Share on WhatsApp
        </a>
      </footer>
    </div>
  );
}
