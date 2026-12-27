import { useMemo, useState } from 'react';
import { Calendar, Check, ChevronDown, ExternalLink, MapPin, Share2, Ticket } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function FestivalPassTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const uniqueDates = useMemo(
    () => Array.from(new Set(content.events.map((e) => e.date))),
    [content.events]
  );
  const [dayFilter, setDayFilter] = useState<'all' | string>('all');
  const [openTip, setOpenTip] = useState<number | null>(0);
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const heroArt = template.artworkUrl || '/src/assets/images/tpl_festival_courtyard_lights_1798386311615.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const filteredEvents =
    dayFilter === 'all' ? content.events : content.events.filter((e) => e.date === dayFilter);

  const tips = [
    {
      q: 'What should I wear?',
      a: content.events[1]?.dressCode || content.events[0]?.dressCode || 'Traditional silk sarees, kurtas, veshtis, or festive evening attire.',
    },
    {
      q: 'Where is the main venue?',
      a: `${content.venueName} — ${content.venueAddress}`,
    },
    {
      q: 'When should I RSVP?',
      a: content.rsvpDeadline
        ? `Kindly confirm by ${formatReadableDate(content.rsvpDeadline)} so we can reserve your hospitality pass.`
        : 'Please RSVP at your earliest convenience using the wristband form below.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF5EB] text-[#172B2A] font-sans">
      {/* Full-Bleed Twilight Festival Courtyard Hero */}
      <header className="relative min-h-[540px] flex flex-col justify-end overflow-hidden bg-[#122624]">
        <SafeImage
          src={heroArt}
          alt="Festive heritage courtyard illuminated with marigold garlands and lanterns"
          className="absolute inset-0 h-full w-full object-cover"
          fallbackTitle={`${content.groomName} & ${content.brideName}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D1E1C]/95 via-[#0D1E1C]/50 to-[#0D1E1C]/20" />

        <div className="relative mx-auto w-full max-w-[1280px] px-6 py-12 lg:px-10 lg:py-16 text-[#FAF5EB]">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#F4B44A]">
            {template.tamilName} · Multi-Day Celebration Pass
          </p>
          <h1 className="font-editorial mt-3 text-[clamp(2.8rem,5.4vw,5rem)] font-medium leading-[1.03] text-balance">
            {content.groomName} &amp; {content.brideName}
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#FAF5EB]/85">
            {formatReadableDate(content.weddingDate)} · {content.venueName}
          </p>

          {/* Compact Festival Countdown Strip */}
          <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-[#FAF5EB]/20 pt-6">
            <div className="flex items-center gap-5 font-mono tabular-nums">
              {[
                { l: 'DAYS', v: countdown.days },
                { l: 'HRS', v: countdown.hours },
                { l: 'MIN', v: countdown.minutes },
                { l: 'SEC', v: countdown.seconds },
              ].map((t) => (
                <div key={t.l}>
                  <span className="text-2xl font-semibold text-[#F4B44A]">
                    {String(t.v).padStart(2, '0')}
                  </span>
                  <span className="ml-1 text-[10px] text-[#FAF5EB]/70">{t.l}</span>
                </div>
              ))}
            </div>
            <a
              href="#wristband"
              className="inline-flex items-center gap-2 bg-[#D96926] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#b8551b] transition-colors"
            >
              <Ticket className="h-4 w-4" />
              Claim Festival Pass
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-6 py-16 space-y-20 lg:px-10">
        {/* Welcome + Families Strip */}
        <section className="grid gap-10 lg:grid-cols-12 items-start border-b border-[#172B2A]/12 pb-14">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C95C1F]">
              {content.blessingLine}
            </p>
            <h2 className="font-editorial mt-2 text-4xl font-medium">{content.greetingHeading}</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#172B2A]/78">
              {content.invitationMessage}
            </p>
          </div>
          <div className="lg:col-span-6 grid gap-5 sm:grid-cols-2">
            <div className="bg-[#123633] p-6 text-[#FAF5EB]">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#F4B44A]">Bride</p>
              <p className="font-editorial mt-2 text-3xl">{content.brideName}</p>
              <p className="mt-1 text-xs text-[#FAF5EB]/75">{content.brideParents}</p>
            </div>
            <div className="bg-[#123633] p-6 text-[#FAF5EB]">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#F4B44A]">Groom</p>
              <p className="font-editorial mt-2 text-3xl">{content.groomName}</p>
              <p className="mt-1 text-xs text-[#FAF5EB]/75">{content.groomParents}</p>
            </div>
          </div>
        </section>

        {/* Interactive Day-by-Day Stage Schedule */}
        <section className="space-y-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C95C1F]">
                Festival Line-Up
              </p>
              <h2 className="font-editorial mt-1 text-4xl font-medium">Filter by Day</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDayFilter('all')}
                className={`px-4 py-2 text-xs font-medium border transition-colors ${
                  dayFilter === 'all'
                    ? 'border-[#123633] bg-[#123633] text-white'
                    : 'border-[#172B2A]/20 bg-white text-[#172B2A]/80'
                }`}
              >
                All Days ({content.events.length})
              </button>
              {uniqueDates.map((dateStr, idx) => (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setDayFilter(dateStr)}
                  className={`px-4 py-2 text-xs font-medium border transition-colors ${
                    dayFilter === dateStr
                      ? 'border-[#123633] bg-[#123633] text-white'
                      : 'border-[#172B2A]/20 bg-white text-[#172B2A]/80'
                  }`}
                >
                  Day {idx + 1} · {formatShortDate(dateStr)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {filteredEvents.map((ev, idx) => (
              <article key={ev.id} className="flex flex-col justify-between bg-white border border-[#172B2A]/12 p-7">
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-[#C95C1F] tabular-nums">
                    <span>STAGE 0{idx + 1}</span>
                    <span>{formatShortDate(ev.date)}</span>
                  </div>
                  <h3 className="font-editorial mt-3 text-3xl font-medium">{ev.title}</h3>
                  {ev.tamilTitle && (
                    <p className="font-tamil-script text-xs mt-1 text-[#123633]">{ev.tamilTitle}</p>
                  )}
                  <p className="mt-3 text-sm leading-relaxed text-[#172B2A]/75">{ev.description}</p>
                </div>

                <div className="mt-6 border-t border-[#172B2A]/10 pt-4 space-y-1.5 text-xs">
                  <p className="flex items-center gap-1.5 font-medium tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-[#C95C1F]" />
                    {ev.startTime}
                    {ev.endTime ? ` – ${ev.endTime}` : ''}
                  </p>
                  <p className="flex items-center gap-1.5 text-[#172B2A]/80">
                    <MapPin className="h-3.5 w-3.5 text-[#C95C1F] shrink-0" />
                    {ev.venue}
                  </p>
                  {safeExternalHref(ev.mapsUrl) && (
                    <a
                      href={safeExternalHref(ev.mapsUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 pt-2 font-medium text-[#123633] underline underline-offset-4"
                    >
                      Open Venue Map
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Gallery + Guest FAQ Split */}
        <section className="grid gap-12 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 grid gap-5 sm:grid-cols-2">
            {content.photos.map((photo) => (
              <figure key={photo.id} className="overflow-hidden bg-white border border-[#172B2A]/10">
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={photo.url}
                    alt={photo.altText}
                    className="h-full w-full object-cover"
                    fallbackTitle={photo.caption || content.monogram}
                  />
                </div>
                {photo.caption && (
                  <figcaption className="px-4 py-3 text-xs text-[#172B2A]/70">{photo.caption}</figcaption>
                )}
              </figure>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C95C1F]">
              Guest Guide
            </p>
            <h2 className="font-editorial text-3xl font-medium">Good to Know</h2>
            <div className="divide-y divide-[#172B2A]/12 border-y border-[#172B2A]/12">
              {tips.map((tip, idx) => (
                <div key={tip.q}>
                  <button
                    type="button"
                    onClick={() => setOpenTip(openTip === idx ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium"
                  >
                    <span>{tip.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#C95C1F] transition-transform ${
                        openTip === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openTip === idx && (
                    <p className="pb-4 text-xs leading-relaxed text-[#172B2A]/75">{tip.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {publicWishes.length > 0 && (
          <section className="border-t border-[#172B2A]/12 pt-14">
            <h2 className="font-editorial text-3xl font-medium">Wishes Wall</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {publicWishes.map((w) => (
                <blockquote key={w.id} className="bg-white border border-[#172B2A]/12 p-6">
                  <p className="font-editorial text-lg italic">“{w.message}”</p>
                  <footer className="mt-3 text-xs font-medium text-[#C95C1F]">— {w.guestName}</footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {/* Wristband Claim RSVP */}
        <section id="wristband" className="bg-[#123633] text-[#FAF5EB] p-8 sm:p-12">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs tracking-[0.22em] uppercase text-[#F4B44A]">All-Access Wristband</p>
              <h2 className="font-editorial text-4xl sm:text-5xl font-medium">Confirm Your Pass</h2>
              <p className="text-sm leading-relaxed text-[#FAF5EB]/78">
                Let us know which celebrations you will join so our family can welcome you warmly.
              </p>
            </div>

            <div className="lg:col-span-7">
              {rsvp.submitted ? (
                <div className="bg-[#0D2825] border border-[#F4B44A]/40 p-8 text-center space-y-2">
                  <Check className="mx-auto h-8 w-8 text-[#F4B44A]" />
                  <p className="font-editorial text-3xl">Pass Claimed!</p>
                  <p className="text-sm text-[#FAF5EB]/80">
                    Thank you, {rsvp.guestName}. See you at the celebration!
                  </p>
                </div>
              ) : (
                <form onSubmit={rsvp.submit} className="space-y-4">
                  {rsvp.error && (
                    <p className="text-xs text-red-100 border border-red-300 bg-red-900/50 px-3 py-2" role="alert">
                      {rsvp.error}
                    </p>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={rsvp.guestName}
                      onChange={(e) => rsvp.setGuestName(e.target.value)}
                      placeholder="Your full name *"
                      className="w-full border border-[#FAF5EB]/25 bg-[#0D2825] px-4 py-3 text-sm text-white placeholder:text-[#FAF5EB]/50 focus:border-[#F4B44A] focus:outline-none"
                    />
                    <input
                      type="tel"
                      value={rsvp.phone}
                      onChange={(e) => rsvp.setPhone(e.target.value)}
                      placeholder="WhatsApp / phone"
                      className="w-full border border-[#FAF5EB]/25 bg-[#0D2825] px-4 py-3 text-sm text-white placeholder:text-[#FAF5EB]/50 focus:border-[#F4B44A] focus:outline-none"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <select
                      value={rsvp.status}
                      onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                      className="w-full border border-[#FAF5EB]/25 bg-[#0D2825] px-4 py-3 text-sm text-white focus:outline-none"
                    >
                      <option value="attending">Count Me In</option>
                      <option value="declined">Cannot Make It</option>
                    </select>
                    {rsvp.status === 'attending' && (
                      <select
                        value={rsvp.guestCount}
                        onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                        className="w-full border border-[#FAF5EB]/25 bg-[#0D2825] px-4 py-3 text-sm text-white tabular-nums focus:outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Pass' : 'Passes'}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={rsvp.message}
                    onChange={(e) => rsvp.setMessage(e.target.value)}
                    placeholder="Drop a wish for the couple..."
                    className="w-full border border-[#FAF5EB]/25 bg-[#0D2825] px-4 py-3 text-sm text-white placeholder:text-[#FAF5EB]/50 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={rsvp.submitting}
                    className="w-full bg-[#D96926] py-3.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#b8551b] transition-colors disabled:opacity-60"
                  >
                    {rsvp.submitting ? 'Confirming...' : 'Claim Festival Wristband'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#172B2A]/12 bg-[#EFE7D8] py-8 px-6 lg:px-10">
        <div className="mx-auto max-w-[1280px] flex flex-wrap items-center justify-between gap-4 text-xs text-[#172B2A]/75">
          <span>{content.groomName} &amp; {content.brideName} · {content.hashtag || formatShortDate(content.weddingDate)}</span>
          <a
            href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#123633]"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share Festival Pass on WhatsApp
          </a>
        </div>
      </footer>
    </div>
  );
}
