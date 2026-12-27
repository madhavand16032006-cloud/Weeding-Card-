import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

function EightPointStar({ color, size = 48 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="20" y="20" width="60" height="60" fill="none" stroke={color} strokeWidth="2" />
      <rect x="20" y="20" width="60" height="60" fill="none" stroke={color} strokeWidth="2" transform="rotate(45 50 50)" />
      <circle cx="50" cy="50" r="10" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}

export default function NoorNikahTemplate({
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

  const bg = theme.backgroundColor || '#F4F7F4';
  const textColor = theme.textColor || '#132D26';
  const accent = theme.accentColor || '#144F40';
  const gold = '#CFA757';
  const corridorArt = '/src/assets/images/tpl_rameswaram_corridor_1798386852425.jpg';
  const lightsArt = '/src/assets/images/tpl_festival_courtyard_lights_1798386311615.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="relative min-h-screen overflow-x-clip font-sans" style={{ backgroundColor: bg, color: textColor }}>
      {/* 1. Emerald & Gold Geometric Arch Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="noor-arch"
            initial={{ opacity: 1 }}
            exit={{ scale: 1.18, opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center text-[#FBF6EA]"
            style={{ background: 'radial-gradient(circle at 50% 40%, #195E4C 0%, #0D362C 100%)' }}
          >
            <div className="flex flex-col items-center rounded-t-[180px] border-2 border-[#CFA757] px-10 py-14">
              <EightPointStar color="#E5C780" size={56} />
              <p className="mt-4 text-xs tracking-[0.22em] uppercase text-[#E5C780]">
                Bismillahir Rahmanir Raheem
              </p>
              <h1 className="font-editorial mt-3 text-4xl font-medium sm:text-5xl">
                {content.groomName} &amp; {content.brideName}
              </h1>
              <p className="mt-2 text-xs text-[#E5C780]/85">{formatShortDate(content.weddingDate)}</p>
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-7 cursor-pointer border border-[#E5C780] bg-[#144F40] px-8 py-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#FBF6EA] hover:bg-[#CFA757] hover:text-[#0D362C] transition-colors"
              >
                Open Nikah Invite
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b px-5 py-3 text-[#FBF6EA]" style={{ backgroundColor: accent, borderColor: `${gold}66` }}>
        <span className="font-editorial text-lg text-[#E5C780]">{content.monogram}</span>
        <button
          type="button"
          onClick={() => setOpened(false)}
          className="inline-flex items-center gap-1 border border-[#E5C780]/60 px-3 py-1 text-[11px] text-[#E5C780]"
        >
          <RotateCcw className="h-3 w-3" />
          Replay
        </button>
      </header>

      {/* 2. Arched Nikah Hero */}
      <section className="mx-auto max-w-[920px] px-6 py-12 text-center">
        <div className="mx-auto flex justify-center">
          <EightPointStar color={gold} size={44} />
        </div>
        <p className="mt-3 text-xs font-semibold tracking-[0.22em] uppercase" style={{ color: accent }}>
          In the Name of Allah, the Most Gracious
        </p>
        <p className="mt-2 text-xs opacity-70">{content.blessingLine}</p>
        <div className="mx-auto mt-6 max-w-xl rounded-t-[200px] border-2 p-3" style={{ borderColor: gold }}>
          <div className="aspect-[16/10] overflow-hidden rounded-t-[188px]">
            <SafeImage src={content.couplePhotoUrl || lightsArt} alt="Nikah evening courtyard" className="h-full w-full object-cover" />
          </div>
          <div className="p-6">
            <h1 className="font-editorial text-4xl font-medium sm:text-5xl" style={{ color: accent }}>
              {content.groomName} <span style={{ color: gold }}>&amp;</span> {content.brideName}
            </h1>
            <p className="mt-3 text-xs leading-relaxed opacity-80">{content.invitationMessage}</p>
          </div>
        </div>
      </section>

      {/* 3. Family Arch Panels */}
      <section className="mx-auto max-w-[880px] px-6 pb-12 grid gap-5 sm:grid-cols-2">
        {[
          { label: 'Groom', name: content.groomName, parents: content.groomParents },
          { label: 'Bride', name: content.brideName, parents: content.brideParents },
        ].map((p) => (
          <div key={p.label} className="border-2 p-6 text-center" style={{ borderColor: `${gold}aa`, backgroundColor: `${accent}08` }}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em]" style={{ color: accent }}>{p.label}</p>
            <h2 className="font-editorial mt-1 text-3xl font-medium">{p.name}</h2>
            <p className="mt-1.5 text-xs opacity-75">{p.parents}</p>
          </div>
        ))}
      </section>

      {/* 4. Nikah & Walima Dual Arch Cards */}
      <section className="py-12 px-6 text-[#FBF6EA]" style={{ backgroundColor: accent }}>
        <div className="mx-auto max-w-[920px]">
          <p className="text-center text-xs tracking-[0.24em] uppercase text-[#E5C780]">
            {formatReadableDate(content.weddingDate)}
          </p>
          <h2 className="font-editorial mt-1 text-center text-3xl font-medium sm:text-4xl">
            Nikah &amp; Walima Gatherings
          </h2>
          {content.showCountdown && (
            <p className="mt-3 text-center text-xs text-[#E5C780] tabular-nums">
              {countdown.days} Days · {countdown.hours} Hours · {countdown.minutes} Mins
            </p>
          )}
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {content.events.map((ev) => (
              <div key={ev.id} className="rounded-t-[70px] border border-[#CFA757]/60 bg-white/6 p-7 text-center">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#E5C780]">
                  {formatShortDate(ev.date)} · {ev.startTime}
                </p>
                <h3 className="font-editorial mt-2 text-2xl font-medium">{ev.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#FBF6EA]/80">{ev.description}</p>
                <p className="mt-3 text-xs font-semibold text-[#E5C780]">{ev.venue}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Venue & Arch RSVP */}
      <section className="mx-auto max-w-[920px] px-6 py-12 grid gap-6 md:grid-cols-2">
        <div className="overflow-hidden border-2 flex flex-col" style={{ borderColor: gold }}>
          <SafeImage src={content.photos[0]?.url || corridorArt} alt="Venue corridor" className="h-44 w-full object-cover" />
          <div className="p-6 text-center flex-1 flex flex-col justify-center">
            <h3 className="font-editorial text-2xl font-medium" style={{ color: accent }}>{content.venueName}</h3>
            <p className="mt-1 text-xs opacity-75">{content.venueAddress}</p>
            {safeExternalHref(content.venueMapsUrl) && (
              <a
                href={safeExternalHref(content.venueMapsUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="mx-auto mt-4 inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-[#FBF6EA]"
                style={{ backgroundColor: accent }}
              >
                Open Map <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {content.allowRsvp && (
          <div className="border-2 p-7" style={{ borderColor: gold }}>
            <h3 className="font-editorial text-center text-3xl font-medium" style={{ color: accent }}>
              {language === 'ta' ? 'உங்கள் வருகையைத் தெரிவிக்கவும்' : 'RSVP & Duas'}
            </h3>
            {rsvp.submitted ? (
              <div className="py-8 text-center">
                <Check className="mx-auto h-7 w-7" style={{ color: accent }} />
                <p className="font-editorial mt-2 text-2xl">JazakAllah Khair, {rsvp.guestName}</p>
              </div>
            ) : (
              <form onSubmit={rsvp.submit} className="mt-4 space-y-3">
                <input
                  required
                  value={rsvp.guestName}
                  onChange={(e) => rsvp.setGuestName(e.target.value)}
                  placeholder="Guest / Family Name *"
                  className="w-full border bg-white/90 px-3.5 py-2.5 text-sm text-[#132D26]"
                  style={{ borderColor: `${gold}99` }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={rsvp.status}
                    onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                    className="border bg-white/90 px-3 py-2 text-xs text-[#132D26]"
                    style={{ borderColor: `${gold}99` }}
                  >
                    <option value="attending">InshaAllah Attending</option>
                    <option value="declined">Sending Duas</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    className="border bg-white/90 px-3 py-2 text-xs text-[#132D26]"
                    style={{ borderColor: `${gold}99` }}
                  />
                </div>
                <textarea
                  rows={2}
                  value={rsvp.message}
                  onChange={(e) => rsvp.setMessage(e.target.value)}
                  placeholder="Share your prayers & wishes..."
                  className="w-full border bg-white/90 px-3.5 py-2 text-sm text-[#132D26]"
                  style={{ borderColor: `${gold}99` }}
                />
                {rsvp.error && <p className="text-xs text-red-700">{rsvp.error}</p>}
                <button
                  type="submit"
                  disabled={rsvp.submitting}
                  className="w-full py-2.5 text-xs font-semibold uppercase tracking-wider text-[#FBF6EA]"
                  style={{ backgroundColor: accent }}
                >
                  {rsvp.submitting ? 'Saving...' : 'Confirm Attendance'}
                </button>
              </form>
            )}
          </div>
        )}
      </section>

      {publicWishes.length > 0 && (
        <div className="mx-auto max-w-[920px] px-6 pb-8 grid gap-3 sm:grid-cols-2">
          {publicWishes.slice(0, 4).map((w) => (
            <p key={w.id} className="border-l-2 pl-3 text-xs italic opacity-80" style={{ borderColor: gold }}>
              “{w.message}” — <strong>{w.guestName}</strong>
            </p>
          ))}
        </div>
      )}

      <footer className="py-10 text-center text-[#FBF6EA]" style={{ backgroundColor: accent }}>
        <div className="mx-auto flex justify-center">
          <EightPointStar color="#E5C780" size={34} />
        </div>
        <p className="font-editorial mt-3 text-2xl">{content.groomName} &amp; {content.brideName}</p>
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 border border-[#E5C780]/70 px-5 py-2 text-xs text-[#E5C780]"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Nikah Invite
        </a>
      </footer>
    </div>
  );
}
