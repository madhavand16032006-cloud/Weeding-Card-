import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Crown, ExternalLink, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

function RoyalCrest({ monogram, gold }: { monogram: string; gold: string }) {
  return (
    <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path
          d="M60 8 L96 24 L106 60 L96 96 L60 112 L24 96 L14 60 L24 24 Z"
          fill="none"
          stroke={gold}
          strokeWidth="1.8"
        />
        <path
          d="M60 16 L88 29 L96 60 L88 91 L60 104 L32 91 L24 60 L32 29 Z"
          fill={gold}
          fillOpacity="0.14"
          stroke={gold}
          strokeWidth="1"
        />
      </svg>
      <span className="font-cinzel-script text-xl font-semibold tracking-wider" style={{ color: gold }}>
        {monogram}
      </span>
    </div>
  );
}

export default function MaharajaRoyaleTemplate({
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
  const [activeEventIdx, setActiveEventIdx] = useState(0);
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const bg = theme.backgroundColor || '#F7EFE1';
  const textColor = theme.textColor || '#32171B';
  const accent = theme.accentColor || '#6B1D2F';
  const gold = '#D6AE5A';
  const palaceArt = template.artworkUrl || '/src/assets/images/tpl_maharaja_royale_1798382659529.jpg';
  const secondArt = '/src/assets/images/tpl_thanjavur_granite_1798386852594.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const dObj = new Date(`${content.weddingDate}T12:00:00`);
  const monthLabel = Number.isNaN(dObj.getTime()) ? '' : dObj.toLocaleString('en-IN', { month: 'long' });
  const dayLabel = Number.isNaN(dObj.getTime()) ? '' : String(dObj.getDate());
  const yearLabel = Number.isNaN(dObj.getTime()) ? '' : String(dObj.getFullYear());

  return (
    <div className="relative min-h-screen overflow-x-clip font-sans" style={{ backgroundColor: bg, color: textColor }}>
      {/* 1. Dual Swinging Palace Gates Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="maharaja-gates"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.6 } }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#3B101A]"
            style={{ perspective: '1600px' }}
          >
            <motion.div
              exit={{ rotateY: -92, opacity: 0.2 }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center', background: 'linear-gradient(135deg, #4B1322 0%, #2D0B14 100%)' }}
              className="absolute inset-y-0 left-0 w-1/2 border-r-2 border-[#D6AE5A]"
            />
            <motion.div
              exit={{ rotateY: 92, opacity: 0.2 }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'right center', background: 'linear-gradient(225deg, #4B1322 0%, #2D0B14 100%)' }}
              className="absolute inset-y-0 right-0 w-1/2 border-l-2 border-[#D6AE5A]"
            />
            <motion.div
              exit={{ scale: 0.84, opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="relative z-10 flex flex-col items-center px-6 text-center text-[#FFF6E5]"
            >
              <Crown className="h-7 w-7 text-[#D6AE5A] mb-3" />
              <RoyalCrest monogram={content.monogram} gold={gold} />
              <p className="mt-4 text-[11px] tracking-[0.28em] uppercase text-[#E8C87A]">
                Royal Wedding Command
              </p>
              <h1 className="font-cinzel-script mt-2 text-3xl sm:text-5xl font-semibold tracking-wide">
                {content.groomName} &amp; {content.brideName}
              </h1>
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-8 cursor-pointer border-2 border-[#D6AE5A] bg-[#5E1A2B] px-9 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#F5D88C] shadow-[0_0_40px_rgba(214,174,90,0.4)] hover:scale-105 transition-transform"
              >
                Open Palace Gates
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Royal Crest Bar */}
      <header
        className="sticky top-0 z-30 flex items-center justify-between border-b px-5 py-3 text-[#FFF6E5]"
        style={{ backgroundColor: accent, borderColor: `${gold}88` }}
      >
        <span className="font-cinzel-script text-sm tracking-[0.18em] text-[#F3D185]">
          {content.monogram}
        </span>
        <button
          type="button"
          onClick={() => setOpened(false)}
          className="inline-flex items-center gap-1 border border-[#F3D185]/60 px-3 py-1 text-[11px] text-[#F3D185]"
        >
          <RotateCcw className="h-3 w-3" />
          Replay Gates
        </button>
      </header>

      {/* 2. Hero Palace Backdrop + Royal Crest */}
      <section className="relative overflow-hidden py-16 text-center text-[#FFF6E5]" style={{ backgroundColor: accent }}>
        <div className="absolute inset-0 opacity-30">
          <SafeImage src={palaceArt} alt="Royal palace courtyard" className="h-full w-full object-cover" />
        </div>
        <div className="relative z-10 mx-auto max-w-3xl px-6">
          <RoyalCrest monogram={content.monogram} gold={gold} />
          <p className="mt-5 text-[11px] tracking-[0.28em] uppercase text-[#F3D185]">
            {content.blessingLine}
          </p>
          <h1 className="font-cinzel-script mt-3 text-4xl font-semibold tracking-wide sm:text-6xl">
            {content.groomName} <span className="text-[#F3D185] font-editorial italic">&amp;</span> {content.brideName}
          </h1>
          <p className="mx-auto mt-5 max-w-xl font-editorial text-xl italic text-[#FFF6E5]/90">
            {content.invitationMessage}
          </p>
        </div>
      </section>

      {/* 3. Framed Royal Portraits */}
      <section className="mx-auto max-w-[1040px] px-6 py-14">
        <div className="grid gap-8 sm:grid-cols-2">
          {[
            { role: 'Royal Groom', name: content.groomName, parents: content.groomParents, img: content.groomPhotoUrl || palaceArt },
            { role: 'Royal Bride', name: content.brideName, parents: content.brideParents, img: content.bridePhotoUrl || secondArt },
          ].map((person) => (
            <div key={person.role} className="border-2 p-2.5" style={{ borderColor: gold }}>
              <div className="border p-5 text-center" style={{ borderColor: `${accent}33` }}>
                <div className="mx-auto aspect-[4/3] overflow-hidden border" style={{ borderColor: gold }}>
                  <SafeImage src={person.img} alt={person.name} className="h-full w-full object-cover" />
                </div>
                <p className="mt-4 text-[10px] font-semibold tracking-[0.24em] uppercase" style={{ color: accent }}>
                  {person.role}
                </p>
                <h2 className="font-cinzel-script mt-1 text-2xl font-semibold">{person.name}</h2>
                <p className="mt-2 text-xs leading-relaxed opacity-75">{person.parents}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Circular Royal Save-the-Date Crest & Countdown */}
      <section className="mx-auto max-w-[900px] px-6 pb-14 text-center">
        <div
          className="mx-auto flex h-56 w-56 flex-col items-center justify-center rounded-full border-4 p-4 shadow-lg"
          style={{ borderColor: gold, backgroundColor: accent, color: '#FFF6E5' }}
        >
          <span className="text-[10px] tracking-[0.26em] uppercase text-[#F3D185]">Save the Date</span>
          <span className="font-cinzel-script text-sm mt-1 uppercase tracking-widest">{monthLabel}</span>
          <span className="font-editorial tabular-nums text-6xl font-semibold leading-none text-[#F3D185] my-1">
            {dayLabel}
          </span>
          <span className="font-cinzel-script text-sm tracking-widest">{yearLabel}</span>
          <span className="mt-1 text-[10px] opacity-80">{content.weddingTime}</span>
        </div>

        {content.showCountdown && (
          <div className="mt-8 grid grid-cols-4 gap-3 max-w-md mx-auto">
            {[
              { k: 'Days', v: countdown.days },
              { k: 'Hrs', v: countdown.hours },
              { k: 'Min', v: countdown.minutes },
              { k: 'Sec', v: countdown.seconds },
            ].map((x) => (
              <div key={x.k} className="border-y-2 py-2.5" style={{ borderColor: gold }}>
                <p className="font-cinzel-script tabular-nums text-2xl font-semibold" style={{ color: accent }}>
                  {String(x.v).padStart(2, '0')}
                </p>
                <p className="text-[10px] uppercase tracking-widest opacity-65">{x.k}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Royal Durbar Event Tabs */}
      <section className="py-14 px-6" style={{ backgroundColor: `${accent}0C` }}>
        <div className="mx-auto max-w-[960px]">
          <h2 className="font-cinzel-script text-center text-3xl font-semibold" style={{ color: accent }}>
            Royal Celebration Itinerary
          </h2>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            {content.events.map((ev, i) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => setActiveEventIdx(i)}
                className="border px-4 py-2 text-xs font-medium uppercase tracking-wider transition-colors"
                style={{
                  borderColor: activeEventIdx === i ? accent : `${accent}44`,
                  backgroundColor: activeEventIdx === i ? accent : 'transparent',
                  color: activeEventIdx === i ? '#FFF6E5' : textColor,
                }}
              >
                {ev.title}
              </button>
            ))}
          </div>
          {content.events[activeEventIdx] && (
            <div className="mt-6 border-2 bg-white/80 p-8 text-center text-[#2E151B]" style={{ borderColor: gold }}>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase" style={{ color: accent }}>
                {formatShortDate(content.events[activeEventIdx].date)} · {content.events[activeEventIdx].startTime}
              </p>
              <h3 className="font-cinzel-script mt-2 text-3xl font-semibold">
                {content.events[activeEventIdx].title}
              </h3>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed opacity-80">
                {content.events[activeEventIdx].description}
              </p>
              <p className="mt-4 text-xs font-semibold">{content.events[activeEventIdx].venue}</p>
            </div>
          )}
        </div>
      </section>

      {/* 6. Gallery Triptych & Venue */}
      <section className="mx-auto max-w-[1040px] px-6 py-14 grid gap-6 md:grid-cols-12 md:items-center">
        <div className="md:col-span-7 grid grid-cols-2 gap-3">
          {(content.photos.length > 0 ? content.photos.slice(0, 2) : [
            { id: 'f1', url: palaceArt, altText: 'Palace courtyard' },
            { id: 'f2', url: secondArt, altText: 'Grand temple stone' },
          ]).map((ph) => (
            <div key={ph.id} className="overflow-hidden border-2 p-1" style={{ borderColor: gold }}>
              <SafeImage src={ph.url} alt={ph.altText} className="aspect-[4/5] w-full object-cover" />
            </div>
          ))}
        </div>
        <div className="md:col-span-5 border-2 p-7 text-center" style={{ borderColor: gold }}>
          <Crown className="mx-auto h-5 w-5" style={{ color: accent }} />
          <p className="mt-2 text-[10px] tracking-[0.22em] uppercase opacity-65">Palace Venue</p>
          <h3 className="font-cinzel-script mt-2 text-2xl font-semibold">{content.venueName}</h3>
          <p className="mt-2 text-xs leading-relaxed opacity-75">{content.venueAddress}</p>
          <p className="mt-2 text-xs font-medium" style={{ color: accent }}>{formatReadableDate(content.weddingDate)}</p>
          {safeExternalHref(content.venueMapsUrl) && (
            <a
              href={safeExternalHref(content.venueMapsUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#FFF6E5]"
              style={{ backgroundColor: accent }}
            >
              Directions <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </section>

      {/* 7. Royal RSVP */}
      {content.allowRsvp && (
        <section className="mx-auto max-w-xl px-6 pb-14">
          <div className="border-2 p-7 text-center" style={{ borderColor: gold, backgroundColor: `${accent}08` }}>
            <h2 className="font-cinzel-script text-2xl font-semibold" style={{ color: accent }}>
              Royal Attendance Register
            </h2>
            {rsvp.submitted ? (
              <div className="py-5">
                <Check className="mx-auto h-7 w-7" style={{ color: accent }} />
                <p className="font-editorial mt-2 text-2xl">We await your arrival, {rsvp.guestName}.</p>
              </div>
            ) : (
              <form onSubmit={rsvp.submit} className="mt-5 space-y-3 text-left">
                <input
                  required
                  value={rsvp.guestName}
                  onChange={(e) => rsvp.setGuestName(e.target.value)}
                  placeholder="Guest / Family Name *"
                  className="w-full border bg-white/90 px-3.5 py-2.5 text-sm text-[#2E151B]"
                  style={{ borderColor: `${gold}99` }}
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={rsvp.status}
                    onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                    className="border bg-white/90 px-3 py-2.5 text-sm text-[#2E151B]"
                    style={{ borderColor: `${gold}99` }}
                  >
                    <option value="attending">Attending</option>
                    <option value="declined">Regretfully Declining</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    className="border bg-white/90 px-3 py-2.5 text-sm text-[#2E151B]"
                    style={{ borderColor: `${gold}99` }}
                  />
                </div>
                <textarea
                  rows={2}
                  value={rsvp.message}
                  onChange={(e) => rsvp.setMessage(e.target.value)}
                  placeholder="Your royal blessing..."
                  className="w-full border bg-white/90 px-3.5 py-2 text-sm text-[#2E151B]"
                  style={{ borderColor: `${gold}99` }}
                />
                {rsvp.error && <p className="text-xs text-red-700">{rsvp.error}</p>}
                <button
                  type="submit"
                  disabled={rsvp.submitting}
                  className="w-full py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFF6E5]"
                  style={{ backgroundColor: accent }}
                >
                  {rsvp.submitting ? 'Confirming...' : 'Confirm Attendance'}
                </button>
              </form>
            )}
          </div>
          {publicWishes.length > 0 && (
            <div className="mt-5 space-y-2">
              {publicWishes.slice(0, 3).map((w) => (
                <p key={w.id} className="border-l-2 pl-3 text-xs italic opacity-80" style={{ borderColor: gold }}>
                  “{w.message}” — <strong>{w.guestName}</strong>
                </p>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 8. Royal Closing Seal */}
      <footer className="py-10 text-center text-[#FFF6E5]" style={{ backgroundColor: accent }}>
        <RoyalCrest monogram={content.monogram} gold={gold} />
        <p className="font-cinzel-script mt-3 text-xl tracking-wide">
          {content.groomName} &amp; {content.brideName}
        </p>
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 border border-[#F3D185]/70 px-5 py-2 text-xs text-[#F3D185]"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Royal Invite
        </a>
      </footer>
    </div>
  );
}
