import { useState } from 'react';
import { Check, ExternalLink, Music2, Share2, Sparkles } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const RAGAS = ['Kalyani · Joy', 'Mohanam · Morning', 'Bilahari · Celebration'];

export default function CarnaticSabhaTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [selectedRaga, setSelectedRaga] = useState(0);
  const [passCategory, setPassCategory] = useState<'donor' | 'balcony'>('donor');
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="min-h-screen bg-[#FAF3E6] text-[#281316] font-sans">
      {/* Proscenium Concert Stage Header */}
      <header className="bg-[#4B121B] text-[#F9EEDB] border-b-4 border-[#C89D46]">
        <div className="mx-auto max-w-[1160px] px-6 py-12 sm:py-16 text-center">
          <div className="inline-flex items-center gap-2 text-xs tracking-[0.26em] uppercase text-[#E2BD6B]">
            <Music2 className="h-3.5 w-3.5" />
            <span>{template.tamilName} · Seasonal Wedding Sabha</span>
          </div>

          <h1 className="font-editorial mt-5 text-[clamp(2.6rem,5vw,4.6rem)] font-medium leading-[1.04] text-balance">
            {content.groomName} <span className="italic text-[#E2BD6B]">&amp;</span> {content.brideName}
          </h1>

          <p className="mt-4 max-w-2xl mx-auto text-sm leading-relaxed text-[#F9EEDB]/80">
            {content.blessingLine} — {formatReadableDate(content.weddingDate)} at {content.venueName}.
          </p>

          {/* Stylized Ornamental Veena/Arch Line */}
          <div className="mt-8 flex items-center justify-center gap-4">
            <span className="h-[1px] w-20 bg-[#C89D46]/60" />
            <span className="font-tamil-script text-sm text-[#E2BD6B]">சுப மங்கள கச்சேரி</span>
            <span className="h-[1px] w-20 bg-[#C89D46]/60" />
          </div>

          {/* Interactive Raga Mood Selector */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {RAGAS.map((raga, idx) => (
              <button
                key={raga}
                type="button"
                onClick={() => setSelectedRaga(idx)}
                className={`whitespace-nowrap px-4 py-2 text-xs font-medium transition-colors border ${
                  selectedRaga === idx
                    ? 'border-[#E2BD6B] bg-[#E2BD6B] text-[#281316]'
                    : 'border-[#F9EEDB]/25 text-[#F9EEDB]/80 hover:border-[#E2BD6B]'
                }`}
              >
                {raga}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-6 py-14 space-y-20">
        {/* Program Overture & Countdown Strip */}
        <section className="grid gap-10 border-b border-[#281316]/15 pb-14 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#7A202E]">
              Sabha Invitation Note
            </p>
            <h2 className="font-editorial mt-2 text-4xl font-medium">{content.greetingHeading}</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#281316]/80">
              {content.invitationMessage}
            </p>
            <p className="mt-4 text-xs font-medium text-[#7A202E]">
              Selected Atmosphere: {RAGAS[selectedRaga]}
            </p>
          </div>
          <div className="lg:col-span-5 border border-[#4B121B]/20 bg-white p-7 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-[#7A202E]">Curtain Rises In</p>
            <div className="mt-5 grid grid-cols-4 gap-3">
              {[
                { label: 'Days', value: countdown.days },
                { label: 'Hrs', value: countdown.hours },
                { label: 'Min', value: countdown.minutes },
                { label: 'Sec', value: countdown.seconds },
              ].map((cell) => (
                <div key={cell.label} className="border-t border-[#C89D46] pt-3">
                  <p className="font-editorial text-3xl font-semibold tabular-nums text-[#4B121B]">
                    {String(cell.value).padStart(2, '0')}
                  </p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-wider text-[#281316]/60">
                    {cell.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Classical Repertoire Program Schedule Table */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#7A202E]">
                Concert Repertoire
              </p>
              <h2 className="font-editorial mt-1 text-4xl font-medium">Order of Ceremonies</h2>
            </div>
            <p className="text-xs text-[#281316]/65">Printed Programme · {formatShortDate(content.weddingDate)}</p>
          </div>

          <div className="mt-8 overflow-x-auto border-y-2 border-[#4B121B]">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#4B121B]/25 text-xs uppercase tracking-[0.16em] text-[#7A202E]">
                  <th className="py-4 pr-4 font-semibold">Item</th>
                  <th className="py-4 px-4 font-semibold">Date &amp; Time</th>
                  <th className="py-4 px-4 font-semibold">Sabha Hall</th>
                  <th className="py-4 pl-4 font-semibold text-right">Map</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4B121B]/12">
                {content.events.map((ev, idx) => (
                  <tr key={ev.id} className="align-top">
                    <td className="py-6 pr-4">
                      <p className="font-editorial text-2xl font-medium text-[#281316]">
                        0{idx + 1}. {ev.title}
                      </p>
                      {ev.tamilTitle && (
                        <p className="font-tamil-script text-xs mt-1 text-[#7A202E]">{ev.tamilTitle}</p>
                      )}
                      <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#281316]/72">
                        {ev.description}
                      </p>
                    </td>
                    <td className="py-6 px-4 text-sm tabular-nums whitespace-nowrap">
                      <p className="font-medium">{formatShortDate(ev.date)}</p>
                      <p className="text-xs text-[#281316]/65 mt-0.5">{ev.startTime}</p>
                    </td>
                    <td className="py-6 px-4 text-sm">
                      <p className="font-medium">{ev.venue}</p>
                      <p className="text-xs text-[#281316]/65 mt-0.5">{ev.address}</p>
                      {ev.dressCode && (
                        <p className="text-xs text-[#7A202E] mt-1">Dress: {ev.dressCode}</p>
                      )}
                    </td>
                    <td className="py-6 pl-4 text-right whitespace-nowrap">
                      {safeExternalHref(ev.mapsUrl) && (
                        <a
                          href={safeExternalHref(ev.mapsUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#4B121B] underline underline-offset-4"
                        >
                          Locate
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Accompanists / Families Two-Column Roster */}
        <section className="grid gap-10 md:grid-cols-2 border-b border-[#281316]/15 pb-16">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#7A202E]">
              House of the Bride
            </p>
            <h3 className="font-editorial mt-2 text-3xl font-medium">{content.brideName}</h3>
            <p className="mt-2 text-sm text-[#281316]/75">Blessed by {content.brideParents}</p>
          </div>
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#7A202E]">
              House of the Groom
            </p>
            <h3 className="font-editorial mt-2 text-3xl font-medium">{content.groomName}</h3>
            <p className="mt-2 text-sm text-[#281316]/75">Blessed by {content.groomParents}</p>
          </div>
        </section>

        {/* Intermission Portrait Gallery + Liner Notes */}
        <section className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 grid gap-5 sm:grid-cols-2">
            {content.photos.map((photo) => (
              <figure key={photo.id} className="bg-white border border-[#281316]/12 p-3">
                <div className="aspect-[3/4] overflow-hidden">
                  <SafeImage
                    src={photo.url}
                    alt={photo.altText}
                    className="h-full w-full object-cover"
                    fallbackTitle={photo.caption || content.monogram}
                  />
                </div>
                {photo.caption && (
                  <figcaption className="pt-2.5 text-center text-xs text-[#281316]/65">
                    {photo.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#7A202E]">
              Liner Notes · Timeline
            </p>
            {content.milestones.map((ms) => (
              <div key={ms.id} className="border-t border-[#C89D46]/60 pt-4">
                <p className="text-xs font-semibold tabular-nums text-[#7A202E]">{ms.year}</p>
                <h4 className="font-editorial mt-1 text-2xl font-medium">{ms.title}</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#281316]/75">{ms.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Wishes */}
        {publicWishes.length > 0 && (
          <section className="border-t border-[#281316]/15 pt-14">
            <h2 className="font-editorial text-3xl font-medium text-center">Appreciation &amp; Blessings</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {publicWishes.map((w) => (
                <blockquote key={w.id} className="bg-white border border-[#4B121B]/12 p-6 text-center">
                  <p className="font-editorial text-lg italic leading-relaxed">“{w.message}”</p>
                  <footer className="mt-3 text-xs font-medium text-[#7A202E]">— {w.guestName}</footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {/* Reserved Sabha Pass RSVP */}
        <section id="rsvp" className="mx-auto max-w-2xl">
          <div className="border-2 border-[#4B121B] bg-white p-8 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#4B121B]/20 pb-4">
              <div>
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#7A202E]">
                  Front-Row Seating Pass
                </p>
                <h2 className="font-editorial mt-1 text-3xl font-medium">Reserve Your Sabha Seat</h2>
              </div>
              <Sparkles className="h-5 w-5 text-[#C89D46]" />
            </div>

            {rsvp.submitted ? (
              <div className="py-10 text-center">
                <Check className="mx-auto h-8 w-8 text-[#4B121B]" />
                <p className="font-editorial mt-3 text-3xl font-medium">Pass Reserved</p>
                <p className="mt-2 text-sm text-[#281316]/75">
                  We have reserved your {passCategory === 'donor' ? 'Front-Row Donor' : 'Balcony Family'} seat, {rsvp.guestName}.
                </p>
              </div>
            ) : (
              <form onSubmit={rsvp.submit} className="mt-6 space-y-5">
                {rsvp.error && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2" role="alert">
                    {rsvp.error}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPassCategory('donor')}
                    className={`border py-2.5 text-xs font-medium transition-colors ${
                      passCategory === 'donor'
                        ? 'border-[#4B121B] bg-[#4B121B] text-[#F9EEDB]'
                        : 'border-[#4B121B]/20 text-[#281316]/75'
                    }`}
                  >
                    Front-Row Hall
                  </button>
                  <button
                    type="button"
                    onClick={() => setPassCategory('balcony')}
                    className={`border py-2.5 text-xs font-medium transition-colors ${
                      passCategory === 'balcony'
                        ? 'border-[#4B121B] bg-[#4B121B] text-[#F9EEDB]'
                        : 'border-[#4B121B]/20 text-[#281316]/75'
                    }`}
                  >
                    Balcony Circle
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={rsvp.guestName}
                    onChange={(e) => rsvp.setGuestName(e.target.value)}
                    placeholder="Guest name *"
                    className="w-full border border-[#4B121B]/25 px-4 py-3 text-sm focus:border-[#4B121B] focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={rsvp.phone}
                    onChange={(e) => rsvp.setPhone(e.target.value)}
                    placeholder="Phone / WhatsApp"
                    className="w-full border border-[#4B121B]/25 px-4 py-3 text-sm focus:border-[#4B121B] focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <select
                    value={rsvp.status}
                    onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                    className="w-full border border-[#4B121B]/25 px-4 py-3 text-sm focus:outline-none"
                  >
                    <option value="attending">Attending</option>
                    <option value="declined">Sending Blessings From Afar</option>
                  </select>
                  {rsvp.status === 'attending' && (
                    <select
                      value={rsvp.guestCount}
                      onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                      className="w-full border border-[#4B121B]/25 px-4 py-3 text-sm tabular-nums focus:outline-none"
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
                  rows={3}
                  value={rsvp.message}
                  onChange={(e) => rsvp.setMessage(e.target.value)}
                  placeholder="Best wishes for the couple..."
                  className="w-full border border-[#4B121B]/25 px-4 py-3 text-sm focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={rsvp.submitting}
                  className="w-full bg-[#4B121B] py-3.5 text-xs font-semibold uppercase tracking-wider text-[#F9EEDB] hover:bg-[#330b12] transition-colors disabled:opacity-60"
                >
                  {rsvp.submitting ? 'Confirming...' : 'Issue Seating Pass'}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#4B121B]/15 bg-[#F2E6D2] py-8">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-6 text-xs text-[#281316]/70">
          <span>
            {content.groomName} &amp; {content.brideName} · {content.venueName}
          </span>
          <a
            href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#4B121B]"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share Program on WhatsApp
          </a>
        </div>
      </footer>
    </div>
  );
}
