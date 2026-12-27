import { useState } from 'react';
import { Calendar, Check, Clock, ExternalLink, MapPin, Share2, TrainFront, Users } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

type StationId = 'platform' | 'journey' | 'coaches' | 'gallery' | 'ticket';

export default function RailwayExpressTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [station, setStation] = useState<StationId>('platform');
  const [activeCoachIdx, setActiveCoachIdx] = useState(0);
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const heroArt = template.artworkUrl || '/src/assets/images/tpl_railway_heritage_express_1798386307980.jpg';
  const mapHref = safeExternalHref(content.venueMapsUrl);

  const stations: Array<{ id: StationId; code: string; label: string }> = [
    { id: 'platform', code: 'STN 01', label: 'Departure' },
    { id: 'journey', code: 'STN 02', label: 'Route Map' },
    { id: 'coaches', code: 'STN 03', label: 'Events' },
    { id: 'gallery', code: 'STN 04', label: 'Windows' },
    { id: 'ticket', code: 'STN 05', label: 'Reserve Seat' },
  ];

  const activeEvent = content.events[activeCoachIdx] || content.events[0];

  return (
    <div className="min-h-screen bg-[#ECE5D5] text-[#231B16] font-sans">
      {/* Top Heritage Railway Header Strip */}
      <header className="sticky top-0 z-30 border-b border-[#5B1F24]/20 bg-[#231B16] text-[#F5EFE2]">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-3.5 lg:px-10">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <TrainFront className="h-4 w-4 text-[#D4A857]" />
            <span className="font-editorial text-lg font-medium tracking-wide">
              {content.monogram} Express
            </span>
          </div>
          <nav className="hidden items-center gap-6 md:flex">
            {stations.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStation(st.id)}
                className={`whitespace-nowrap shrink-0 text-xs font-medium tracking-wider transition-colors ${
                  station === st.id
                    ? 'text-[#D4A857] underline decoration-[#D4A857] decoration-2 underline-offset-8'
                    : 'text-[#F5EFE2]/75 hover:text-[#F5EFE2]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setStation('ticket')}
            className="whitespace-nowrap shrink-0 bg-[#D4A857] px-4 py-2 text-xs font-semibold text-[#231B16] transition-colors hover:bg-[#e5be73]"
          >
            Reserve Seat
          </button>
        </div>

        {/* Horizontal Interactive Rail Line Progress Bar */}
        <div className="border-t border-[#F5EFE2]/10 bg-[#2D231C]">
          <div className="mx-auto flex max-w-[1280px] items-center justify-between overflow-x-auto px-5 py-2.5 lg:px-10">
            {stations.map((st, idx) => {
              const active = station === st.id;
              return (
                <div key={st.id} className="flex flex-1 items-center min-w-[76px]">
                  <button
                    type="button"
                    onClick={() => setStation(st.id)}
                    className="group flex items-center gap-2 whitespace-nowrap text-left"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold tabular-nums transition-colors ${
                        active
                          ? 'border-[#D4A857] bg-[#D4A857] text-[#231B16]'
                          : 'border-[#F5EFE2]/35 text-[#F5EFE2]/70 group-hover:border-[#D4A857]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        active ? 'text-[#D4A857]' : 'text-[#F5EFE2]/65 group-hover:text-[#F5EFE2]'
                      }`}
                    >
                      {st.label}
                    </span>
                  </button>
                  {idx < stations.length - 1 && (
                    <div className="mx-3 h-[1px] flex-1 bg-[#F5EFE2]/20" aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Area by Station */}
      <main className="mx-auto max-w-[1280px] px-5 py-10 lg:px-10 lg:py-14">
        {station === 'platform' && (
          <div className="space-y-12">
            {/* Hero Viaduct Photograph + Split-Flap Departure Board */}
            <section className="grid gap-8 lg:grid-cols-12 items-stretch">
              <div className="relative overflow-hidden border border-[#231B16]/15 lg:col-span-7 min-h-[340px]">
                <SafeImage
                  src={heroArt}
                  alt={`${content.groomName} and ${content.brideName} heritage train wedding`}
                  className="h-full w-full object-cover"
                  fallbackTitle={`${content.groomName} & ${content.brideName}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E1612]/88 via-[#1E1612]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7 sm:p-10 text-[#F5EFE2]">
                  <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#D4A857]">
                    {template.tamilName} · First-Class Wedding Express
                  </p>
                  <h1 className="font-editorial mt-3 text-[clamp(2.4rem,4.5vw,4rem)] font-medium leading-[1.06] text-balance">
                    {content.groomName} &amp; {content.brideName}
                  </h1>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#F5EFE2]/85">
                    {content.invitationMessage}
                  </p>
                </div>
              </div>

              {/* Split-Flap Departure Board */}
              <div className="flex flex-col justify-between bg-[#1C1613] p-7 sm:p-9 text-[#F5EFE2] lg:col-span-5 border border-[#D4A857]/35">
                <div>
                  <div className="flex items-center justify-between border-b border-[#D4A857]/25 pb-4">
                    <span className="text-xs font-medium tracking-[0.2em] uppercase text-[#D4A857]">
                      Departure Board
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#F5EFE2]/70">
                      TRAIN NO. {content.weddingDate.replaceAll('-', '').slice(-4) || '1402'}
                    </span>
                  </div>

                  <div className="mt-6 space-y-4">
                    <div className="border-b border-[#F5EFE2]/12 pb-3.5">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-[#F5EFE2]/55">
                        Auspicious Date
                      </p>
                      <p className="mt-1 font-editorial text-2xl text-[#F5EFE2]">
                        {formatReadableDate(content.weddingDate)}
                      </p>
                    </div>
                    <div className="border-b border-[#F5EFE2]/12 pb-3.5">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-[#F5EFE2]/55">
                        Muhurtham Departure
                      </p>
                      <p className="mt-1 font-mono text-lg tabular-nums text-[#D4A857]">
                        {content.weddingTime}
                      </p>
                    </div>
                    <div className="border-b border-[#F5EFE2]/12 pb-3.5">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-[#F5EFE2]/55">
                        Central Station
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#F5EFE2]">{content.venueName}</p>
                      <p className="mt-0.5 text-xs text-[#F5EFE2]/65">{content.venueAddress}</p>
                    </div>
                  </div>
                </div>

                {/* Live Flip-Board Countdown */}
                <div className="mt-8">
                  <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-[#D4A857]">
                    {countdown.isPast ? 'Train Has Departed' : 'Boarding Closes In'}
                  </p>
                  <div className="grid grid-cols-4 gap-2.5">
                    {[
                      { label: 'Days', value: countdown.days },
                      { label: 'Hours', value: countdown.hours },
                      { label: 'Min', value: countdown.minutes },
                      { label: 'Sec', value: countdown.seconds },
                    ].map((cell) => (
                      <div key={cell.label} className="bg-[#2B221D] border border-[#D4A857]/25 px-2 py-3 text-center">
                        <p className="font-mono text-2xl font-semibold tabular-nums text-[#F5EFE2]">
                          {String(cell.value).padStart(2, '0')}
                        </p>
                        <p className="mt-0.5 text-[10px] uppercase tracking-wider text-[#F5EFE2]/55">
                          {cell.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setStation('coaches')}
                      className="border border-[#D4A857]/60 px-4 py-3 text-xs font-medium text-[#D4A857] transition-colors hover:bg-[#D4A857]/10"
                    >
                      View Schedule
                    </button>
                    <button
                      type="button"
                      onClick={() => setStation('ticket')}
                      className="bg-[#D4A857] px-4 py-3 text-xs font-semibold text-[#231B16] transition-colors hover:bg-[#e5be73]"
                    >
                      Confirm Seat
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Two Luggage-Tag Family Rosters */}
            <section className="grid gap-6 md:grid-cols-2">
              <div className="border border-[#231B16]/15 bg-[#FBF7EE] p-8">
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#5B1F24]">
                  First-Class Family · Bride
                </p>
                <h2 className="font-editorial mt-2 text-3xl font-medium">{content.brideName}</h2>
                <p className="mt-2 text-sm text-[#231B16]/75">Daughter of {content.brideParents}</p>
              </div>
              <div className="border border-[#231B16]/15 bg-[#FBF7EE] p-8">
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#5B1F24]">
                  First-Class Family · Groom
                </p>
                <h2 className="font-editorial mt-2 text-3xl font-medium">{content.groomName}</h2>
                <p className="mt-2 text-sm text-[#231B16]/75">Son of {content.groomParents}</p>
              </div>
            </section>
          </div>
        )}

        {station === 'journey' && (
          <section className="bg-[#FBF7EE] border border-[#231B16]/15 p-8 sm:p-12">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#5B1F24]">
              Our Journey So Far
            </p>
            <h2 className="font-editorial mt-2 text-4xl font-medium">Stations Along Our Route</h2>
            <p className="mt-2 max-w-2xl text-sm text-[#231B16]/70">
              Every cherished stop that brought {content.groomName} and {content.brideName} to this wedding platform.
            </p>

            <div className="mt-10 relative space-y-8 border-t border-[#231B16]/12 pt-8">
              {content.milestones.map((ms, idx) => (
                <div
                  key={ms.id}
                  className="grid gap-4 border-b border-[#231B16]/10 pb-8 md:grid-cols-12 items-start last:border-b-0"
                >
                  <div className="md:col-span-3">
                    <span className="font-mono text-xs font-semibold tracking-wider text-[#5B1F24] tabular-nums">
                      Stop 0{idx + 1} · {ms.year}
                    </span>
                  </div>
                  <div className="md:col-span-9">
                    <h3 className="font-editorial text-2xl font-medium text-[#231B16]">{ms.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#231B16]/75 max-w-2xl">
                      {ms.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setStation('coaches')}
                className="bg-[#231B16] px-6 py-3 text-xs font-medium text-[#F5EFE2] hover:bg-[#5B1F24] transition-colors"
              >
                Next Station: Events
              </button>
            </div>
          </section>
        )}

        {station === 'coaches' && (
          <section className="space-y-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#5B1F24]">
                  Coupled Carriages
                </p>
                <h2 className="font-editorial mt-1 text-4xl font-medium">Wedding Event Schedule</h2>
              </div>
              <p className="text-xs text-[#231B16]/65">Select a carriage below to inspect timings &amp; venue.</p>
            </div>

            {/* Interactive Carriage Selector */}
            <div className="grid gap-4 sm:grid-cols-3">
              {content.events.map((ev, idx) => {
                const selected = idx === activeCoachIdx;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setActiveCoachIdx(idx)}
                    className={`border p-6 text-left transition-colors ${
                      selected
                        ? 'border-[#5B1F24] bg-[#5B1F24] text-[#FBF7EE]'
                        : 'border-[#231B16]/15 bg-[#FBF7EE] text-[#231B16] hover:border-[#5B1F24]'
                    }`}
                  >
                    <p
                      className={`font-mono text-[11px] uppercase tracking-[0.18em] ${
                        selected ? 'text-[#D4A857]' : 'text-[#5B1F24]'
                      }`}
                    >
                      Coach A{idx + 1} · {formatShortDate(ev.date)}
                    </p>
                    <h3 className="font-editorial mt-2 text-2xl font-medium">{ev.title}</h3>
                    <p className={`mt-1 text-xs ${selected ? 'text-[#FBF7EE]/75' : 'text-[#231B16]/65'}`}>
                      {ev.startTime}
                      {ev.endTime ? ` – ${ev.endTime}` : ''}
                    </p>
                  </button>
                );
              })}
            </div>

            {activeEvent && (
              <div className="border border-[#231B16]/20 bg-[#FBF7EE] p-8 sm:p-10">
                <div className="grid gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-8">
                    <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#5B1F24]">
                      {activeEvent.tamilTitle || 'Featured Ceremony'}
                    </p>
                    <h3 className="font-editorial mt-2 text-3xl sm:text-4xl font-medium">
                      {activeEvent.title}
                    </h3>
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#231B16]/80">
                      {activeEvent.description}
                    </p>
                    <div className="mt-6 grid gap-4 sm:grid-cols-2 border-t border-[#231B16]/10 pt-6">
                      <div className="flex items-start gap-3">
                        <Calendar className="mt-0.5 h-4 w-4 text-[#5B1F24] shrink-0" />
                        <div>
                          <p className="text-xs text-[#231B16]/55">Date</p>
                          <p className="text-sm font-medium">{formatReadableDate(activeEvent.date)}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Clock className="mt-0.5 h-4 w-4 text-[#5B1F24] shrink-0" />
                        <div>
                          <p className="text-xs text-[#231B16]/55">Time</p>
                          <p className="text-sm font-medium tabular-nums">
                            {activeEvent.startTime}
                            {activeEvent.endTime ? ` – ${activeEvent.endTime}` : ''}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between border border-[#231B16]/12 bg-[#ECE5D5] p-6 lg:col-span-4">
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#5B1F24]">
                        <MapPin className="h-3.5 w-3.5" />
                        Station Platform
                      </p>
                      <p className="mt-2 font-editorial text-2xl font-medium">{activeEvent.venue}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#231B16]/75">{activeEvent.address}</p>
                      {activeEvent.dressCode && (
                        <p className="mt-4 text-xs text-[#231B16]/75">
                          <span className="font-semibold">Dress Code:</span> {activeEvent.dressCode}
                        </p>
                      )}
                    </div>

                    {safeExternalHref(activeEvent.mapsUrl) && (
                      <a
                        href={safeExternalHref(activeEvent.mapsUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-6 inline-flex items-center justify-center gap-2 bg-[#231B16] px-4 py-3 text-xs font-medium text-[#F5EFE2] hover:bg-[#5B1F24] transition-colors"
                      >
                        Open Google Maps
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {station === 'gallery' && (
          <section className="space-y-8">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#5B1F24]">
                Observation Car Windows
              </p>
              <h2 className="font-editorial mt-1 text-4xl font-medium">Frames &amp; Family Wishes</h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {content.photos.map((photo) => (
                <figure key={photo.id} className="border-8 border-[#231B16] bg-[#FBF7EE]">
                  <div className="aspect-[4/3] overflow-hidden">
                    <SafeImage
                      src={photo.url}
                      alt={photo.altText}
                      className="h-full w-full object-cover"
                      fallbackTitle={photo.caption || content.monogram}
                    />
                  </div>
                  {photo.caption && (
                    <figcaption className="px-5 py-3 text-xs text-[#231B16]/75 bg-[#FBF7EE]">
                      {photo.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>

            {publicWishes.length > 0 && (
              <div className="border-t border-[#231B16]/15 pt-8">
                <h3 className="font-editorial text-3xl font-medium">Messages From Fellow Passengers</h3>
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {publicWishes.map((w) => (
                    <blockquote key={w.id} className="border border-[#231B16]/12 bg-[#FBF7EE] p-5">
                      <p className="font-editorial text-lg italic leading-relaxed">“{w.message}”</p>
                      <footer className="mt-3 text-xs font-medium text-[#5B1F24]">— {w.guestName}</footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {station === 'ticket' && (
          <section className="mx-auto max-w-3xl">
            <div className="overflow-hidden border-2 border-[#231B16] bg-[#FBF7EE]">
              {/* Perforated Ticket Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-dashed border-[#231B16]/30 bg-[#5B1F24] px-7 py-5 text-[#FBF7EE]">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4A857]">
                    Seat Reservation Coupon
                  </p>
                  <h2 className="font-editorial mt-1 text-3xl font-medium">Confirm Your Boarding</h2>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#FBF7EE]/80">
                  {formatShortDate(content.weddingDate)}
                </span>
              </div>

              {rsvp.submitted ? (
                <div className="p-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#1E5B32] text-white">
                    <Check className="h-6 w-6" />
                  </div>
                  <h3 className="font-editorial mt-4 text-3xl font-medium">Seat Confirmed</h3>
                  <p className="mt-2 text-sm text-[#231B16]/75">
                    Thank you, {rsvp.guestName}. We look forward to welcoming you aboard.
                  </p>
                  <button
                    type="button"
                    onClick={() => rsvp.setSubmitted(false)}
                    className="mt-6 border border-[#231B16]/25 px-5 py-2.5 text-xs font-medium hover:border-[#231B16]"
                  >
                    Update Response
                  </button>
                </div>
              ) : (
                <form onSubmit={rsvp.submit} className="space-y-5 p-7 sm:p-9">
                  {rsvp.error && (
                    <p className="border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-800" role="alert">
                      {rsvp.error}
                    </p>
                  )}

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#231B16]/80">Passenger Name *</label>
                      <input
                        type="text"
                        required
                        value={rsvp.guestName}
                        onChange={(e) => rsvp.setGuestName(e.target.value)}
                        placeholder="Full name"
                        className="mt-1.5 w-full border border-[#231B16]/25 bg-white px-3.5 py-2.5 text-sm focus:border-[#5B1F24] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#231B16]/80">Mobile / WhatsApp</label>
                      <input
                        type="tel"
                        value={rsvp.phone}
                        onChange={(e) => rsvp.setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="mt-1.5 w-full border border-[#231B16]/25 bg-white px-3.5 py-2.5 text-sm focus:border-[#5B1F24] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#231B16]/80">Attendance</label>
                      <div className="mt-1.5 grid grid-cols-2 gap-2">
                        {(['attending', 'declined'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => rsvp.setStatus(st)}
                            className={`border px-3 py-2.5 text-xs font-medium transition-colors ${
                              rsvp.status === st
                                ? 'border-[#5B1F24] bg-[#5B1F24] text-[#FBF7EE]'
                                : 'border-[#231B16]/20 bg-white text-[#231B16]/80'
                            }`}
                          >
                            {st === 'attending' ? 'Boarding Yes' : 'Cannot Join'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {rsvp.status === 'attending' && (
                      <div>
                        <label className="block text-xs font-medium text-[#231B16]/80">Seats Required</label>
                        <div className="mt-1.5 flex items-center gap-2">
                          <Users className="h-4 w-4 text-[#5B1F24]" />
                          <select
                            value={rsvp.guestCount}
                            onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                            className="w-full border border-[#231B16]/25 bg-white px-3 py-2.5 text-sm tabular-nums focus:outline-none"
                          >
                            {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                              <option key={n} value={n}>
                                {n} {n === 1 ? 'Guest' : 'Guests'}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                  </div>

                  {rsvp.status === 'attending' && content.events.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-[#231B16]/80">Joining Which Stops?</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {content.events.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => rsvp.toggleEvent(ev.id)}
                            className={`border px-3.5 py-2 text-xs font-medium transition-colors ${
                              rsvp.selectedEvents[ev.id]
                                ? 'border-[#231B16] bg-[#231B16] text-[#F5EFE2]'
                                : 'border-[#231B16]/20 bg-white text-[#231B16]/70'
                            }`}
                          >
                            {ev.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-[#231B16]/80">Blessing or Note</label>
                    <textarea
                      rows={3}
                      value={rsvp.message}
                      onChange={(e) => rsvp.setMessage(e.target.value)}
                      placeholder="Write a warm note for the couple..."
                      className="mt-1.5 w-full border border-[#231B16]/25 bg-white px-3.5 py-2.5 text-sm focus:border-[#5B1F24] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={rsvp.submitting}
                    className="w-full bg-[#5B1F24] py-3.5 text-xs font-semibold uppercase tracking-wider text-[#FBF7EE] hover:bg-[#3f1418] transition-colors disabled:opacity-60"
                  >
                    {rsvp.submitting ? 'Issuing Ticket...' : 'Confirm Reservation'}
                  </button>
                </form>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Quiet Railway Footer */}
      <footer className="mt-10 border-t border-[#231B16]/12 bg-[#E3DAC6] py-8">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 text-xs text-[#231B16]/70 lg:px-10">
          <span>
            {content.groomName} &amp; {content.brideName} · {content.hashtag || formatShortDate(content.weddingDate)}
          </span>
          <div className="flex items-center gap-4">
            {mapHref && (
              <a href={mapHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                Directions
              </a>
            )}
            <a
              href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#231B16]"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share on WhatsApp
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
