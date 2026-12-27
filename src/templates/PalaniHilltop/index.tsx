import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Check, ExternalLink, RotateCcw, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const STEPS = [
  { id: 0, elev: '200m', label: 'Foothills Welcome' },
  { id: 1, elev: '450m', label: 'Our Journey' },
  { id: 2, elev: '720m', label: 'Summit Ceremonies' },
  { id: 3, elev: '880m', label: 'Skyline Gallery' },
  { id: 4, elev: 'Peak', label: 'Blessing RSVP' },
];

export default function PalaniHilltopTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  skipOpening = false,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [opened, setOpened] = useState(skipOpening);
  const [step, setStep] = useState(0);
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const hillArt = template.artworkUrl || '/src/assets/images/tpl_palani_cloud_steps_1798386852005.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="relative min-h-screen bg-[#EDF1EE] text-[#1E2A25] font-sans overflow-x-clip">
      {/* Vertical Cloud-Veil Parting Opening */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="cloud-veil"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.5 } }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#1D2D27]"
          >
            <SafeImage src={hillArt} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <motion.div exit={{ y: '-100%' }} transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-x-0 top-0 h-1/2 bg-[#F2F5F3]/80 backdrop-blur-md" />
            <motion.div exit={{ y: '100%' }} transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-x-0 bottom-0 h-1/2 bg-[#F2F5F3]/80 backdrop-blur-md" />

            <motion.div exit={{ opacity: 0, scale: 0.94 }} className="relative z-10 text-center px-6 max-w-md">
              <p className="font-tamil-script text-sm text-[#2A5842]">{template.tamilName}</p>
              <h1 className="font-editorial mt-2 text-4xl sm:text-5xl font-medium text-[#1A2822]">
                {content.groomName} &amp; {content.brideName}
              </h1>
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-7 inline-flex items-center gap-2 bg-[#2A5842] px-7 py-3.5 text-xs font-semibold uppercase tracking-wider text-white cursor-pointer hover:bg-[#1e4030]"
              >
                <ArrowUp className="h-4 w-4" />
                Ascend Through Clouds
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Elevation Progress Bar */}
      <header className="sticky top-0 z-30 border-b border-[#1E2A25]/12 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-3">
          <span className="font-editorial text-xl font-medium text-[#2A5842]">{content.monogram} Ascent</span>
          <div className="hidden md:flex items-center gap-4">
            {STEPS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`text-xs font-medium pb-1 whitespace-nowrap ${
                  step === s.id ? 'border-b-2 border-[#2A5842] text-[#2A5842]' : 'text-[#1E2A25]/60 hover:text-[#1E2A25]'
                }`}
              >
                {s.elev} · {s.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setOpened(false)}
            className="inline-flex items-center gap-1 border border-[#1E2A25]/20 px-2.5 py-1.5 text-[11px]"
          >
            <RotateCcw className="h-3 w-3" />
            Replay
          </button>
        </div>
        <div className="flex md:hidden overflow-x-auto gap-2 border-t border-[#1E2A25]/10 px-4 py-2">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`whitespace-nowrap shrink-0 px-3 py-1 text-xs border ${
                step === s.id ? 'border-[#2A5842] bg-[#2A5842] text-white' : 'border-[#1E2A25]/15'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-6 py-12 space-y-10">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.section key="s0" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-8">
              <div className="relative h-[400px] overflow-hidden">
                <SafeImage src={hillArt} alt="Misty hilltop temple stone steps" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                <div className="absolute inset-x-6 bottom-8 text-white">
                  <p className="font-tamil-script text-sm text-[#F4D08A]">{content.blessingLine}</p>
                  <h1 className="font-editorial mt-2 text-4xl sm:text-6xl font-medium">
                    {content.groomName} &amp; {content.brideName}
                  </h1>
                  <p className="mt-2 text-sm text-white/85">{formatReadableDate(content.weddingDate)} · {content.venueName}</p>
                </div>
              </div>
              <div className="bg-white border border-[#1E2A25]/10 p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                <p className="max-w-xl text-sm leading-relaxed text-[#1E2A25]/80">{content.invitationMessage}</p>
                <div className="text-right shrink-0">
                  <p className="font-editorial text-3xl font-semibold text-[#2A5842] tabular-nums">{countdown.days} Days</p>
                  <p className="text-xs text-[#1E2A25]/60">Until the summit ceremony</p>
                </div>
              </div>
            </motion.section>
          )}

          {step === 1 && (
            <motion.section key="s1" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-6">
              <h2 className="font-editorial text-4xl font-medium">Steps Along Our Story</h2>
              <div className="grid gap-6 md:grid-cols-3">
                {content.milestones.map((ms, idx) => (
                  <div key={ms.id} className="bg-white border border-[#1E2A25]/10 p-7">
                    <p className="font-mono text-xs text-[#2A5842] tabular-nums">Step 0{idx + 1} · {ms.year}</p>
                    <h3 className="font-editorial mt-2 text-2xl">{ms.title}</h3>
                    <p className="mt-2 text-sm text-[#1E2A25]/75">{ms.description}</p>
                  </div>
                ))}
              </div>
            </motion.section>
          )}

          {step === 2 && (
            <motion.section key="s2" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-6">
              <h2 className="font-editorial text-4xl font-medium">Summit Ceremonies</h2>
              <div className="grid gap-6 md:grid-cols-3">
                {content.events.map((ev) => (
                  <article key={ev.id} className="bg-white border border-[#1E2A25]/10 p-7 flex flex-col justify-between">
                    <div>
                      <p className="font-mono text-xs text-[#2A5842] tabular-nums">{formatShortDate(ev.date)} · {ev.startTime}</p>
                      <h3 className="font-editorial mt-2 text-3xl">{ev.title}</h3>
                      <p className="mt-3 text-sm text-[#1E2A25]/78">{ev.description}</p>
                    </div>
                    <div className="mt-6 border-t border-[#1E2A25]/10 pt-4 text-xs">
                      <p className="font-semibold">{ev.venue}</p>
                      {safeExternalHref(ev.mapsUrl) && (
                        <a href={safeExternalHref(ev.mapsUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 pt-2 font-medium text-[#2A5842] underline underline-offset-4">
                          Directions <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </motion.section>
          )}

          {step === 3 && (
            <motion.section key="s3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-8">
              <h2 className="font-editorial text-4xl font-medium">Skyline Frames &amp; Wishes</h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {content.photos.map((photo) => (
                  <figure key={photo.id} className="bg-white border border-[#1E2A25]/10 p-3">
                    <div className="aspect-[4/3] overflow-hidden">
                      <SafeImage src={photo.url} alt={photo.altText} className="h-full w-full object-cover" />
                    </div>
                    {photo.caption && <figcaption className="pt-2.5 text-center text-xs text-[#1E2A25]/70">{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
              {publicWishes.length > 0 && (
                <div className="grid gap-5 sm:grid-cols-3">
                  {publicWishes.map((w) => (
                    <blockquote key={w.id} className="bg-white border border-[#1E2A25]/10 p-6">
                      <p className="font-editorial text-lg italic">“{w.message}”</p>
                      <footer className="mt-2 text-xs text-[#2A5842]">— {w.guestName}</footer>
                    </blockquote>
                  ))}
                </div>
              )}
            </motion.section>
          )}

          {step === 4 && (
            <motion.section key="s4" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="mx-auto max-w-2xl bg-white border border-[#1E2A25]/12 p-8 sm:p-10">
              <h2 className="font-editorial text-center text-4xl font-medium text-[#2A5842]">Summit Blessing RSVP</h2>
              {rsvp.submitted ? (
                <div className="mt-6 text-center py-6 space-y-2">
                  <Check className="mx-auto h-8 w-8 text-[#2A5842]" />
                  <p className="font-editorial text-3xl">Confirmed, {rsvp.guestName}</p>
                </div>
              ) : (
                <form onSubmit={rsvp.submit} className="mt-6 space-y-4">
                  {rsvp.error && <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2" role="alert">{rsvp.error}</p>}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input type="text" required value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Your name *" className="w-full border border-[#1E2A25]/20 px-4 py-3 text-sm focus:outline-none" />
                    <input type="tel" value={rsvp.phone} onChange={(e) => rsvp.setPhone(e.target.value)} placeholder="Phone / WhatsApp" className="w-full border border-[#1E2A25]/20 px-4 py-3 text-sm focus:outline-none" />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <select value={rsvp.status} onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')} className="w-full border border-[#1E2A25]/20 px-4 py-3 text-sm focus:outline-none">
                      <option value="attending">Attending</option>
                      <option value="declined">Sending Blessings</option>
                    </select>
                    {rsvp.status === 'attending' && (
                      <select value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value))} className="w-full border border-[#1E2A25]/20 px-4 py-3 text-sm tabular-nums focus:outline-none">
                        {[1, 2, 3, 4, 5, 6].map((n) => (<option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>))}
                      </select>
                    )}
                  </div>
                  <textarea rows={3} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Write a blessing..." className="w-full border border-[#1E2A25]/20 px-4 py-3 text-sm focus:outline-none" />
                  <button type="submit" disabled={rsvp.submitting} className="w-full bg-[#2A5842] py-3.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1e4030] disabled:opacity-60">
                    {rsvp.submitting ? 'Saving...' : 'Confirm Attendance'}
                  </button>
                </form>
              )}
            </motion.section>
          )}
        </AnimatePresence>

        {/* Bottom Step Controls */}
        <div className="flex items-center justify-between border-t border-[#1E2A25]/12 pt-6">
          <button type="button" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))} className="text-xs font-medium disabled:opacity-35">
            ← Previous Step
          </button>
          <a href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2A5842]">
            <Share2 className="h-3.5 w-3.5" />
            Share
          </a>
          <button type="button" disabled={step === STEPS.length - 1} onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))} className="text-xs font-medium disabled:opacity-35">
            Next Step →
          </button>
        </div>
      </main>
    </div>
  );
}
