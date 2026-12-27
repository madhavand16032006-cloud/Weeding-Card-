import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, Heart, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function FloralRomanceTemplate({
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

  const bg = theme.backgroundColor || '#FDF5F7';
  const textColor = theme.textColor || '#422835';
  const accent = theme.accentColor || '#B85A7C';
  const lavender = '#8E74A8';
  const floralArt = template.artworkUrl || '/src/assets/images/tpl_floral_romance_1798382660519.jpg';
  const coupleArt = content.couplePhotoUrl || '/src/assets/images/couple_editorial_portrait_1798382660133.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const d = new Date(`${content.weddingDate}T12:00:00`);
  const month = Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-IN', { month: 'long' });
  const day = Number.isNaN(d.getTime()) ? '' : d.getDate();
  const year = Number.isNaN(d.getTime()) ? '' : d.getFullYear();

  return (
    <div className="relative min-h-screen overflow-x-clip font-sans" style={{ backgroundColor: bg, color: textColor }}>
      {/* 1. Heart-Shaped Blooming Floral Opening (inspired by vertical reference card) */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="floral-bloom"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.5 } }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
            style={{ background: 'linear-gradient(160deg, #FBE4EC 0%, #EFE6F7 52%, #FDF5F7 100%)' }}
          >
            {/* Blooming concentric petals */}
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <motion.div
                key={i}
                initial={{ scale: 0.9, rotate: i * 60, opacity: 0.55 }}
                animate={{ rotate: i * 60 + 8 }}
                exit={{ scale: 2.1, rotate: i * 60 + 45, opacity: 0 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute h-56 w-56 rounded-full"
                style={{
                  background: i % 2 === 0 ? 'rgba(219,144,173,0.28)' : 'rgba(167,139,200,0.24)',
                  transformOrigin: 'center',
                  translateX: `${Math.cos((i * Math.PI) / 3) * 44}px`,
                  translateY: `${Math.sin((i * Math.PI) / 3) * 44}px`,
                }}
              />
            ))}

            <motion.div
              exit={{ scale: 1.08, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="relative z-10 flex flex-col items-center px-6 text-center"
            >
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="group relative flex h-44 w-44 cursor-pointer flex-col items-center justify-center rounded-full border-2 bg-white/85 shadow-[0_20px_60px_rgba(184,90,124,0.22)] backdrop-blur-sm transition-transform hover:scale-105"
                style={{ borderColor: accent }}
              >
                <Heart className="h-7 w-7 mb-1.5 transition-transform group-hover:scale-110" style={{ color: accent, fill: `${accent}33` }} />
                <span className="font-editorial text-2xl font-medium" style={{ color: accent }}>
                  {content.monogram}
                </span>
                <span className="mt-1 text-[10px] tracking-[0.22em] uppercase" style={{ color: lavender }}>
                  Tap to Bloom
                </span>
              </button>
              <p className="mt-6 font-editorial text-3xl font-medium" style={{ color: textColor }}>
                {content.groomName} &amp; {content.brideName}
              </p>
              <p className="mt-1 text-xs tracking-[0.2em] uppercase" style={{ color: lavender }}>
                {formatShortDate(content.weddingDate)}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle top lavender-rose header */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-5 py-3 border-b backdrop-blur-sm" style={{ backgroundColor: `${bg}ee`, borderColor: `${accent}26` }}>
        <span className="font-editorial text-lg italic" style={{ color: accent }}>
          {content.groomName.split(' ')[0]} &amp; {content.brideName.split(' ')[0]}
        </span>
        <button
          type="button"
          onClick={() => setOpened(false)}
          className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px]"
          style={{ borderColor: `${accent}55`, color: accent }}
        >
          <RotateCcw className="h-3 w-3" />
          Replay
        </button>
      </div>

      {/* 2. Full-Height Mobile-First Floral Frame Hero */}
      <section className="relative mx-auto max-w-[900px] px-5 pt-10 pb-12 text-center">
        <div
          className="overflow-hidden rounded-[36px] border-2 bg-white/75 p-4 shadow-[0_24px_70px_rgba(184,90,124,0.12)] sm:p-7"
          style={{ borderColor: `${accent}55` }}
        >
          <div className="relative overflow-hidden rounded-[26px]">
            <SafeImage src={floralArt} alt="Watercolour floral garden" className="aspect-[16/10] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#3E1F2E]/70 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <p className="text-[11px] tracking-[0.24em] uppercase text-white/85">{content.blessingLine}</p>
              <h1 className="font-editorial mt-1.5 text-4xl font-medium sm:text-6xl">
                {content.groomName} <span className="italic">&amp;</span> {content.brideName}
              </h1>
            </div>
          </div>

          <p className="mx-auto mt-6 max-w-lg font-editorial text-xl italic leading-relaxed" style={{ color: textColor }}>
            “{content.invitationMessage}”
          </p>
        </div>
      </section>

      {/* 3. Large Circular Save-the-Date Calendar Wheel */}
      <section className="px-5 py-10 text-center">
        <div
          className="relative mx-auto flex h-64 w-64 flex-col items-center justify-center rounded-full border-2 border-dashed bg-white/85 shadow-[0_18px_50px_rgba(142,116,168,0.18)]"
          style={{ borderColor: lavender }}
        >
          <span className="text-[10px] font-semibold tracking-[0.26em] uppercase" style={{ color: lavender }}>
            Save The Date
          </span>
          <span className="font-editorial mt-1 text-2xl italic" style={{ color: accent }}>
            {month}
          </span>
          <span className="font-editorial tabular-nums text-7xl font-medium leading-none" style={{ color: textColor }}>
            {day}
          </span>
          <span className="mt-1 text-xs tracking-[0.22em]" style={{ color: lavender }}>
            {year} · {content.weddingTime}
          </span>
          {content.showCountdown && (
            <span className="mt-2 rounded-full px-3 py-0.5 text-[10px] font-medium text-white" style={{ backgroundColor: accent }}>
              {countdown.days} days to go
            </span>
          )}
        </div>
      </section>

      {/* 4. Overlapping Couple Story Photo Frames */}
      <section className="mx-auto max-w-[920px] px-5 py-12 grid gap-8 md:grid-cols-12 md:items-center">
        <div className="relative md:col-span-6 pb-8 pr-6">
          <div className="overflow-hidden rounded-[24px] border-4 border-white shadow-xl">
            <SafeImage src={coupleArt} alt="Couple portrait" className="aspect-[4/5] w-full object-cover" />
          </div>
          <div className="absolute right-0 bottom-0 w-36 overflow-hidden rounded-[18px] border-4 border-white shadow-lg">
            <SafeImage src={floralArt} alt="Floral detail" className="aspect-square w-full object-cover" />
          </div>
        </div>
        <div className="md:col-span-6 space-y-4">
          <p className="text-xs font-medium tracking-[0.2em] uppercase" style={{ color: lavender }}>
            Our Love Story
          </p>
          <h2 className="font-editorial text-4xl font-medium" style={{ color: accent }}>
            Two hearts, one garden
          </h2>
          <p className="text-xs leading-relaxed opacity-80">
            <strong>{content.groomName}</strong> — {content.groomParents}
          </p>
          <p className="text-xs leading-relaxed opacity-80">
            <strong>{content.brideName}</strong> — {content.brideParents}
          </p>
          {content.milestones.length > 0 && (
            <div className="space-y-2.5 pt-2">
              {content.milestones.slice(0, 3).map((m) => (
                <div key={m.id} className="rounded-2xl border bg-white/80 px-4 py-3" style={{ borderColor: `${lavender}33` }}>
                  <p className="text-[11px] font-semibold" style={{ color: lavender }}>{m.year} · {m.title}</p>
                  <p className="mt-0.5 text-xs opacity-75">{m.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Pastel Floral Event Cards */}
      <section className="py-12 px-5" style={{ background: 'linear-gradient(180deg, rgba(239,230,247,0.5) 0%, rgba(251,228,236,0.45) 100%)' }}>
        <div className="mx-auto max-w-[960px]">
          <h2 className="font-editorial text-center text-4xl font-medium" style={{ color: accent }}>
            Garden Celebrations
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {content.events.map((ev) => (
              <div
                key={ev.id}
                className="rounded-[26px] border bg-white/90 p-6 text-center shadow-sm"
                style={{ borderColor: `${accent}33` }}
              >
                <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: lavender }}>
                  {formatShortDate(ev.date)}
                </p>
                <h3 className="font-editorial mt-2 text-2xl font-medium" style={{ color: accent }}>
                  {ev.title}
                </h3>
                <p className="mt-1 text-xs font-medium opacity-75">{ev.startTime}</p>
                <p className="mt-3 text-xs leading-relaxed opacity-75">{ev.description}</p>
                <p className="mt-3 border-t pt-3 text-xs font-semibold" style={{ borderColor: `${accent}22` }}>
                  {ev.venue}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Venue & Floral RSVP */}
      <section className="mx-auto max-w-[900px] px-5 py-12 grid gap-6 md:grid-cols-2">
        <div className="flex flex-col justify-center rounded-[28px] border bg-white/85 p-7 text-center" style={{ borderColor: `${lavender}44` }}>
          <Heart className="mx-auto h-5 w-5" style={{ color: accent }} />
          <p className="mt-2 text-[10px] tracking-[0.22em] uppercase" style={{ color: lavender }}>Venue</p>
          <h3 className="font-editorial mt-2 text-3xl font-medium">{content.venueName}</h3>
          <p className="mt-2 text-xs leading-relaxed opacity-75">{content.venueAddress}</p>
          <p className="mt-2 text-xs font-medium" style={{ color: accent }}>{formatReadableDate(content.weddingDate)}</p>
          {safeExternalHref(content.venueMapsUrl) && (
            <a
              href={safeExternalHref(content.venueMapsUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="mx-auto mt-5 inline-flex items-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-semibold text-white"
              style={{ backgroundColor: accent }}
            >
              View Map <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {content.allowRsvp && (
          <div className="rounded-[28px] border bg-white/85 p-7" style={{ borderColor: `${accent}44` }}>
            <h3 className="font-editorial text-center text-3xl font-medium" style={{ color: accent }}>
              {language === 'ta' ? 'வருகையைத் தெரிவிக்கவும்' : 'RSVP With Love'}
            </h3>
            {rsvp.submitted ? (
              <div className="py-8 text-center">
                <Check className="mx-auto h-7 w-7" style={{ color: accent }} />
                <p className="font-editorial mt-2 text-2xl">Thank you, {rsvp.guestName}!</p>
              </div>
            ) : (
              <form onSubmit={rsvp.submit} className="mt-4 space-y-3">
                <input
                  required
                  value={rsvp.guestName}
                  onChange={(e) => rsvp.setGuestName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full rounded-full border px-4 py-2.5 text-sm text-[#422835]"
                  style={{ borderColor: `${accent}44` }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={rsvp.status}
                    onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                    className="rounded-full border px-3 py-2 text-xs text-[#422835]"
                    style={{ borderColor: `${accent}44` }}
                  >
                    <option value="attending">Joyfully Yes</option>
                    <option value="declined">Sending Love</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    className="rounded-full border px-4 py-2 text-xs text-[#422835]"
                    style={{ borderColor: `${accent}44` }}
                  />
                </div>
                <textarea
                  rows={2}
                  value={rsvp.message}
                  onChange={(e) => rsvp.setMessage(e.target.value)}
                  placeholder="A sweet wish..."
                  className="w-full rounded-2xl border px-4 py-2 text-sm text-[#422835]"
                  style={{ borderColor: `${accent}44` }}
                />
                {rsvp.error && <p className="text-xs text-red-600">{rsvp.error}</p>}
                <button
                  type="submit"
                  disabled={rsvp.submitting}
                  className="w-full rounded-full py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                  style={{ backgroundColor: accent }}
                >
                  {rsvp.submitting ? 'Sending...' : 'Send RSVP'}
                </button>
              </form>
            )}
          </div>
        )}
      </section>

      {publicWishes.length > 0 && (
        <section className="mx-auto max-w-[900px] px-5 pb-10 grid gap-3 sm:grid-cols-2">
          {publicWishes.slice(0, 4).map((w) => (
            <div key={w.id} className="rounded-2xl border bg-white/80 p-4" style={{ borderColor: `${lavender}33` }}>
              <p className="font-editorial italic text-base">“{w.message}”</p>
              <p className="mt-1 text-[11px] font-semibold" style={{ color: accent }}>— {w.guestName}</p>
            </div>
          ))}
        </section>
      )}

      {/* 7. Floral Closing Wreath */}
      <footer className="py-12 text-center border-t" style={{ borderColor: `${accent}26`, background: 'linear-gradient(180deg, #FBE4EC 0%, #EFE6F7 100%)' }}>
        <Heart className="mx-auto h-6 w-6" style={{ color: accent, fill: `${accent}44` }} />
        <p className="font-editorial mt-3 text-3xl font-medium" style={{ color: textColor }}>
          Thank You for Celebrating With Us
        </p>
        <p className="mt-1 text-xs tracking-[0.2em] uppercase" style={{ color: lavender }}>
          {content.groomName} &amp; {content.brideName}
        </p>
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-1.5 rounded-full border bg-white/85 px-6 py-2 text-xs font-medium"
          style={{ borderColor: accent, color: accent }}
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Invitation
        </a>
      </footer>
    </div>
  );
}
