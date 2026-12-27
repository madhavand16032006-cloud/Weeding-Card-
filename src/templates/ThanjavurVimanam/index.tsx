import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function ThanjavurVimanamTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  skipOpening = false,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [opened, setOpened] = useState(skipOpening);
  const [activeIdx, setActiveIdx] = useState(0);
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const stoneArt = template.artworkUrl || '/src/assets/images/tpl_thanjavur_granite_1798386852594.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="relative min-h-screen bg-[#E9DEC8] text-[#2B2016] font-sans overflow-x-clip">
      {/* Monolithic Sliding Granite Temple Lintel Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="granite-gate"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.65 } }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#261B12]"
          >
            {/* Left Monolith Slab */}
            <motion.div
              exit={{ x: '-100%' }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 w-1/2 border-r-2 border-[#B3833A] bg-[#36271A]"
            >
              <SafeImage src={stoneArt} alt="" className="h-full w-full object-cover opacity-55" />
            </motion.div>

            {/* Right Monolith Slab */}
            <motion.div
              exit={{ x: '100%' }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 right-0 w-1/2 border-l-2 border-[#B3833A] bg-[#36271A]"
            >
              <SafeImage src={stoneArt} alt="" className="h-full w-full object-cover opacity-55" />
            </motion.div>

            {/* Center Chola Stone Plaque */}
            <motion.div
              exit={{ y: -24, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative z-10 border-2 border-[#D4A75A] bg-[#21170E]/92 px-8 py-10 text-center text-[#F5EAD5] max-w-md mx-4"
            >
              <p className="font-tamil-script text-sm text-[#D4A75A]">{template.tamilName}</p>
              <h1 className="font-editorial mt-3 text-4xl sm:text-5xl font-medium">
                {content.groomName} &amp; {content.brideName}
              </h1>
              <p className="mt-2 font-mono text-xs tracking-[0.2em] uppercase text-[#D4A75A]/85 tabular-nums">
                {formatReadableDate(content.weddingDate)}
              </p>
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-8 bg-[#D4A75A] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#21170E] hover:bg-[#e5be76] cursor-pointer"
              >
                Part Stone Gates
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Courtyard Banner */}
      <header className="relative min-h-[500px] flex flex-col justify-end overflow-hidden bg-[#261B12]">
        <SafeImage src={stoneArt} alt="Chola sandstone temple courtyard" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E140C]/92 via-[#1E140C]/45 to-[#1E140C]/20" />
        <div className="absolute top-5 right-5 z-10">
          <button
            type="button"
            onClick={() => setOpened(false)}
            className="inline-flex items-center gap-1.5 border border-[#D4A75A]/60 bg-[#1E140C]/70 px-3 py-1.5 text-[11px] font-medium text-[#F5EAD5] backdrop-blur-sm hover:bg-[#D4A75A] hover:text-[#1E140C]"
          >
            <RotateCcw className="h-3 w-3" />
            Replay Entrance
          </button>
        </div>

        <div className="relative mx-auto w-full max-w-[1240px] px-6 py-12 lg:px-10 text-[#F7EEDC]">
          <p className="font-tamil-script text-sm text-[#E0B76A]">{content.blessingLine}</p>
          <h1 className="font-editorial mt-2 text-[clamp(2.8rem,5.4vw,5rem)] font-medium leading-[1.03] text-balance">
            {content.groomName} &amp; {content.brideName}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#F7EEDC]/82">
            {content.invitationMessage}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-[1240px] px-6 py-16 space-y-20 lg:px-10">
        {/* Monumental Chola Inscription Countdown Band */}
        <section className="grid grid-cols-2 gap-6 border-y-2 border-[#2B2016]/30 py-8 md:grid-cols-4 text-center">
          {[
            { l: 'Days Remaining', v: countdown.days },
            { l: 'Hours', v: countdown.hours },
            { l: 'Minutes', v: countdown.minutes },
            { l: 'Seconds', v: countdown.seconds },
          ].map((item) => (
            <div key={item.l}>
              <p className="font-editorial text-5xl font-semibold tabular-nums text-[#7C3E1D]">
                {String(item.v).padStart(2, '0')}
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[#2B2016]/65">{item.l}</p>
            </div>
          ))}
        </section>

        {/* Horizontal Carved Stone Frieze Event Selector */}
        <section className="space-y-8">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#7C3E1D]">
              Stone Inscription Schedule
            </p>
            <h2 className="font-editorial mt-1 text-4xl font-medium">Sacred Gatherings</h2>
          </div>

          <div className="flex flex-wrap gap-3">
            {content.events.map((ev, idx) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`border px-5 py-3 text-left transition-colors ${
                  activeIdx === idx
                    ? 'border-[#2B2016] bg-[#2B2016] text-[#F5EAD5]'
                    : 'border-[#2B2016]/25 bg-[#F5EFE1] text-[#2B2016] hover:border-[#7C3E1D]'
                }`}
              >
                <span className="block font-mono text-[10px] uppercase opacity-75 tabular-nums">
                  {formatShortDate(ev.date)}
                </span>
                <span className="font-editorial text-xl">{ev.title}</span>
              </button>
            ))}
          </div>

          {content.events[activeIdx] && (
            <motion.div
              key={content.events[activeIdx].id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid gap-8 border-2 border-[#2B2016]/20 bg-[#F5EFE1] p-8 sm:p-10 lg:grid-cols-12"
            >
              <div className="lg:col-span-8">
                <p className="font-tamil-script text-sm text-[#7C3E1D]">
                  {content.events[activeIdx].tamilTitle || 'சுப நிகழ்ச்சி'}
                </p>
                <h3 className="font-editorial mt-2 text-4xl font-medium">{content.events[activeIdx].title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-[#2B2016]/80">
                  {content.events[activeIdx].description}
                </p>
              </div>
              <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#2B2016]/15 pt-6 lg:pt-0 lg:pl-8 space-y-2 text-sm">
                <p className="font-semibold tabular-nums">{formatReadableDate(content.events[activeIdx].date)}</p>
                <p className="text-[#7C3E1D] font-medium tabular-nums">{content.events[activeIdx].startTime}</p>
                <p className="font-medium pt-2">{content.events[activeIdx].venue}</p>
                <p className="text-xs text-[#2B2016]/70">{content.events[activeIdx].address}</p>
                {safeExternalHref(content.events[activeIdx].mapsUrl) && (
                  <a
                    href={safeExternalHref(content.events[activeIdx].mapsUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 pt-3 text-xs font-semibold text-[#7C3E1D] underline underline-offset-4"
                  >
                    Directions
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </section>

        {/* Families & Photo Gallery */}
        <section className="grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="border-t-2 border-[#7C3E1D] pt-5">
              <p className="text-xs uppercase tracking-wider text-[#7C3E1D]">House of the Bride</p>
              <p className="font-editorial text-3xl mt-1">{content.brideName}</p>
              <p className="text-sm text-[#2B2016]/75 mt-1">{content.brideParents}</p>
            </div>
            <div className="border-t-2 border-[#7C3E1D] pt-5">
              <p className="text-xs uppercase tracking-wider text-[#7C3E1D]">House of the Groom</p>
              <p className="font-editorial text-3xl mt-1">{content.groomName}</p>
              <p className="text-sm text-[#2B2016]/75 mt-1">{content.groomParents}</p>
            </div>
            <div className="space-y-4 border-t border-[#2B2016]/15 pt-5">
              {content.milestones.map((ms) => (
                <div key={ms.id}>
                  <p className="font-mono text-xs text-[#7C3E1D] tabular-nums">{ms.year} · {ms.title}</p>
                  <p className="text-xs text-[#2B2016]/75 mt-0.5">{ms.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 grid gap-5 sm:grid-cols-2">
            {content.photos.map((photo) => (
              <figure key={photo.id} className="border border-[#2B2016]/20 bg-[#F5EFE1] p-2.5">
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeImage src={photo.url} alt={photo.altText} className="h-full w-full object-cover" fallbackTitle={content.monogram} />
                </div>
                {photo.caption && <figcaption className="pt-2.5 text-xs text-[#2B2016]/70">{photo.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>

        {publicWishes.length > 0 && (
          <section className="grid gap-5 sm:grid-cols-3 border-t border-[#2B2016]/20 pt-12">
            {publicWishes.map((w) => (
              <blockquote key={w.id} className="bg-[#F5EFE1] border border-[#2B2016]/15 p-6">
                <p className="font-editorial text-lg italic">“{w.message}”</p>
                <footer className="mt-2 text-xs text-[#7C3E1D]">— {w.guestName}</footer>
              </blockquote>
            ))}
          </section>
        )}

        {/* Carved Granite Tablet RSVP */}
        <section className="mx-auto max-w-2xl bg-[#2B2016] text-[#F5EAD5] p-8 sm:p-12 border-4 border-[#B3833A]/60">
          <p className="text-center text-xs tracking-[0.22em] uppercase text-[#E0B76A]">Granite Registry</p>
          <h2 className="font-editorial mt-2 text-center text-4xl font-medium">Inscribe Your RSVP</h2>

          {rsvp.submitted ? (
            <div className="mt-6 text-center py-6 space-y-2">
              <Check className="mx-auto h-8 w-8 text-[#E0B76A]" />
              <p className="font-editorial text-3xl">Recorded, {rsvp.guestName}</p>
            </div>
          ) : (
            <form onSubmit={rsvp.submit} className="mt-8 space-y-4">
              {rsvp.error && <p className="text-xs text-red-100 border border-red-400 px-3 py-2" role="alert">{rsvp.error}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={rsvp.guestName}
                  onChange={(e) => rsvp.setGuestName(e.target.value)}
                  placeholder="Full name *"
                  className="w-full border border-[#E0B76A]/40 bg-[#1F160E] px-4 py-3 text-sm text-white placeholder:text-[#F5EAD5]/50 focus:border-[#E0B76A] focus:outline-none"
                />
                <input
                  type="tel"
                  value={rsvp.phone}
                  onChange={(e) => rsvp.setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp"
                  className="w-full border border-[#E0B76A]/40 bg-[#1F160E] px-4 py-3 text-sm text-white placeholder:text-[#F5EAD5]/50 focus:border-[#E0B76A] focus:outline-none"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <select
                  value={rsvp.status}
                  onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                  className="w-full border border-[#E0B76A]/40 bg-[#1F160E] px-4 py-3 text-sm text-white focus:outline-none"
                >
                  <option value="attending">Attending Ceremony</option>
                  <option value="declined">Sending Blessings</option>
                </select>
                {rsvp.status === 'attending' && (
                  <select
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    className="w-full border border-[#E0B76A]/40 bg-[#1F160E] px-4 py-3 text-sm text-white tabular-nums focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                )}
              </div>
              <textarea
                rows={3}
                value={rsvp.message}
                onChange={(e) => rsvp.setMessage(e.target.value)}
                placeholder="Write a blessing..."
                className="w-full border border-[#E0B76A]/40 bg-[#1F160E] px-4 py-3 text-sm text-white placeholder:text-[#F5EAD5]/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={rsvp.submitting}
                className="w-full bg-[#D4A75A] py-3.5 text-xs font-semibold uppercase tracking-wider text-[#21170E] hover:bg-[#e5be76] disabled:opacity-60"
              >
                {rsvp.submitting ? 'Saving...' : 'Confirm Attendance'}
              </button>
            </form>
          )}
        </section>
      </main>

      <footer className="border-t border-[#2B2016]/20 py-8 text-center text-xs">
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-[#7C3E1D] hover:underline underline-offset-4"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Invitation on WhatsApp
        </a>
      </footer>
    </div>
  );
}
