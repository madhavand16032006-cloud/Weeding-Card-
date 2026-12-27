import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, RotateCcw, Share2, Sparkles } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function GrandCelebrationTemplate({
  content,
  theme,
  language,
  publicWishes = [],
  invitationSlug,
  mode,
  skipOpening = false,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [opened, setOpened] = useState(skipOpening || mode === 'editor');
  const [activeIdx, setActiveIdx] = useState(0);
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  // Rich auspicious royal plum/wine & champagne gold luxury evening palette
  const bg = theme.backgroundColor || '#3B1522';
  const textColor = theme.textColor || '#FAF3E6';
  const accent = theme.accentColor || '#DFB968';
  const tableArt = '/src/assets/images/tpl_tasting_menu_table_1798386310896.jpg';
  const lightsArt = '/src/assets/images/tpl_festival_courtyard_lights_1798386311615.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const d = new Date(`${content.weddingDate}T12:00:00`);
  const dayNum = Number.isNaN(d.getTime()) ? '' : String(d.getDate()).padStart(2, '0');
  const monthYr = Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <div className="relative min-h-screen overflow-x-clip font-sans" style={{ backgroundColor: bg, color: textColor }}>
      {/* 1. Cinema Gold Shutter Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="grand-shutter"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.55 } }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#2E0F19]"
          >
            <motion.div
              exit={{ y: '-100%' }}
              transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
              className="absolute inset-x-0 top-0 h-1/2 border-b border-[#DFB968]/60 bg-[#3B1522]"
            />
            <motion.div
              exit={{ y: '100%' }}
              transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
              className="absolute inset-x-0 bottom-0 h-1/2 border-t border-[#DFB968]/60 bg-[#3B1522]"
            />
            <motion.div
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative z-10 px-6 text-center text-[#FAF3E6]"
            >
              <Sparkles className="mx-auto h-6 w-6 text-[#DFB968]" />
              <p className="mt-4 text-[11px] tracking-[0.34em] uppercase text-[#DFB968]">
                A Grand Celebration
              </p>
              <h1 className="font-cinzel-script mt-3 text-4xl font-semibold tracking-wider sm:text-6xl">
                {content.groomName} &amp; {content.brideName}
              </h1>
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-8 cursor-pointer border-2 border-[#DFB968] bg-transparent px-10 py-3 text-xs font-semibold uppercase tracking-[0.26em] text-[#DFB968] transition-colors hover:bg-[#DFB968] hover:text-[#2E0F19]"
              >
                Reveal Suite
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Full-Screen Photography */}
      <header className="relative h-[520px] overflow-hidden">
        <SafeImage src={content.couplePhotoUrl || tableArt} alt="Grand celebration reception" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2E0F19] via-[#2E0F19]/45 to-transparent" />
        <button
          type="button"
          onClick={() => setOpened(false)}
          className="absolute right-5 top-5 z-10 inline-flex items-center gap-1 border border-[#DFB968]/60 bg-[#2E0F19]/75 px-3 py-1.5 text-[11px] text-[#DFB968] backdrop-blur-sm"
        >
          <RotateCcw className="h-3 w-3" />
          Replay
        </button>
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1100px] px-6 pb-12 text-center">
          <p className="text-[11px] tracking-[0.3em] uppercase text-[#DFB968]">{content.blessingLine}</p>
          <h1 className="font-cinzel-script mt-3 text-4xl font-semibold tracking-wide sm:text-6xl">
            {content.groomName} <span className="font-editorial italic text-[#DFB968]">&amp;</span> {content.brideName}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm opacity-85">{content.invitationMessage}</p>
        </div>
      </header>

      {/* Oversized Gold Date Reveal */}
      <section className="border-y py-14 px-6 text-center" style={{ borderColor: `${accent}44` }}>
        <p className="font-cinzel-script tabular-nums text-7xl font-semibold leading-none sm:text-8xl" style={{ color: accent }}>
          {dayNum}
        </p>
        <p className="mt-2 text-sm tracking-[0.28em] uppercase">{monthYr}</p>
        <p className="mt-1 text-xs opacity-75">{content.weddingTime} · {content.venueName}</p>
        {content.showCountdown && (
          <div className="mt-7 grid grid-cols-4 gap-3 max-w-md mx-auto tabular-nums">
            {[
              { k: 'Days', v: countdown.days },
              { k: 'Hrs', v: countdown.hours },
              { k: 'Min', v: countdown.minutes },
              { k: 'Sec', v: countdown.seconds },
            ].map((item) => (
              <div key={item.k} className="border py-3" style={{ borderColor: `${accent}44` }}>
                <p className="font-cinzel-script text-2xl font-semibold" style={{ color: accent }}>
                  {String(item.v).padStart(2, '0')}
                </p>
                <p className="text-[10px] uppercase tracking-widest opacity-70">{item.k}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Interactive Celebration Selector */}
      <section className="mx-auto max-w-[1000px] px-6 py-14">
        <p className="text-center text-[11px] tracking-[0.28em] uppercase" style={{ color: accent }}>
          Multi-Event Programme
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {content.events.map((ev, i) => (
            <button
              key={ev.id}
              type="button"
              onClick={() => setActiveIdx(i)}
              className="border px-4 py-2 text-xs font-medium uppercase tracking-wider transition-colors"
              style={{
                borderColor: activeIdx === i ? accent : `${accent}44`,
                backgroundColor: activeIdx === i ? accent : 'transparent',
                color: activeIdx === i ? '#2E0F19' : textColor,
              }}
            >
              {ev.title}
            </button>
          ))}
        </div>
        {content.events[activeIdx] && (
          <div className="mt-6 border p-8 text-center" style={{ borderColor: `${accent}55`, backgroundColor: 'rgba(255,255,255,0.04)' }}>
            <p className="text-xs tracking-[0.22em] uppercase" style={{ color: accent }}>
              {formatShortDate(content.events[activeIdx].date)} · {content.events[activeIdx].startTime}
            </p>
            <h3 className="font-cinzel-script mt-2 text-3xl font-semibold">
              {content.events[activeIdx].title}
            </h3>
            <p className="mx-auto mt-3 max-w-lg text-sm opacity-80">
              {content.events[activeIdx].description}
            </p>
            <p className="mt-3 text-xs font-semibold" style={{ color: accent }}>
              {content.events[activeIdx].venue}
            </p>
          </div>
        )}
      </section>

      {/* Editorial Gallery & Venue + Gold-Seal RSVP */}
      <section className="mx-auto max-w-[1040px] px-6 pb-14 grid gap-6 md:grid-cols-12">
        <div className="md:col-span-6 space-y-4">
          <div className="overflow-hidden border" style={{ borderColor: `${accent}55` }}>
            <SafeImage src={content.photos[0]?.url || lightsArt} alt="Grand courtyard lights" className="aspect-[16/10] w-full object-cover" />
          </div>
          <div className="border p-6 text-center" style={{ borderColor: `${accent}55` }}>
            <h3 className="font-cinzel-script text-2xl font-semibold">{content.venueName}</h3>
            <p className="mt-1.5 text-xs opacity-75">{content.venueAddress}</p>
            <p className="mt-1.5 text-xs" style={{ color: accent }}>{formatReadableDate(content.weddingDate)}</p>
            {safeExternalHref(content.venueMapsUrl) && (
              <a
                href={safeExternalHref(content.venueMapsUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 border px-5 py-2 text-xs uppercase tracking-wider"
                style={{ borderColor: accent, color: accent }}
              >
                Venue Map <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {content.allowRsvp && (
          <div className="md:col-span-6 border p-7" style={{ borderColor: `${accent}66`, backgroundColor: 'rgba(255,255,255,0.05)' }}>
            <h3 className="font-cinzel-script text-center text-2xl font-semibold" style={{ color: accent }}>
              {language === 'ta' ? 'அழைப்பை ஏற்க' : 'Gold-Seal RSVP'}
            </h3>
            {rsvp.submitted ? (
              <div className="py-10 text-center">
                <Check className="mx-auto h-7 w-7" style={{ color: accent }} />
                <p className="font-editorial mt-2 text-3xl">Honoured to host you, {rsvp.guestName}.</p>
              </div>
            ) : (
              <form onSubmit={rsvp.submit} className="mt-5 space-y-3">
                <input
                  required
                  value={rsvp.guestName}
                  onChange={(e) => rsvp.setGuestName(e.target.value)}
                  placeholder="Guest Name *"
                  className="w-full border bg-white/95 px-3.5 py-2.5 text-sm text-[#2E0F19]"
                  style={{ borderColor: `${accent}66` }}
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={rsvp.status}
                    onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                    className="border bg-white/95 px-3 py-2.5 text-sm text-[#2E0F19]"
                    style={{ borderColor: `${accent}66` }}
                  >
                    <option value="attending">Attending Gala</option>
                    <option value="declined">Regrets</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    className="border bg-white/95 px-3 py-2.5 text-sm text-[#2E0F19]"
                    style={{ borderColor: `${accent}66` }}
                  />
                </div>
                <textarea
                  rows={2}
                  value={rsvp.message}
                  onChange={(e) => rsvp.setMessage(e.target.value)}
                  placeholder="Your toast or wish..."
                  className="w-full border bg-white/95 px-3.5 py-2 text-sm text-[#2E0F19]"
                  style={{ borderColor: `${accent}66` }}
                />
                {rsvp.error && <p className="text-xs text-red-300">{rsvp.error}</p>}
                <button
                  type="submit"
                  disabled={rsvp.submitting}
                  className="w-full py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#2E0F19]"
                  style={{ backgroundColor: accent }}
                >
                  {rsvp.submitting ? 'Confirming...' : 'Confirm Attendance'}
                </button>
              </form>
            )}
          </div>
        )}
      </section>

      {publicWishes.length > 0 && (
        <div className="mx-auto max-w-[1040px] px-6 pb-8 grid gap-3 sm:grid-cols-2">
          {publicWishes.slice(0, 4).map((w) => (
            <p key={w.id} className="border-l-2 pl-3 text-xs italic opacity-80" style={{ borderColor: accent }}>
              “{w.message}” — <strong>{w.guestName}</strong>
            </p>
          ))}
        </div>
      )}

      <footer className="border-t py-10 text-center" style={{ borderColor: `${accent}33` }}>
        <p className="font-cinzel-script text-2xl tracking-wide" style={{ color: accent }}>
          {content.groomName} &amp; {content.brideName}
        </p>
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 border border-[#DFB968]/70 px-5 py-2 text-xs text-[#DFB968]"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Grand Invite
        </a>
      </footer>
    </div>
  );
}
