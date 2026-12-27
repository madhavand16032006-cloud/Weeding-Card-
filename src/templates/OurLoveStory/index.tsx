import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Check, ExternalLink, Heart, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function OurLoveStoryTemplate({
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

  const bg = theme.backgroundColor || '#FBF3EC';
  const textColor = theme.textColor || '#3D2722';
  const accent = theme.accentColor || '#C86652';
  const deskArt = '/src/assets/images/tpl_storybook_heirloom_desk_1798386309225.jpg';
  const silArt = '/src/assets/images/tpl_cinema_silhouettes_1798385194136.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="relative min-h-screen overflow-x-clip font-sans" style={{ backgroundColor: bg, color: textColor }}>
      {/* 1. Cinematic Polaroid Filmstrip Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="story-polaroid"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.65 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
            style={{ background: 'linear-gradient(150deg, #F6D8C8 0%, #FBF3EC 55%, #EED0CE 100%)' }}
          >
            <div className="rotate-[-2deg] bg-white p-3.5 pb-7 shadow-2xl max-w-[290px] w-full">
              <SafeImage src={content.couplePhotoUrl || silArt} alt="Our story cover" className="aspect-[4/3] w-full object-cover" />
              <p className="font-editorial italic mt-3 text-2xl text-[#3D2722]">
                {content.groomName.split(' ')[0]} &amp; {content.brideName.split(' ')[0]}
              </p>
              <p className="text-[10px] tracking-[0.2em] uppercase mt-0.5" style={{ color: accent }}>
                {formatShortDate(content.weddingDate)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpened(true)}
              className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-lg hover:scale-105 transition-transform"
              style={{ backgroundColor: accent }}
            >
              <Camera className="h-4 w-4" />
              Open Scrapbook
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b px-5 py-3 backdrop-blur-sm" style={{ backgroundColor: `${bg}ee`, borderColor: `${accent}26` }}>
        <span className="font-editorial italic text-xl" style={{ color: accent }}>Our Love Story</span>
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

      {/* 2. Meet the Couple Polaroid Collage */}
      <section className="mx-auto max-w-[1000px] px-6 py-12 grid gap-10 md:grid-cols-12 md:items-center">
        <div className="md:col-span-6 relative pb-8">
          <div className="rotate-[-2.5deg] bg-white p-3 pb-6 shadow-xl max-w-sm">
            <SafeImage src={content.couplePhotoUrl || silArt} alt="Couple memory" className="aspect-[4/3] w-full object-cover" />
            <p className="font-editorial italic mt-2 text-center text-lg">Chapter One: Forever</p>
          </div>
          <div className="rotate-[4deg] bg-white p-2 pb-4 shadow-lg w-40 absolute right-2 bottom-0">
            <SafeImage src={deskArt} alt="Heirloom scrapbook" className="aspect-square w-full object-cover" />
          </div>
        </div>
        <div className="md:col-span-6 space-y-3">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase" style={{ color: accent }}>
            {content.blessingLine}
          </p>
          <h1 className="font-editorial text-4xl font-medium italic sm:text-5xl">
            {content.groomName} &amp; {content.brideName}
          </h1>
          <p className="text-sm leading-relaxed opacity-80">{content.invitationMessage}</p>
          {content.showCountdown && (
            <div className="inline-flex items-center gap-2 bg-white px-4 py-2 shadow-sm text-xs font-medium" style={{ color: accent }}>
              <Heart className="h-3.5 w-3.5" style={{ fill: accent }} />
              {countdown.days} days until we say yes
            </div>
          )}
        </div>
      </section>

      {/* 3. Relationship Timeline */}
      {content.milestones.length > 0 && (
        <section className="py-12 px-6 bg-white/60 border-y" style={{ borderColor: `${accent}22` }}>
          <div className="mx-auto max-w-[920px]">
            <h2 className="font-editorial italic text-center text-4xl font-medium" style={{ color: accent }}>
              Our Moments Together
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {content.milestones.map((m, i) => (
                <div
                  key={m.id}
                  className="bg-white p-5 shadow-md"
                  style={{ transform: `rotate(${i % 2 === 0 ? '-1deg' : '1deg'})` }}
                >
                  <span className="font-mono text-[11px] font-semibold" style={{ color: accent }}>{m.year}</span>
                  <h3 className="font-editorial text-2xl mt-1">{m.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-75">{m.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Sticky-Note Celebrations */}
      <section className="mx-auto max-w-[960px] px-6 py-12">
        <h2 className="font-editorial italic text-center text-4xl font-medium" style={{ color: accent }}>
          Save the Dates &amp; Celebrations
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {content.events.map((ev, i) => (
            <div
              key={ev.id}
              className="p-6 shadow-md border-t-4 bg-white"
              style={{ borderColor: accent, transform: `rotate(${i % 2 === 0 ? '0.8deg' : '-0.8deg'})` }}
            >
              <p className="font-mono text-[11px] font-semibold" style={{ color: accent }}>
                {formatShortDate(ev.date)} · {ev.startTime}
              </p>
              <h3 className="font-editorial mt-2 text-2xl font-medium">{ev.title}</h3>
              <p className="mt-1.5 text-xs opacity-75">{ev.description}</p>
              <p className="mt-3 text-xs font-semibold">{ev.venue}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Postcard Venue & RSVP */}
      <section className="mx-auto max-w-[920px] px-6 pb-14 grid gap-6 md:grid-cols-2">
        <div className="bg-white p-7 shadow-md border border-dashed" style={{ borderColor: accent }}>
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: accent }}>Postcard · Venue</p>
          <h3 className="font-editorial mt-2 text-3xl">{content.venueName}</h3>
          <p className="mt-2 text-xs leading-relaxed opacity-75">{content.venueAddress}</p>
          <p className="mt-2 text-xs font-medium" style={{ color: accent }}>{formatReadableDate(content.weddingDate)}</p>
          {safeExternalHref(content.venueMapsUrl) && (
            <a
              href={safeExternalHref(content.venueMapsUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold text-white"
              style={{ backgroundColor: accent }}
            >
              Open Map <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {content.allowRsvp && (
          <div className="bg-white p-7 shadow-md">
            <h3 className="font-editorial italic text-3xl" style={{ color: accent }}>
              {language === 'ta' ? 'கலந்து கொள்ள' : 'Write Your RSVP'}
            </h3>
            {rsvp.submitted ? (
              <div className="py-6 text-center">
                <Check className="mx-auto h-7 w-7" style={{ color: accent }} />
                <p className="font-editorial mt-2 text-2xl">Can’t wait to celebrate, {rsvp.guestName}!</p>
              </div>
            ) : (
              <form onSubmit={rsvp.submit} className="mt-4 space-y-3">
                <input
                  required
                  value={rsvp.guestName}
                  onChange={(e) => rsvp.setGuestName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full border-b px-1 py-2 text-sm text-[#3D2722] focus:outline-none"
                  style={{ borderColor: `${accent}66` }}
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={rsvp.status}
                    onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                    className="border-b py-2 text-xs text-[#3D2722] focus:outline-none"
                    style={{ borderColor: `${accent}66` }}
                  >
                    <option value="attending">Joining the Fun</option>
                    <option value="declined">Cheering From Afar</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    className="border-b py-2 text-xs text-[#3D2722] focus:outline-none"
                    style={{ borderColor: `${accent}66` }}
                  />
                </div>
                <textarea
                  rows={2}
                  value={rsvp.message}
                  onChange={(e) => rsvp.setMessage(e.target.value)}
                  placeholder="Sign our scrapbook..."
                  className="w-full border-b px-1 py-2 text-sm text-[#3D2722] focus:outline-none"
                  style={{ borderColor: `${accent}66` }}
                />
                {rsvp.error && <p className="text-xs text-red-600">{rsvp.error}</p>}
                <button
                  type="submit"
                  disabled={rsvp.submitting}
                  className="w-full rounded-full py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                  style={{ backgroundColor: accent }}
                >
                  {rsvp.submitting ? 'Saving...' : 'Sign Scrapbook & RSVP'}
                </button>
              </form>
            )}
          </div>
        )}
      </section>

      {publicWishes.length > 0 && (
        <div className="mx-auto max-w-[920px] px-6 pb-8 grid gap-3 sm:grid-cols-2">
          {publicWishes.slice(0, 4).map((w) => (
            <p key={w.id} className="bg-white p-4 shadow-sm text-xs italic">“{w.message}” — <strong>{w.guestName}</strong></p>
          ))}
        </div>
      )}

      <footer className="py-10 text-center border-t" style={{ borderColor: `${accent}26`, backgroundColor: '#F6E4DB' }}>
        <p className="font-editorial italic text-3xl">To be continued...</p>
        <p className="mt-1 text-xs uppercase tracking-[0.2em]" style={{ color: accent }}>
          {content.groomName} &amp; {content.brideName}
        </p>
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs shadow-sm"
          style={{ color: accent }}
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Story
        </a>
      </footer>
    </div>
  );
}
