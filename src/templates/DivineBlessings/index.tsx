import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, RotateCcw, Share2, Sparkles } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

function SacredMandala({ color, spinning = false }: { color: string; spinning?: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 200 200"
      className="h-44 w-44"
      animate={spinning ? { rotate: 360 } : undefined}
      transition={spinning ? { duration: 48, repeat: Infinity, ease: 'linear' } : undefined}
      aria-hidden="true"
    >
      <circle cx="100" cy="100" r="90" fill="none" stroke={color} strokeWidth="1.2" strokeDasharray="4 4" />
      <circle cx="100" cy="100" r="74" fill="none" stroke={color} strokeWidth="1.4" />
      {Array.from({ length: 12 }).map((_, i) => (
        <ellipse
          key={i}
          cx="100"
          cy="44"
          rx="14"
          ry="28"
          fill={color}
          fillOpacity="0.1"
          stroke={color}
          strokeWidth="1.1"
          transform={`rotate(${i * 30} 100 100)`}
        />
      ))}
      <circle cx="100" cy="100" r="24" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="1.6" />
    </motion.svg>
  );
}

export default function DivineBlessingsTemplate({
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

  const bg = theme.backgroundColor || '#FEF5E2';
  const textColor = theme.textColor || '#3D1D0D';
  const accent = theme.accentColor || '#B84B14';
  const gold = '#D69926';
  const lampArt = '/src/assets/images/karaikudi_pillayarpatti_lamp_1798385758949.jpg';
  const silkArt = '/src/assets/images/tpl_kanchi_silk_drapes_1798386853359.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="relative min-h-screen overflow-x-clip font-sans" style={{ backgroundColor: bg, color: textColor }}>
      {/* 1. Rotating Sacred Mandala Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="divine-mandala"
            initial={{ opacity: 1 }}
            exit={{ scale: 1.15, opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-6 text-center"
            style={{ background: 'radial-gradient(circle at 50% 45%, #7E260C 0%, #4C1507 100%)' }}
          >
            <div className="relative flex items-center justify-center">
              <SacredMandala color="#F4C762" spinning />
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="absolute flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-[#F4C762] bg-[#6B1F0A]/90 text-[#F4C762] shadow-[0_0_40px_rgba(244,199,98,0.45)] transition-transform hover:scale-105"
              >
                <Sparkles className="h-5 w-5 mb-0.5" />
                <span className="font-editorial text-sm font-semibold">Invoke</span>
                <span className="text-[9px] uppercase tracking-widest">Open</span>
              </button>
            </div>
            <p className="font-tamil-script mt-6 text-sm text-[#F4C762]">
              {language === 'ta' ? 'ஓம் ஸ்ரீ கணேசாய நமஹ' : 'Om Sri Ganeshaya Namaha'}
            </p>
            <h1 className="font-editorial mt-2 text-4xl font-medium text-[#FFF6E5] sm:text-5xl">
              {content.groomName} &amp; {content.brideName}
            </h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b px-5 py-3 backdrop-blur-sm" style={{ backgroundColor: `${bg}ee`, borderColor: `${gold}66` }}>
        <span className="font-editorial text-lg font-medium" style={{ color: accent }}>
          {content.monogram}
        </span>
        <button
          type="button"
          onClick={() => setOpened(false)}
          className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px]"
          style={{ borderColor: accent, color: accent }}
        >
          <RotateCcw className="h-3 w-3" />
          Replay
        </button>
      </div>

      {/* 2. Sacred Halo Introduction */}
      <section className="mx-auto max-w-[920px] px-6 py-12 text-center">
        <div className="relative mx-auto w-fit flex items-center justify-center">
          <SacredMandala color={gold} />
          <div className="absolute h-28 w-28 overflow-hidden rounded-full border-4 border-white shadow-xl">
            <SafeImage src={content.couplePhotoUrl || lampArt} alt="Sacred wedding blessing" className="h-full w-full object-cover" />
          </div>
        </div>
        <p className="mt-4 text-xs font-semibold tracking-[0.24em] uppercase" style={{ color: accent }}>
          {content.blessingLine}
        </p>
        <h1 className="font-editorial mt-2 text-4xl font-semibold sm:text-6xl" style={{ color: textColor }}>
          {content.groomName} <span style={{ color: accent }}>&amp;</span> {content.brideName}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed opacity-80">
          {content.invitationMessage}
        </p>
      </section>

      {/* 3. Symmetric Family Blessing Band */}
      <section className="border-y py-10 px-6" style={{ borderColor: `${gold}77`, backgroundColor: `${accent}0A` }}>
        <div className="mx-auto grid max-w-[880px] gap-6 sm:grid-cols-2 text-center">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase" style={{ color: accent }}>Groom’s Family</p>
            <p className="font-editorial mt-1 text-2xl font-medium">{content.groomName}</p>
            <p className="mt-1 text-xs opacity-75">{content.groomParents}</p>
          </div>
          <div className="sm:border-l" style={{ borderColor: `${gold}66` }}>
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase" style={{ color: accent }}>Bride’s Family</p>
            <p className="font-editorial mt-1 text-2xl font-medium">{content.brideName}</p>
            <p className="mt-1 text-xs opacity-75">{content.brideParents}</p>
          </div>
        </div>
      </section>

      {/* 4. Auspicious Date Banner */}
      <section className="mx-auto max-w-[880px] px-6 py-12 text-center">
        <div className="relative overflow-hidden border-2 p-8 text-[#FFF6E5]" style={{ borderColor: gold, backgroundColor: accent }}>
          <SafeImage src={silkArt} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20" />
          <div className="relative z-10">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#FCE29E]">Auspicious Muhurtham</p>
            <p className="font-editorial mt-2 text-4xl font-medium sm:text-5xl">
              {formatReadableDate(content.weddingDate)}
            </p>
            <p className="mt-1 text-sm text-[#FCE29E]">{content.weddingTime}</p>
            {content.showCountdown && (
              <p className="mt-4 inline-block border border-[#FCE29E]/55 px-5 py-1.5 text-xs tracking-widest uppercase">
                {countdown.days}d · {countdown.hours}h · {countdown.minutes}m · {countdown.seconds}s
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 5. Sanctum Ceremony Grid */}
      <section className="mx-auto max-w-[920px] px-6 pb-12">
        <h2 className="font-editorial text-center text-3xl font-semibold" style={{ color: accent }}>
          Sacred Ceremonies
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {content.events.map((ev) => (
            <div key={ev.id} className="border-2 bg-white/75 p-5 text-[#3D1D0D]" style={{ borderColor: `${gold}aa` }}>
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: accent }}>
                {formatShortDate(ev.date)} · {ev.startTime}
              </p>
              <h3 className="font-editorial mt-1 text-2xl font-medium">{ev.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed opacity-75">{ev.description}</p>
              <p className="mt-2 text-xs font-semibold">{ev.venue}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Venue & RSVP */}
      <section className="mx-auto max-w-[920px] px-6 pb-14 grid gap-6 md:grid-cols-2">
        <div className="flex flex-col justify-center border-2 p-6 text-center" style={{ borderColor: gold }}>
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase" style={{ color: accent }}>Mandapam</p>
          <h3 className="font-editorial mt-2 text-2xl font-semibold">{content.venueName}</h3>
          <p className="mt-2 text-xs opacity-75">{content.venueAddress}</p>
          {safeExternalHref(content.venueMapsUrl) && (
            <a
              href={safeExternalHref(content.venueMapsUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="mx-auto mt-4 inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-[#FFF6E5]"
              style={{ backgroundColor: accent }}
            >
              Directions <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {content.allowRsvp && (
          <div className="border-2 p-6" style={{ borderColor: gold }}>
            <h3 className="font-editorial text-center text-2xl font-semibold" style={{ color: accent }}>
              Share Blessings &amp; RSVP
            </h3>
            {rsvp.submitted ? (
              <div className="py-6 text-center">
                <Check className="mx-auto h-7 w-7" style={{ color: accent }} />
                <p className="font-editorial mt-2 text-2xl">Blessed to have you, {rsvp.guestName}</p>
              </div>
            ) : (
              <form onSubmit={rsvp.submit} className="mt-4 space-y-2.5">
                <input
                  required
                  value={rsvp.guestName}
                  onChange={(e) => rsvp.setGuestName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full border bg-white/90 px-3 py-2 text-sm text-[#3D1D0D]"
                  style={{ borderColor: `${gold}99` }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={rsvp.status}
                    onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                    className="border bg-white/90 px-3 py-2 text-xs text-[#3D1D0D]"
                    style={{ borderColor: `${gold}99` }}
                  >
                    <option value="attending">Attending</option>
                    <option value="declined">Sending Prayers</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    className="border bg-white/90 px-3 py-2 text-xs text-[#3D1D0D]"
                    style={{ borderColor: `${gold}99` }}
                  />
                </div>
                <textarea
                  rows={2}
                  value={rsvp.message}
                  onChange={(e) => rsvp.setMessage(e.target.value)}
                  placeholder="Write a prayer or wish..."
                  className="w-full border bg-white/90 px-3 py-2 text-sm text-[#3D1D0D]"
                  style={{ borderColor: `${gold}99` }}
                />
                {rsvp.error && <p className="text-xs text-red-700">{rsvp.error}</p>}
                <button
                  type="submit"
                  disabled={rsvp.submitting}
                  className="w-full py-2.5 text-xs font-semibold uppercase tracking-wider text-[#FFF6E5]"
                  style={{ backgroundColor: accent }}
                >
                  {rsvp.submitting ? 'Saving...' : 'Offer Blessing & RSVP'}
                </button>
              </form>
            )}
          </div>
        )}
      </section>

      {publicWishes.length > 0 && (
        <div className="mx-auto max-w-[920px] px-6 pb-8 grid gap-3 sm:grid-cols-2">
          {publicWishes.slice(0, 4).map((w) => (
            <p key={w.id} className="border-l-2 pl-3 text-xs italic opacity-80" style={{ borderColor: accent }}>
              “{w.message}” — <strong>{w.guestName}</strong>
            </p>
          ))}
        </div>
      )}

      <footer className="py-10 text-center text-[#FFF6E5]" style={{ backgroundColor: accent }}>
        <p className="font-tamil-script text-sm text-[#FCE29E]">சர்வம் கிருஷ்ணார்ப்பணம் · சுபம்</p>
        <p className="font-editorial mt-2 text-2xl">{content.groomName} &amp; {content.brideName}</p>
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 border border-[#FCE29E]/70 px-5 py-2 text-xs text-[#FCE29E]"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Blessing Invite
        </a>
      </footer>
    </div>
  );
}
