import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, Flame, MapPin, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

function MangoToran({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 600 44" className="w-full h-auto block" aria-hidden="true">
      <path d="M0 6 Q150 20 300 6 Q450 20 600 6" fill="none" stroke={accent} strokeWidth="2" />
      {Array.from({ length: 12 }).map((_, i) => {
        const x = 25 + i * 50;
        return (
          <g key={i}>
            <path
              d={`M${x} 11 C${x - 10} 22, ${x - 8} 34, ${x} 41 C${x + 8} 34, ${x + 10} 22, ${x} 11 Z`}
              fill={i % 2 === 0 ? '#2E6A3A' : '#3C7F46'}
              stroke={accent}
              strokeWidth="0.9"
            />
            <circle cx={x} cy={10} r={3.5} fill={i % 2 === 0 ? '#F29F05' : '#D94F04'} />
          </g>
        );
      })}
    </svg>
  );
}

function GopuramCrest({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 180 110" className="mx-auto w-36 h-auto" aria-hidden="true">
      <polygon points="90,8 66,34 114,34" fill="none" stroke={accent} strokeWidth="1.8" />
      <rect x="60" y="34" width="60" height="16" fill="none" stroke={accent} strokeWidth="1.6" />
      <rect x="46" y="50" width="88" height="18" fill="none" stroke={accent} strokeWidth="1.6" />
      <rect x="30" y="68" width="120" height="22" fill="none" stroke={accent} strokeWidth="1.6" />
      <path d="M78 90 L78 72 Q90 62 102 72 L102 90" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="1.5" />
      <circle cx="90" cy="6" r="3" fill={accent} />
      <line x1="16" y1="92" x2="164" y2="92" stroke={accent} strokeWidth="2" />
      <line x1="34" y1="98" x2="146" y2="98" stroke={accent} strokeWidth="1" opacity="0.65" />
    </svg>
  );
}

function GaneshaEmblem({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 100 100" className="mx-auto h-16 w-16" aria-hidden="true">
      <circle cx="50" cy="50" r="44" fill="none" stroke={accent} strokeWidth="1.4" strokeDasharray="3 3" />
      <circle cx="50" cy="50" r="36" fill={accent} fillOpacity="0.1" stroke={accent} strokeWidth="1.2" />
      <path d="M50 20 L42 32 H58 Z" fill={accent} />
      <path d="M36 42 C24 38, 22 58, 36 58" fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M64 42 C76 38, 78 58, 64 58" fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="50" cy="48" r="13" fill="none" stroke={accent} strokeWidth="2" />
      <path d="M50 48 C50 62, 50 70, 42 74 C38 76, 36 72, 40 69" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="50" cy="41" r="2" fill={accent} />
      <circle cx="44" cy="46" r="1.4" fill={accent} />
      <circle cx="56" cy="46" r="1.4" fill={accent} />
    </svg>
  );
}

export default function ThirumanaMangalyamTemplate({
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
  const [lampLit, setLampLit] = useState(false);
  const [blessingCount, setBlessingCount] = useState(108);
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const bg = theme.backgroundColor || '#FBF3E4';
  const textColor = theme.textColor || '#38151B';
  const accent = theme.accentColor || '#8B2635';
  const gold = '#D8AE5E';
  const art = template.artworkUrl || '/src/assets/images/tpl_thirumana_mangalyam_1798382659082.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div
      className="relative min-h-screen overflow-x-clip font-sans"
      style={{ backgroundColor: bg, color: textColor }}
    >
      {/* 1. Temple Curtain Opening Animation */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="thirumana-curtain"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.55 } }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#4A141E]"
          >
            <motion.div
              exit={{ x: '-100%' }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 w-1/2 border-r-2 border-[#D8AE5E]/70"
              style={{
                background: 'linear-gradient(90deg, #401018 0%, #6E1F2D 70%, #521420 100%)',
              }}
            />
            <motion.div
              exit={{ x: '100%' }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 right-0 w-1/2 border-l-2 border-[#D8AE5E]/70"
              style={{
                background: 'linear-gradient(270deg, #401018 0%, #6E1F2D 70%, #521420 100%)',
              }}
            />
            <div className="pointer-events-none absolute top-0 inset-x-0 z-10">
              <MangoToran accent={gold} />
            </div>
            <motion.div
              exit={{ scale: 0.88, opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="relative z-20 flex flex-col items-center px-6 text-center text-[#FFF6E5]"
            >
              <GopuramCrest accent={gold} />
              <p className="font-tamil-script mt-3 text-sm tracking-wide text-[#F3D185]">
                {language === 'ta' ? 'சுப முகூர்த்த திருமண அழைப்பிதழ்' : 'Subha Muhurtha Thirumana Azhaippithazh'}
              </p>
              <h1 className="font-editorial mt-2 text-4xl font-medium sm:text-5xl">
                {content.groomName} &amp; {content.brideName}
              </h1>
              <p className="mt-1.5 text-xs tracking-[0.22em] uppercase text-[#F3D185]/85">
                {formatShortDate(content.weddingDate)}
              </p>
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-7 cursor-pointer border-2 border-[#F3D185] bg-[#6B1D2B] px-8 py-3 font-editorial text-lg font-medium text-[#FFF6E5] shadow-[0_0_32px_rgba(243,209,133,0.35)] transition-transform hover:scale-105"
              >
                {language === 'ta' ? 'திரையை திறக்கவும்' : 'Part Temple Curtain'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ornamental top toran + Replay control */}
      <div className="relative mx-auto max-w-[920px] border-x-2" style={{ borderColor: `${gold}88` }}>
        <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 border-b backdrop-blur-sm" style={{ backgroundColor: `${bg}eb`, borderColor: `${accent}33` }}>
          <span className="font-tamil-script text-xs font-medium" style={{ color: accent }}>
            {template.tamilName}
          </span>
          <button
            type="button"
            onClick={() => setOpened(false)}
            className="inline-flex items-center gap-1 border px-2.5 py-1 text-[11px] font-medium"
            style={{ borderColor: `${accent}55`, color: accent }}
          >
            <RotateCcw className="h-3 w-3" />
            Replay
          </button>
        </div>

        <MangoToran accent={gold} />

        {/* 2. Ganesha Blessing & Hero Gopuram Banner */}
        <section className="px-6 pt-8 pb-12 text-center sm:px-10">
          <GaneshaEmblem accent={accent} />
          <p className="font-tamil-script mt-3 text-xs tracking-[0.18em]" style={{ color: accent }}>
            {language === 'ta' ? 'ஸ்ரீ கணேசாய நமஹ · சுபம்' : 'Sri Ganeshaya Namaha · Subham'}
          </p>
          <p className="mt-2 text-xs tracking-[0.2em] uppercase opacity-75">
            {content.blessingLine}
          </p>

          <div className="relative mx-auto mt-6 max-w-2xl overflow-hidden border-2 p-2" style={{ borderColor: gold }}>
            <div className="relative aspect-[16/10] overflow-hidden">
              <SafeImage src={art} alt="Traditional Tamil temple wedding" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#3F121B]/80 via-[#3F121B]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-[#FFF6E5]">
                <h1 className="font-editorial text-4xl font-medium sm:text-5xl">
                  {content.groomName} <span className="text-[#F3D185] italic">&amp;</span> {content.brideName}
                </h1>
                <p className="mt-2 text-xs tracking-[0.22em] uppercase text-[#F3D185]">
                  {formatReadableDate(content.weddingDate)} · {content.weddingTime}
                </p>
              </div>
            </div>
          </div>

          {/* 3. Tamil / English Invitation Scroll */}
          <p className="mx-auto mt-8 max-w-xl font-editorial text-xl italic leading-relaxed sm:text-2xl">
            “{content.invitationMessage}”
          </p>
        </section>

        {/* 4. Interactive Brass Kuthu Vilakku Lamp Blessing */}
        <section className="mx-6 border-y py-8 text-center sm:mx-10" style={{ borderColor: `${accent}30` }}>
          <button
            type="button"
            onClick={() => {
              if (!lampLit) {
                setLampLit(true);
                setBlessingCount((c) => c + 1);
              }
            }}
            className="mx-auto inline-flex flex-col items-center gap-2 cursor-pointer"
          >
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full border-2 transition-all"
              style={{
                borderColor: lampLit ? '#E29E2D' : `${accent}66`,
                backgroundColor: lampLit ? '#FFF0C2' : `${accent}12`,
                boxShadow: lampLit ? '0 0 36px rgba(226,158,45,0.55)' : 'none',
              }}
            >
              <Flame className={`h-7 w-7 ${lampLit ? 'text-[#D4700D] animate-lamp-flicker' : ''}`} style={!lampLit ? { color: accent } : undefined} />
            </div>
            <span className="font-editorial text-lg font-medium" style={{ color: accent }}>
              {lampLit ? 'Deepam Lit — Thank you for your blessing' : 'Tap to Light the Kuthu Vilakku'}
            </span>
            <span className="text-[11px] opacity-70 tabular-nums">{blessingCount} auspicious blessings offered</span>
          </button>
        </section>

        {/* 5. Bride, Groom & Two Family Houses */}
        <section className="grid gap-6 px-6 py-12 sm:grid-cols-2 sm:px-10">
          <div className="border-2 p-6 text-center" style={{ borderColor: `${gold}99`, backgroundColor: `${accent}08` }}>
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase" style={{ color: accent }}>
              {language === 'ta' ? 'மணமகன்' : 'The Groom'}
            </p>
            {content.groomPhotoUrl && (
              <div className="mx-auto mt-4 h-24 w-24 overflow-hidden rounded-full border-2" style={{ borderColor: gold }}>
                <SafeImage src={content.groomPhotoUrl} alt={content.groomName} className="h-full w-full object-cover" />
              </div>
            )}
            <h2 className="font-editorial mt-3 text-3xl font-medium">{content.groomName}</h2>
            <p className="mt-2 text-xs leading-relaxed opacity-80">{content.groomParents}</p>
          </div>

          <div className="border-2 p-6 text-center" style={{ borderColor: `${gold}99`, backgroundColor: `${accent}08` }}>
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase" style={{ color: accent }}>
              {language === 'ta' ? 'மணமகள்' : 'The Bride'}
            </p>
            {content.bridePhotoUrl && (
              <div className="mx-auto mt-4 h-24 w-24 overflow-hidden rounded-full border-2" style={{ borderColor: gold }}>
                <SafeImage src={content.bridePhotoUrl} alt={content.brideName} className="h-full w-full object-cover" />
              </div>
            )}
            <h2 className="font-editorial mt-3 text-3xl font-medium">{content.brideName}</h2>
            <p className="mt-2 text-xs leading-relaxed opacity-80">{content.brideParents}</p>
          </div>
        </section>

        {/* 6. Muhurtham Brass Plaque Countdown */}
        {content.showCountdown && (
          <section className="mx-6 p-7 text-center text-[#FFF6E5] sm:mx-10" style={{ backgroundColor: accent }}>
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#F3D185]">
              {content.muhurthamNote || 'Auspicious Muhurtham Countdown'}
            </p>
            <div className="mt-5 grid grid-cols-4 gap-3 max-w-md mx-auto">
              {[
                { label: 'Days', val: countdown.days },
                { label: 'Hours', val: countdown.hours },
                { label: 'Mins', val: countdown.minutes },
                { label: 'Secs', val: countdown.seconds },
              ].map((unit) => (
                <div key={unit.label} className="border border-[#F3D185]/45 py-3">
                  <p className="font-editorial tabular-nums text-3xl font-semibold text-[#F3D185]">
                    {String(unit.val).padStart(2, '0')}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider opacity-80">{unit.label}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 7 & 8. Temple Ceremony & Reception Ledger */}
        <section className="px-6 py-12 sm:px-10">
          <div className="text-center">
            <GopuramCrest accent={accent} />
            <h2 className="font-editorial mt-2 text-3xl font-medium sm:text-4xl">
              {language === 'ta' ? 'திருமண நிகழ்ச்சிகள்' : 'Muhurtham & Celebrations'}
            </h2>
          </div>

          <div className="mt-8 space-y-4">
            {content.events.map((ev, idx) => (
              <div
                key={ev.id}
                className="grid gap-4 border-l-4 p-5 sm:grid-cols-12 sm:items-center"
                style={{ borderColor: accent, backgroundColor: `${accent}07` }}
              >
                <div className="sm:col-span-3">
                  <p className="font-mono text-[11px] font-semibold" style={{ color: accent }}>
                    0{idx + 1} · {formatShortDate(ev.date)}
                  </p>
                  <p className="text-xs font-medium opacity-80 mt-0.5">{ev.startTime}</p>
                </div>
                <div className="sm:col-span-6">
                  <h3 className="font-editorial text-2xl font-medium">{ev.title}</h3>
                  <p className="mt-1 text-xs opacity-75">{ev.description}</p>
                </div>
                <div className="sm:col-span-3 sm:text-right">
                  <p className="text-xs font-semibold">{ev.venue}</p>
                  {ev.dressCode && <p className="text-[11px] opacity-65 mt-0.5">{ev.dressCode}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 9. Venue & Map */}
        <section className="mx-6 border-2 p-6 text-center sm:mx-10" style={{ borderColor: `${gold}aa` }}>
          <MapPin className="mx-auto h-5 w-5" style={{ color: accent }} />
          <h3 className="font-editorial mt-2 text-2xl font-medium">{content.venueName}</h3>
          <p className="mt-1 text-xs opacity-75">{content.venueAddress}</p>
          {safeExternalHref(content.venueMapsUrl) && (
            <a
              href={safeExternalHref(content.venueMapsUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-[#FFF6E5]"
              style={{ backgroundColor: accent }}
            >
              Open Directions
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </section>

        {/* 10. RSVP Temple Registry */}
        {content.allowRsvp && (
          <section className="px-6 py-12 sm:px-10">
            <div className="mx-auto max-w-lg border-2 p-6 sm:p-8" style={{ borderColor: accent }}>
              <h2 className="font-editorial text-center text-3xl font-medium">
                {language === 'ta' ? 'உங்கள் வருகையை உறுதிப்படுத்தவும்' : 'Confirm Your Presence'}
              </h2>
              {rsvp.submitted ? (
                <div className="mt-5 text-center py-4">
                  <Check className="mx-auto h-8 w-8" style={{ color: accent }} />
                  <p className="font-editorial mt-2 text-2xl">Nandri, {rsvp.guestName}!</p>
                  <p className="mt-1 text-xs opacity-75">Your blessing &amp; RSVP have been recorded.</p>
                </div>
              ) : (
                <form onSubmit={rsvp.submit} className="mt-5 space-y-3">
                  <input
                    required
                    value={rsvp.guestName}
                    onChange={(e) => rsvp.setGuestName(e.target.value)}
                    placeholder="Your Full Name *"
                    className="w-full border bg-white/85 px-3.5 py-2.5 text-sm text-[#2A1518]"
                    style={{ borderColor: `${accent}44` }}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={rsvp.status}
                      onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                      className="border bg-white/85 px-3 py-2.5 text-sm text-[#2A1518]"
                      style={{ borderColor: `${accent}44` }}
                    >
                      <option value="attending">Joyfully Attending</option>
                      <option value="declined">Sending Blessings</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={rsvp.guestCount}
                      onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                      className="border bg-white/85 px-3 py-2.5 text-sm text-[#2A1518]"
                      style={{ borderColor: `${accent}44` }}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={rsvp.message}
                    onChange={(e) => rsvp.setMessage(e.target.value)}
                    placeholder="A blessing for the couple..."
                    className="w-full border bg-white/85 px-3.5 py-2 text-sm text-[#2A1518]"
                    style={{ borderColor: `${accent}44` }}
                  />
                  {rsvp.error && <p className="text-xs text-red-700">{rsvp.error}</p>}
                  <button
                    type="submit"
                    disabled={rsvp.submitting}
                    className="w-full py-3 text-xs font-semibold uppercase tracking-wider text-[#FFF6E5]"
                    style={{ backgroundColor: accent }}
                  >
                    {rsvp.submitting ? 'Recording...' : 'Send RSVP & Blessing'}
                  </button>
                </form>
              )}
            </div>
          </section>
        )}

        {/* Public Wishes */}
        {publicWishes.length > 0 && (
          <section className="px-6 pb-8 sm:px-10">
            <div className="grid gap-3 sm:grid-cols-2">
              {publicWishes.slice(0, 4).map((w) => (
                <div key={w.id} className="border p-4" style={{ borderColor: `${gold}88` }}>
                  <p className="font-editorial italic text-base">“{w.message}”</p>
                  <p className="mt-1 text-[11px] font-semibold" style={{ color: accent }}>— {w.guestName}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Closing Subham Card */}
        <footer className="px-6 py-10 text-center text-[#FFF6E5]" style={{ backgroundColor: accent }}>
          <p className="font-tamil-script text-sm text-[#F3D185]">சுபம் · வாழ்க வளமுடன்</p>
          <p className="font-editorial mt-2 text-3xl font-medium">
            {content.groomName} &amp; {content.brideName}
          </p>
          <a
            href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 border border-[#F3D185]/70 px-5 py-2 text-xs font-medium text-[#F3D185]"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share Invitation
          </a>
        </footer>
      </div>
    </div>
  );
}
