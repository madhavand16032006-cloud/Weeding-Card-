import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function EternalEleganceTemplate({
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

  const bg = theme.backgroundColor || '#FAF8F4';
  const textColor = theme.textColor || '#1C1B19';
  const accent = theme.accentColor || '#A38348';
  const portrait = content.couplePhotoUrl || '/src/assets/images/couple_editorial_portrait_1798382660133.jpg';
  const secondary = '/src/assets/images/hero_wedding_editorial_1798382657792.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="relative min-h-screen overflow-x-clip font-sans" style={{ backgroundColor: bg, color: textColor }}>
      {/* 1. Pure Typography Curtain Opening (Zero clutter, luxury editorial) */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="eternal-type"
            initial={{ opacity: 1 }}
            exit={{ y: '-100%', opacity: 0.9 }}
            transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center px-8 text-center"
            style={{ backgroundColor: bg, color: textColor }}
          >
            <p className="text-[11px] tracking-[0.34em] uppercase" style={{ color: accent }}>
              {formatShortDate(content.weddingDate)}
            </p>
            <h1 className="font-editorial mt-5 text-5xl font-light tracking-tight sm:text-7xl">
              {content.groomName}
              <span className="block font-light italic text-3xl my-2" style={{ color: accent }}>
                and
              </span>
              {content.brideName}
            </h1>
            <div className="my-8 h-12 w-px" style={{ backgroundColor: accent }} />
            <button
              type="button"
              onClick={() => setOpened(true)}
              className="cursor-pointer border px-9 py-3 text-[11px] font-medium tracking-[0.28em] uppercase transition-opacity hover:opacity-70"
              style={{ borderColor: textColor, color: textColor }}
            >
              Enter Invitation
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hairline Minimal Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b px-6 py-4 backdrop-blur-sm lg:px-12" style={{ backgroundColor: `${bg}eb`, borderColor: `${textColor}18` }}>
        <span className="text-[11px] font-medium tracking-[0.28em] uppercase">{content.monogram}</span>
        <button
          type="button"
          onClick={() => setOpened(false)}
          className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.18em] uppercase opacity-70 hover:opacity-100"
        >
          <RotateCcw className="h-3 w-3" />
          Replay
        </button>
      </header>

      {/* 2. Large Editorial Split Portrait & Typographic Message */}
      <section className="mx-auto grid max-w-[1240px] gap-10 px-6 py-12 lg:grid-cols-12 lg:items-center lg:px-12 lg:py-16">
        <div className="lg:col-span-5">
          <p className="text-[11px] tracking-[0.3em] uppercase" style={{ color: accent }}>
            {content.blessingLine}
          </p>
          <h1 className="font-editorial mt-4 text-5xl font-light leading-[1.03] tracking-tight sm:text-6xl">
            {content.groomName}
            <br />
            <span className="italic" style={{ color: accent }}>&amp;</span> {content.brideName}
          </h1>
          <p className="mt-6 text-sm leading-relaxed opacity-75">
            {content.invitationMessage}
          </p>
          <div className="mt-8 border-t pt-5 text-xs space-y-1 opacity-75" style={{ borderColor: `${textColor}1A` }}>
            <p>{content.groomParents}</p>
            <p>{content.brideParents}</p>
          </div>
        </div>
        <div className="lg:col-span-7">
          <div className="aspect-[4/3] overflow-hidden">
            <SafeImage src={portrait} alt="Couple editorial portrait" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* 3. Asymmetric Date & Countdown Band */}
      <section className="border-y py-14" style={{ borderColor: `${textColor}18` }}>
        <div className="mx-auto flex max-w-[1240px] flex-col justify-between gap-8 px-6 md:flex-row md:items-end lg:px-12">
          <div>
            <p className="text-[11px] tracking-[0.28em] uppercase" style={{ color: accent }}>The Date</p>
            <p className="font-editorial mt-2 text-4xl font-light sm:text-6xl">
              {formatReadableDate(content.weddingDate)}
            </p>
            <p className="mt-2 text-xs tracking-[0.18em] uppercase opacity-65">
              {content.weddingTime} · {content.venueName}
            </p>
          </div>
          {content.showCountdown && (
            <div className="flex gap-7 tabular-nums">
              {[
                { label: 'Days', val: countdown.days },
                { label: 'Hrs', val: countdown.hours },
                { label: 'Min', val: countdown.minutes },
              ].map((item) => (
                <div key={item.label} className="text-right">
                  <p className="font-editorial text-4xl font-light" style={{ color: accent }}>
                    {String(item.val).padStart(2, '0')}
                  </p>
                  <p className="text-[10px] tracking-[0.22em] uppercase opacity-55">{item.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Hairline Editorial Event Schedule */}
      <section className="mx-auto max-w-[1240px] px-6 py-16 lg:px-12">
        <p className="text-[11px] tracking-[0.28em] uppercase" style={{ color: accent }}>Order of Events</p>
        <div className="mt-6 divide-y border-y" style={{ borderColor: `${textColor}1A` }}>
          {content.events.map((ev) => (
            <div key={ev.id} className="grid gap-3 py-6 md:grid-cols-12 md:items-baseline">
              <div className="md:col-span-3 font-mono text-[11px] tracking-wider uppercase opacity-65">
                {formatShortDate(ev.date)} — {ev.startTime}
              </div>
              <div className="md:col-span-4">
                <h3 className="font-editorial text-3xl font-light">{ev.title}</h3>
              </div>
              <div className="md:col-span-5 text-xs leading-relaxed opacity-75">
                <p>{ev.description}</p>
                <p className="mt-1 font-medium opacity-100">{ev.venue}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Full-Width Gallery Strip */}
      <section className="mx-auto max-w-[1240px] px-6 pb-16 lg:px-12">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="aspect-[16/10] overflow-hidden">
            <SafeImage src={content.photos[0]?.url || secondary} alt="Editorial detail" className="h-full w-full object-cover" />
          </div>
          <div className="aspect-[16/10] overflow-hidden">
            <SafeImage src={content.photos[1]?.url || portrait} alt="Couple moment" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* 6. Venue & Minimal RSVP */}
      <section className="border-t py-16" style={{ borderColor: `${textColor}18` }}>
        <div className="mx-auto grid max-w-[1240px] gap-12 px-6 lg:grid-cols-12 lg:px-12">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-[11px] tracking-[0.28em] uppercase" style={{ color: accent }}>Location</p>
            <h3 className="font-editorial text-4xl font-light">{content.venueName}</h3>
            <p className="text-sm leading-relaxed opacity-75">{content.venueAddress}</p>
            {safeExternalHref(content.venueMapsUrl) && (
              <a
                href={safeExternalHref(content.venueMapsUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border-b pb-1 text-xs tracking-[0.2em] uppercase"
                style={{ borderColor: accent, color: accent }}
              >
                Open Maps <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          {content.allowRsvp && (
            <div className="lg:col-span-7">
              <p className="text-[11px] tracking-[0.28em] uppercase" style={{ color: accent }}>
                {language === 'ta' ? 'பதில்' : 'Kindly Reply'}
              </p>
              {rsvp.submitted ? (
                <div className="mt-4 flex items-center gap-3 py-6">
                  <Check className="h-5 w-5" style={{ color: accent }} />
                  <p className="font-editorial text-3xl font-light">Thank you, {rsvp.guestName}.</p>
                </div>
              ) : (
                <form onSubmit={rsvp.submit} className="mt-5 grid gap-4 sm:grid-cols-2">
                  <input
                    required
                    value={rsvp.guestName}
                    onChange={(e) => rsvp.setGuestName(e.target.value)}
                    placeholder="Full Name *"
                    className="border-b bg-transparent py-2.5 text-sm focus:outline-none"
                    style={{ borderColor: `${textColor}33` }}
                  />
                  <select
                    value={rsvp.status}
                    onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                    className="border-b bg-transparent py-2.5 text-sm focus:outline-none"
                    style={{ borderColor: `${textColor}33` }}
                  >
                    <option value="attending">Accepts with Pleasure</option>
                    <option value="declined">Regrets</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    placeholder="Guests"
                    className="border-b bg-transparent py-2.5 text-sm focus:outline-none"
                    style={{ borderColor: `${textColor}33` }}
                  />
                  <input
                    value={rsvp.message}
                    onChange={(e) => rsvp.setMessage(e.target.value)}
                    placeholder="Note for the couple"
                    className="border-b bg-transparent py-2.5 text-sm focus:outline-none"
                    style={{ borderColor: `${textColor}33` }}
                  />
                  {rsvp.error && <p className="sm:col-span-2 text-xs text-red-700">{rsvp.error}</p>}
                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      disabled={rsvp.submitting}
                      className="border px-8 py-3 text-[11px] font-medium tracking-[0.26em] uppercase transition-opacity hover:opacity-75"
                      style={{ borderColor: accent, color: accent }}
                    >
                      {rsvp.submitting ? 'Sending...' : 'Respond'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
        {publicWishes.length > 0 && (
          <div className="mx-auto mt-10 grid max-w-[1240px] gap-6 px-6 sm:grid-cols-3 lg:px-12">
            {publicWishes.slice(0, 3).map((w) => (
              <p key={w.id} className="border-t pt-3 text-xs italic opacity-75" style={{ borderColor: `${textColor}18` }}>
                “{w.message}” — {w.guestName}
              </p>
            ))}
          </div>
        )}
      </section>

      {/* 7. Minimal Colophon Closing */}
      <footer className="border-t py-10 px-6 text-center" style={{ borderColor: `${textColor}18` }}>
        <p className="font-editorial text-2xl font-light">{content.monogram}</p>
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 text-[11px] tracking-[0.22em] uppercase"
          style={{ color: accent }}
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Link
        </a>
      </footer>
    </div>
  );
}
