import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

function CathedralArch({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 120 150" className="mx-auto h-24 w-auto" aria-hidden="true">
      <path d="M16 144 V72 Q16 20 60 8 Q104 20 104 72 V144 Z" fill="none" stroke={accent} strokeWidth="2" />
      <path d="M28 144 V74 Q28 32 60 22 Q92 32 92 74 V144" fill={accent} fillOpacity="0.06" stroke={accent} strokeWidth="1" />
      <line x1="60" y1="36" x2="60" y2="86" stroke={accent} strokeWidth="1.8" />
      <line x1="42" y1="54" x2="78" y2="54" stroke={accent} strokeWidth="1.8" />
    </svg>
  );
}

export default function SacredVowsTemplate({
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
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const bg = theme.backgroundColor || '#FCFBF8';
  const textColor = theme.textColor || '#2C2A27';
  const accent = theme.accentColor || '#B09257';
  const archArt = '/src/assets/images/tpl_glasshouse_conservatory_1798386310930.jpg';
  const hallArt = '/src/assets/images/tpl_museum_gallery_hall_1798386310601.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="relative min-h-screen overflow-x-clip font-sans" style={{ backgroundColor: bg, color: textColor }}>
      {/* 1. Church Arch Window Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="sacred-window"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.5 } }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#F4F0E7]"
          >
            <motion.div
              exit={{ x: '-55%', opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 w-1/2 border-r border-[#B09257]/55 bg-[#EFEAE0]"
            />
            <motion.div
              exit={{ x: '55%', opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 right-0 w-1/2 border-l border-[#B09257]/55 bg-[#EFEAE0]"
            />
            <motion.div
              exit={{ scale: 1.06, opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="relative z-10 flex flex-col items-center px-6 text-center"
            >
              <CathedralArch accent={accent} />
              <p className="mt-4 text-[11px] tracking-[0.28em] uppercase" style={{ color: accent }}>
                Holy Matrimony
              </p>
              <h1 className="font-editorial mt-2 text-4xl font-light sm:text-5xl">
                {content.groomName} &amp; {content.brideName}
              </h1>
              <p className="mt-1.5 text-xs tracking-[0.18em] opacity-65">
                {formatShortDate(content.weddingDate)}
              </p>
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-7 cursor-pointer rounded-full border px-8 py-2.5 text-xs font-medium tracking-[0.22em] uppercase transition-colors hover:bg-white"
                style={{ borderColor: accent, color: accent }}
              >
                Open Invitation
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b px-6 py-3 backdrop-blur-sm" style={{ backgroundColor: `${bg}ee`, borderColor: `${accent}30` }}>
        <span className="font-editorial text-lg tracking-wide" style={{ color: accent }}>{content.monogram}</span>
        <button
          type="button"
          onClick={() => setOpened(false)}
          className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px]"
          style={{ borderColor: `${accent}66`, color: accent }}
        >
          <RotateCcw className="h-3 w-3" />
          Replay
        </button>
      </header>

      {/* 2. Centered Archway Portrait & Vow Message */}
      <section className="mx-auto max-w-[820px] px-6 py-12 text-center">
        <p className="text-[11px] tracking-[0.26em] uppercase" style={{ color: accent }}>
          {content.blessingLine}
        </p>
        <div
          className="mx-auto mt-6 max-w-sm overflow-hidden rounded-t-[200px] border-2 p-2.5"
          style={{ borderColor: `${accent}88` }}
        >
          <div className="aspect-[3/4] overflow-hidden rounded-t-[190px]">
            <SafeImage src={content.couplePhotoUrl || archArt} alt="Wedding ceremony arch" className="h-full w-full object-cover" />
          </div>
        </div>
        <h1 className="font-editorial mt-7 text-4xl font-light sm:text-6xl">
          {content.groomName} <span className="italic" style={{ color: accent }}>&amp;</span> {content.brideName}
        </h1>
        <p className="mx-auto mt-4 max-w-lg font-editorial text-xl italic leading-relaxed opacity-80">
          “{content.invitationMessage}”
        </p>
        {content.showCountdown && (
          <p className="mt-5 text-xs tracking-[0.22em] uppercase" style={{ color: accent }}>
            {countdown.days} Days · {countdown.hours} Hours · {countdown.minutes} Mins
          </p>
        )}
      </section>

      {/* 3. Two-Column Printed Program: Ceremony & Reception */}
      <section className="border-y py-12 px-6" style={{ borderColor: `${accent}26`, backgroundColor: '#F6F2E9' }}>
        <div className="mx-auto max-w-[920px]">
          <CathedralArch accent={accent} />
          <h2 className="font-editorial mt-3 text-center text-3xl font-light">Ceremony &amp; Reception</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {content.events.map((ev) => (
              <div key={ev.id} className="rounded-t-[80px] border bg-white p-7 text-center text-[#2C2A27]" style={{ borderColor: `${accent}44` }}>
                <p className="text-[11px] font-medium tracking-[0.22em] uppercase" style={{ color: accent }}>
                  {formatShortDate(ev.date)} · {ev.startTime}
                </p>
                <h3 className="font-editorial mt-2 text-2xl font-medium">{ev.title}</h3>
                <p className="mt-2 text-xs leading-relaxed opacity-75">{ev.description}</p>
                <p className="mt-3 text-xs font-semibold">{ev.venue}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Story & Venue */}
      <section className="mx-auto max-w-[920px] px-6 py-12 grid gap-8 md:grid-cols-12 md:items-center">
        <div className="md:col-span-6 overflow-hidden rounded-t-[120px] border p-2" style={{ borderColor: `${accent}55` }}>
          <SafeImage src={content.photos[0]?.url || hallArt} alt="Reception venue hall" className="aspect-[4/3] w-full rounded-t-[112px] object-cover" />
        </div>
        <div className="md:col-span-6 text-center md:text-left space-y-3">
          <p className="text-[11px] tracking-[0.24em] uppercase" style={{ color: accent }}>Venue &amp; Directions</p>
          <h3 className="font-editorial text-3xl font-light">{content.venueName}</h3>
          <p className="text-sm leading-relaxed opacity-75">{content.venueAddress}</p>
          <p className="text-xs font-medium" style={{ color: accent }}>{formatReadableDate(content.weddingDate)} · {content.weddingTime}</p>
          {safeExternalHref(content.venueMapsUrl) && (
            <a
              href={safeExternalHref(content.venueMapsUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 rounded-full border px-6 py-2 text-xs font-medium"
              style={{ borderColor: accent, color: accent }}
            >
              Open Church Map <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </section>

      {/* 5. Printed Card RSVP */}
      {content.allowRsvp && (
        <section className="mx-auto max-w-lg px-6 pb-14">
          <div className="border bg-white p-8 text-center shadow-sm" style={{ borderColor: `${accent}55` }}>
            <h2 className="font-editorial text-3xl font-light">
              {language === 'ta' ? 'வருகையை உறுதிப்படுத்தவும்' : 'Kindly Respond'}
            </h2>
            {rsvp.submitted ? (
              <div className="py-6">
                <Check className="mx-auto h-6 w-6" style={{ color: accent }} />
                <p className="font-editorial mt-2 text-2xl">With gratitude, {rsvp.guestName}.</p>
              </div>
            ) : (
              <form onSubmit={rsvp.submit} className="mt-5 space-y-3 text-left">
                <input
                  required
                  value={rsvp.guestName}
                  onChange={(e) => rsvp.setGuestName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full border px-3.5 py-2.5 text-sm text-[#2C2A27]"
                  style={{ borderColor: `${accent}44` }}
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={rsvp.status}
                    onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                    className="border px-3 py-2.5 text-sm text-[#2C2A27]"
                    style={{ borderColor: `${accent}44` }}
                  >
                    <option value="attending">Joyfully Attending</option>
                    <option value="declined">In Spirit</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    className="border px-3 py-2.5 text-sm text-[#2C2A27]"
                    style={{ borderColor: `${accent}44` }}
                  />
                </div>
                <textarea
                  rows={2}
                  value={rsvp.message}
                  onChange={(e) => rsvp.setMessage(e.target.value)}
                  placeholder="A blessing for our new home..."
                  className="w-full border px-3.5 py-2 text-sm text-[#2C2A27]"
                  style={{ borderColor: `${accent}44` }}
                />
                {rsvp.error && <p className="text-xs text-red-600">{rsvp.error}</p>}
                <button
                  type="submit"
                  disabled={rsvp.submitting}
                  className="w-full rounded-full py-2.5 text-xs font-medium tracking-[0.2em] uppercase text-white"
                  style={{ backgroundColor: accent }}
                >
                  {rsvp.submitting ? 'Sending...' : 'Confirm RSVP'}
                </button>
              </form>
            )}
          </div>
          {publicWishes.length > 0 && (
            <div className="mt-5 space-y-2 text-center">
              {publicWishes.slice(0, 3).map((w) => (
                <p key={w.id} className="text-xs italic opacity-75">“{w.message}” — {w.guestName}</p>
              ))}
            </div>
          )}
        </section>
      )}

      <footer className="border-t py-10 text-center" style={{ borderColor: `${accent}30`, backgroundColor: '#F6F2E9' }}>
        <p className="font-editorial text-2xl font-light">{content.groomName} &amp; {content.brideName}</p>
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border bg-white px-5 py-2 text-xs"
          style={{ borderColor: accent, color: accent }}
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Invitation
        </a>
      </footer>
    </div>
  );
}
