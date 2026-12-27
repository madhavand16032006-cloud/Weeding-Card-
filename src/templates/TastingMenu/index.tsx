import { useState } from 'react';
import { Check, ExternalLink, Share2, UtensilsCrossed } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const DIETARY_OPTIONS = ['Classic Vegetarian', 'Sattvic / Jain', 'Traditional Banana Leaf', 'Vegan'];

export default function TastingMenuTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [selectedDiet, setSelectedDiet] = useState(DIETARY_OPTIONS[0]);
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const heroArt = template.artworkUrl || '/src/assets/images/tpl_tasting_menu_table_1798386310896.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#221F1A] font-sans">
      {/* Split Linen Table Hero */}
      <header className="mx-auto max-w-[1160px] px-6 py-12 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs tracking-[0.22em] uppercase text-[#6D5B42]">
              <UtensilsCrossed className="h-3.5 w-3.5" />
              <span>{template.tamilName} · Chef’s Table Invitation</span>
            </div>
            <h1 className="font-editorial text-[clamp(2.8rem,4.8vw,4.5rem)] font-medium leading-[1.06] text-balance">
              {content.groomName} <span className="italic text-[#6D5B42]">&amp;</span> {content.brideName}
            </h1>
            <p className="max-w-md text-[15px] leading-relaxed text-[#221F1A]/75">
              {content.invitationMessage}
            </p>
            <div className="border-t border-[#221F1A]/15 pt-5 text-sm space-y-1">
              <p className="font-medium">{formatReadableDate(content.weddingDate)}</p>
              <p className="text-[#221F1A]/65">
                {content.weddingTime} · {content.venueName}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden border border-[#221F1A]/12 bg-white p-3">
              <SafeImage
                src={heroArt}
                alt="Fine-dining wedding table setting"
                className="h-full w-full object-cover"
                fallbackTitle={content.monogram}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[880px] px-6 pb-20 space-y-20">
        {/* Centered Tasting Menu Sheet */}
        <section className="border-y border-[#221F1A]/15 py-16 text-center space-y-14">
          <div>
            <p className="text-xs tracking-[0.28em] uppercase text-[#6D5B42]">Amuse-Bouche</p>
            <h2 className="font-editorial mt-2 text-4xl font-medium">A Celebration of Two Families</h2>
            <div className="mt-8 grid gap-8 sm:grid-cols-2 max-w-xl mx-auto">
              <div>
                <p className="font-editorial text-2xl">{content.brideName}</p>
                <p className="mt-1 text-xs text-[#221F1A]/65">{content.brideParents}</p>
              </div>
              <div>
                <p className="font-editorial text-2xl">{content.groomName}</p>
                <p className="mt-1 text-xs text-[#221F1A]/65">{content.groomParents}</p>
              </div>
            </div>
          </div>

          <div className="h-[1px] w-20 bg-[#221F1A]/20 mx-auto" />

          {/* Courses = Wedding Events */}
          <div className="space-y-12">
            <p className="text-xs tracking-[0.28em] uppercase text-[#6D5B42]">The Tasting Sequence</p>
            {content.events.map((ev, idx) => (
              <article key={ev.id} className="space-y-2 max-w-xl mx-auto">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#6D5B42] tabular-nums">
                  Course 0{idx + 1} · {formatShortDate(ev.date)} · {ev.startTime}
                </p>
                <h3 className="font-editorial text-3xl sm:text-4xl font-medium">{ev.title}</h3>
                {ev.tamilTitle && (
                  <p className="font-tamil-script text-xs text-[#6D5B42]">{ev.tamilTitle}</p>
                )}
                <p className="text-sm leading-relaxed text-[#221F1A]/75 pt-1">{ev.description}</p>
                <p className="text-xs text-[#221F1A]/60 pt-1">
                  Served at {ev.venue} — {ev.address}
                </p>
                {safeExternalHref(ev.mapsUrl) && (
                  <a
                    href={safeExternalHref(ev.mapsUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 pt-2 text-xs font-medium underline underline-offset-4 text-[#6D5B42]"
                  >
                    Location Map
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </article>
            ))}
          </div>

          <div className="h-[1px] w-20 bg-[#221F1A]/20 mx-auto" />

          {/* Pairing Notes = Couple Story */}
          <div className="space-y-8">
            <p className="text-xs tracking-[0.28em] uppercase text-[#6D5B42]">Notes &amp; Provenance</p>
            <div className="grid gap-8 sm:grid-cols-3 text-left">
              {content.milestones.map((ms) => (
                <div key={ms.id} className="border-t border-[#221F1A]/15 pt-4">
                  <p className="font-mono text-xs text-[#6D5B42] tabular-nums">{ms.year}</p>
                  <h4 className="font-editorial mt-1 text-2xl font-medium">{ms.title}</h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#221F1A]/72">{ms.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Minimal Countdown */}
          <div className="pt-6">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#6D5B42]">
              First Course Served In
            </p>
            <p className="font-editorial mt-2 text-3xl sm:text-4xl tabular-nums text-[#221F1A]">
              {countdown.days}d · {String(countdown.hours).padStart(2, '0')}h · {String(countdown.minutes).padStart(2, '0')}m · {String(countdown.seconds).padStart(2, '0')}s
            </p>
          </div>
        </section>

        {/* Gallery Plates */}
        <section className="grid gap-6 sm:grid-cols-2">
          {content.photos.map((photo) => (
            <figure key={photo.id} className="bg-white border border-[#221F1A]/10 p-3">
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage
                  src={photo.url}
                  alt={photo.altText}
                  className="h-full w-full object-cover"
                  fallbackTitle={photo.caption || content.monogram}
                />
              </div>
              {photo.caption && (
                <figcaption className="pt-3 text-center text-xs text-[#221F1A]/65 italic">
                  {photo.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </section>

        {publicWishes.length > 0 && (
          <section className="border-t border-[#221F1A]/15 pt-12 text-center space-y-6">
            <p className="text-xs tracking-[0.24em] uppercase text-[#6D5B42]">Guest Book Toasts</p>
            <div className="grid gap-6 sm:grid-cols-2">
              {publicWishes.map((w) => (
                <blockquote key={w.id} className="border-t border-[#221F1A]/12 pt-5">
                  <p className="font-editorial text-xl italic">“{w.message}”</p>
                  <footer className="mt-2 text-xs text-[#6D5B42]">— {w.guestName}</footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {/* Table Reservation RSVP */}
        <section className="bg-white border border-[#221F1A]/15 p-8 sm:p-12">
          <div className="text-center">
            <p className="text-xs tracking-[0.24em] uppercase text-[#6D5B42]">Table Reservation</p>
            <h2 className="font-editorial mt-2 text-4xl font-medium">Hold Your Seat at the Table</h2>
          </div>

          {rsvp.submitted ? (
            <div className="mt-8 text-center py-6 space-y-2">
              <Check className="mx-auto h-7 w-7 text-[#6D5B42]" />
              <p className="font-editorial text-3xl font-medium">Table Reserved</p>
              <p className="text-sm text-[#221F1A]/70">
                Thank you, {rsvp.guestName}. We have noted your preference ({rsvp.dietary || selectedDiet}).
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                if (!rsvp.dietary) rsvp.setDietary(selectedDiet);
                return rsvp.submit(e);
              }}
              className="mt-8 space-y-5"
            >
              {rsvp.error && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2" role="alert">
                  {rsvp.error}
                </p>
              )}

              <div>
                <p className="text-xs font-medium text-[#221F1A]/75 mb-2">Preferred Feast Style</p>
                <div className="flex flex-wrap gap-2">
                  {DIETARY_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSelectedDiet(opt);
                        rsvp.setDietary(opt);
                      }}
                      className={`border px-3.5 py-2 text-xs font-medium transition-colors ${
                        selectedDiet === opt
                          ? 'border-[#221F1A] bg-[#221F1A] text-white'
                          : 'border-[#221F1A]/20 text-[#221F1A]/75 hover:border-[#221F1A]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={rsvp.guestName}
                  onChange={(e) => rsvp.setGuestName(e.target.value)}
                  placeholder="Guest full name *"
                  className="w-full border border-[#221F1A]/20 px-4 py-3 text-sm focus:border-[#221F1A] focus:outline-none"
                />
                <input
                  type="tel"
                  value={rsvp.phone}
                  onChange={(e) => rsvp.setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp"
                  className="w-full border border-[#221F1A]/20 px-4 py-3 text-sm focus:border-[#221F1A] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <select
                  value={rsvp.status}
                  onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                  className="w-full border border-[#221F1A]/20 px-4 py-3 text-sm focus:outline-none"
                >
                  <option value="attending">Joining for the Feast</option>
                  <option value="declined">Regretfully Unable to Attend</option>
                </select>
                {rsvp.status === 'attending' && (
                  <select
                    value={rsvp.guestCount}
                    onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                    className="w-full border border-[#221F1A]/20 px-4 py-3 text-sm tabular-nums focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        Table for {n}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <textarea
                rows={3}
                value={rsvp.message}
                onChange={(e) => rsvp.setMessage(e.target.value)}
                placeholder="Toast or warm wishes for the couple..."
                className="w-full border border-[#221F1A]/20 px-4 py-3 text-sm focus:outline-none"
              />

              <button
                type="submit"
                disabled={rsvp.submitting}
                className="w-full bg-[#221F1A] py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white hover:bg-[#6D5B42] transition-colors disabled:opacity-60"
              >
                {rsvp.submitting ? 'Reserving...' : 'Confirm Table Reservation'}
              </button>
            </form>
          )}
        </section>
      </main>

      <footer className="border-t border-[#221F1A]/12 py-8 px-6 text-center">
        <a
          href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D5B42] hover:underline underline-offset-4"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Menu Invitation on WhatsApp
        </a>
      </footer>
    </div>
  );
}
