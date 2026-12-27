import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, MapPin, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

function AthangudiStrip({ primary, accent }: { primary: string; accent: string }) {
  return (
    <div
      className="h-4 w-full"
      style={{
        backgroundImage: `repeating-linear-gradient(45deg, ${primary} 0 12px, #B45A32 12px 24px, ${accent} 24px 36px, #F6EBDA 36px 48px)`,
      }}
      aria-hidden="true"
    />
  );
}

export default function ChettinadHeritageTemplate({
  template,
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

  const bg = theme.backgroundColor || '#F4ECDF';
  const textColor = theme.textColor || '#1E2D24';
  const accent = theme.accentColor || '#1E4A3B';
  const terracotta = '#A84B2A';
  const brass = '#C99B47';
  const mansionArt = template.artworkUrl || '/src/assets/images/tpl_chettinad_heritage_1798382658457.jpg';
  const tileArt = '/src/assets/images/karaikudi_athangudi_tiles_1798385757843.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="relative min-h-screen overflow-x-clip font-sans" style={{ backgroundColor: bg, color: textColor }}>
      {/* 1. Teakwood Valavu Mansion Double Doors Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="chettinad-doors"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.5 } }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#1D342B]"
          >
            <motion.div
              exit={{ x: '-100%' }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 w-1/2 border-r-4 border-[#C99B47]"
              style={{ background: 'repeating-linear-gradient(0deg, #3D2418 0 32px, #311C12 32px 34px)' }}
            />
            <motion.div
              exit={{ x: '100%' }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 right-0 w-1/2 border-l-4 border-[#C99B47]"
              style={{ background: 'repeating-linear-gradient(0deg, #3D2418 0 32px, #311C12 32px 34px)' }}
            />
            <motion.div
              exit={{ scale: 0.88, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative z-10 max-w-sm px-6 text-center text-[#FBF2E0]"
            >
              <p className="font-tamil-script text-xs tracking-[0.2em] text-[#E6C27A]">
                செட்டிநாட்டு பாரம்பரிய அழைப்பிதழ்
              </p>
              <h1 className="font-editorial mt-3 text-4xl font-medium sm:text-5xl">
                {content.groomName} &amp; {content.brideName}
              </h1>
              <p className="mt-2 text-xs tracking-[0.22em] uppercase text-[#E6C27A]">
                {formatShortDate(content.weddingDate)}
              </p>
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-7 flex mx-auto h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-[#E6C27A] bg-[#1E4A3B] text-[#FBF2E0] shadow-xl hover:scale-105 transition-transform"
              >
                <span className="font-editorial text-sm font-semibold">Open</span>
                <span className="text-[9px] uppercase tracking-widest text-[#E6C27A]">Mansion</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AthangudiStrip primary={accent} accent={brass} />
      <header className="sticky top-0 z-30 flex items-center justify-between border-b px-5 py-3 backdrop-blur-sm" style={{ backgroundColor: `${bg}ee`, borderColor: `${accent}33` }}>
        <span className="font-editorial text-lg font-semibold" style={{ color: accent }}>
          {template.name}
        </span>
        <button
          type="button"
          onClick={() => setOpened(false)}
          className="inline-flex items-center gap-1 border px-3 py-1 text-[11px]"
          style={{ borderColor: terracotta, color: terracotta }}
        >
          <RotateCcw className="h-3 w-3" />
          Replay
        </button>
      </header>

      {/* 2. Mansion Courtyard Split Hero */}
      <section className="mx-auto grid max-w-[1060px] gap-8 px-6 py-12 md:grid-cols-12 md:items-center">
        <div className="md:col-span-6 overflow-hidden border-4 p-1.5" style={{ borderColor: brass }}>
          <SafeImage src={mansionArt} alt="Chettinad heritage mansion" className="aspect-[4/3] w-full object-cover" />
        </div>
        <div className="md:col-span-6">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase" style={{ color: terracotta }}>
            {content.blessingLine}
          </p>
          <h1 className="font-editorial mt-2 text-4xl font-semibold leading-tight sm:text-5xl" style={{ color: accent }}>
            {content.groomName} <span style={{ color: terracotta }}>&amp;</span> {content.brideName}
          </h1>
          <p className="mt-4 text-sm leading-relaxed opacity-80">{content.invitationMessage}</p>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t pt-4 text-xs" style={{ borderColor: `${accent}26` }}>
            <div>
              <p className="font-semibold" style={{ color: accent }}>Groom’s House</p>
              <p className="opacity-75 mt-0.5">{content.groomParents}</p>
            </div>
            <div>
              <p className="font-semibold" style={{ color: terracotta }}>Bride’s House</p>
              <p className="opacity-75 mt-0.5">{content.brideParents}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Brass Heritage Date Band */}
      <section className="py-10 px-6 text-center text-[#FBF2E0]" style={{ backgroundColor: accent }}>
        <p className="text-[11px] tracking-[0.26em] uppercase text-[#E6C27A]">Auspicious Valavu Gathering</p>
        <p className="font-editorial mt-2 text-4xl font-medium">{formatReadableDate(content.weddingDate)}</p>
        <p className="mt-1 text-xs text-[#E6C27A]">{content.weddingTime} · {content.venueName}</p>
        {content.showCountdown && (
          <div className="mt-5 flex justify-center gap-6 tabular-nums text-sm">
            <span><strong>{countdown.days}</strong> Days</span>
            <span><strong>{countdown.hours}</strong> Hrs</span>
            <span><strong>{countdown.minutes}</strong> Min</span>
          </div>
        )}
      </section>

      {/* 4. Traditional Ceremony Sequence */}
      <section className="mx-auto max-w-[1000px] px-6 py-12">
        <h2 className="font-editorial text-center text-3xl font-semibold" style={{ color: accent }}>
          {language === 'ta' ? 'மரபு சார்ந்த சடங்குகள்' : 'Traditional Ceremony Sequence'}
        </h2>
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {content.events.map((ev, i) => (
            <div key={ev.id} className="flex gap-4 border-2 bg-white/75 p-5 text-[#1E2D24]" style={{ borderColor: `${brass}aa` }}>
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center font-editorial text-lg font-semibold text-[#FBF2E0]"
                style={{ backgroundColor: i % 2 === 0 ? accent : terracotta }}
              >
                {i + 1}
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: terracotta }}>
                  {formatShortDate(ev.date)} · {ev.startTime}
                </p>
                <h3 className="font-editorial text-2xl font-medium">{ev.title}</h3>
                <p className="mt-1 text-xs opacity-75">{ev.description}</p>
                <p className="mt-1.5 text-xs font-semibold" style={{ color: accent }}>{ev.venue}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Gallery & Directions + Mansion Ledger RSVP */}
      <section className="mx-auto max-w-[1000px] px-6 pb-14 grid gap-6 md:grid-cols-12">
        <div className="md:col-span-5 space-y-4">
          <div className="overflow-hidden border-2" style={{ borderColor: brass }}>
            <SafeImage src={content.photos[0]?.url || tileArt} alt="Athangudi heritage tiles" className="aspect-[4/3] w-full object-cover" />
          </div>
          <div className="border-2 p-5 text-center" style={{ borderColor: accent }}>
            <MapPin className="mx-auto h-5 w-5" style={{ color: terracotta }} />
            <h3 className="font-editorial mt-1.5 text-2xl font-semibold">{content.venueName}</h3>
            <p className="mt-1 text-xs opacity-75">{content.venueAddress}</p>
            {safeExternalHref(content.venueMapsUrl) && (
              <a
                href={safeExternalHref(content.venueMapsUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-[#FBF2E0]"
                style={{ backgroundColor: terracotta }}
              >
                Open Map <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {content.allowRsvp && (
          <div className="md:col-span-7 border-2 bg-white/80 p-7 text-[#1E2D24]" style={{ borderColor: accent }}>
            <h3 className="font-editorial text-3xl font-semibold" style={{ color: accent }}>
              Mansion Guest Ledger (RSVP)
            </h3>
            {rsvp.submitted ? (
              <div className="py-8 text-center">
                <Check className="mx-auto h-8 w-8" style={{ color: accent }} />
                <p className="font-editorial mt-2 text-2xl">Recorded with warmth, {rsvp.guestName}!</p>
              </div>
            ) : (
              <form onSubmit={rsvp.submit} className="mt-4 space-y-3">
                <input
                  required
                  value={rsvp.guestName}
                  onChange={(e) => rsvp.setGuestName(e.target.value)}
                  placeholder="Family / Guest Name *"
                  className="w-full border px-3.5 py-2.5 text-sm"
                  style={{ borderColor: `${accent}44` }}
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={rsvp.status}
                    onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                    className="border px-3 py-2.5 text-sm"
                    style={{ borderColor: `${accent}44` }}
                  >
                    <option value="attending">Will Grace the Occasion</option>
                    <option value="declined">Sending Blessings</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    className="border px-3 py-2.5 text-sm"
                    style={{ borderColor: `${accent}44` }}
                  />
                </div>
                <textarea
                  rows={2}
                  value={rsvp.message}
                  onChange={(e) => rsvp.setMessage(e.target.value)}
                  placeholder="Leave your wishes in our family ledger..."
                  className="w-full border px-3.5 py-2 text-sm"
                  style={{ borderColor: `${accent}44` }}
                />
                {rsvp.error && <p className="text-xs text-red-700">{rsvp.error}</p>}
                <button
                  type="submit"
                  disabled={rsvp.submitting}
                  className="w-full py-3 text-xs font-semibold uppercase tracking-wider text-[#FBF2E0]"
                  style={{ backgroundColor: accent }}
                >
                  {rsvp.submitting ? 'Signing...' : 'Sign Guest Ledger'}
                </button>
              </form>
            )}
          </div>
        )}
      </section>

      {publicWishes.length > 0 && (
        <div className="mx-auto max-w-[1000px] px-6 pb-8 grid gap-3 sm:grid-cols-2">
          {publicWishes.slice(0, 4).map((w) => (
            <p key={w.id} className="border-l-2 pl-3 text-xs italic opacity-80" style={{ borderColor: terracotta }}>
              “{w.message}” — <strong>{w.guestName}</strong>
            </p>
          ))}
        </div>
      )}

      <AthangudiStrip primary={accent} accent={brass} />
      <footer className="py-9 text-center text-[#FBF2E0]" style={{ backgroundColor: accent }}>
        <p className="font-editorial text-2xl">{content.groomName} &amp; {content.brideName}</p>
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 border border-[#E6C27A]/70 px-5 py-2 text-xs text-[#E6C27A]"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Heritage Invite
        </a>
      </footer>
    </div>
  );
}
