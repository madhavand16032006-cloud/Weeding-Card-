import { useState } from 'react';
import { Check, MapPin } from 'lucide-react';
import { formatReadableDate, formatShortDate } from '../../utils/format.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function ManjalPathirigaiTemplate({
  content,
  language,
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const isTa = language === 'ta';
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const ivory = '#FFF8E5';
  const vermilion = '#9E2118';
  const turmeric = '#E6B84C';
  const leaf = '#2E5A36';

  const cornerMark = (pos: string) => (
    <span
      className={`pointer-events-none absolute h-8 w-8 rounded-full opacity-55 blur-[2px] ${pos}`}
      style={{ background: 'radial-gradient(circle, #D99B16 0%, transparent 72%)' }}
      aria-hidden="true"
    />
  );

  return (
    <div
      className="min-h-screen w-full overflow-x-clip px-4 py-8 font-tamil-script sm:px-8 sm:py-12"
      style={{
        backgroundColor: '#D6C49D',
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(110,80,35,0.06) 0px, rgba(110,80,35,0.06) 2px, transparent 2px, transparent 10px)',
      }}
    >
      <div className="mx-auto max-w-6xl">
        {/* Fold Control Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => setLeftOpen((o) => !o)}
            className="cursor-pointer border px-4 py-1.5 font-semibold"
            style={{ borderColor: vermilion, backgroundColor: leftOpen ? vermilion : ivory, color: leftOpen ? ivory : vermilion }}
          >
            {leftOpen ? 'Close Left Wing' : 'Open Left Wing (Events)'}
          </button>
          <button
            type="button"
            onClick={() => setRightOpen((o) => !o)}
            className="cursor-pointer border px-4 py-1.5 font-semibold"
            style={{ borderColor: leaf, backgroundColor: rightOpen ? leaf : ivory, color: rightOpen ? ivory : leaf }}
          >
            {rightOpen ? 'Close Right Wing' : 'Open Right Wing (RSVP)'}
          </button>
        </div>

        {/* Authentic 3-Fold Gatefold Physical Patrika Card */}
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Left Wing — Events */}
          {leftOpen && (
            <section
              className="relative border-2 p-6 shadow-md lg:col-span-3"
              style={{ backgroundColor: ivory, borderColor: vermilion, color: '#3B1810' }}
            >
              {cornerMark('top-1 left-1')}
              {cornerMark('bottom-1 left-1')}
              <p className="text-center text-xs font-bold tracking-[0.18em] uppercase" style={{ color: vermilion }}>
                {isTa ? 'நிகழ்ச்சி விவரம்' : 'Order of Rituals'}
              </p>
              <div className="mt-5 divide-y" style={{ borderColor: `${turmeric}65` }}>
                {content.events.map((ev) => (
                  <div key={ev.id} className="py-4 first:pt-1">
                    <p className="tabular-nums text-[11px] font-bold" style={{ color: leaf }}>{formatShortDate(ev.date)} · {ev.startTime}</p>
                    <h3 className="font-editorial mt-1 text-xl font-semibold" style={{ color: vermilion }}>
                      {isTa && ev.tamilTitle ? ev.tamilTitle : ev.title}
                    </h3>
                    <p className="mt-1 text-xs opacity-80">{ev.venue}</p>
                    {ev.mapsUrl && (
                      <a href={ev.mapsUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold underline" style={{ color: leaf }}>
                        <MapPin className="h-3 w-3" /> Map
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Center Main Patrika Sheet */}
          <main
            className={`relative border-4 border-double p-7 text-center shadow-lg sm:p-10 ${
              leftOpen && rightOpen ? 'lg:col-span-6' : leftOpen || rightOpen ? 'lg:col-span-9' : 'lg:col-span-12'
            }`}
            style={{ backgroundColor: ivory, borderColor: vermilion, color: '#3B1810' }}
          >
            {cornerMark('top-2 left-2')}
            {cornerMark('top-2 right-2')}
            {cornerMark('bottom-2 left-2')}
            {cornerMark('bottom-2 right-2')}

            <p className="text-xs font-bold" style={{ color: vermilion }}>
              {isTa ? 'உ · சிவமயம் · சுபம்' : 'Subhamastu · Auspicious Union'}
            </p>
            <p className="mt-1 text-[11px] tracking-[0.2em] uppercase" style={{ color: leaf }}>
              {isTa ? 'மஞ்சள் தடவிய திருமணப் பத்திரிகை' : 'Traditional Turmeric Wedding Patrika'}
            </p>

            <div className="my-5 h-px w-full" style={{ backgroundColor: turmeric }} />

            <p className="mx-auto max-w-md text-xs leading-relaxed opacity-85">{content.invitationMessage}</p>

            <h1 className="font-editorial mt-6 text-4xl font-bold leading-tight sm:text-5xl" style={{ color: vermilion }}>
              {content.groomName}
            </h1>
            <p className="mt-1 text-xs opacity-75">{content.groomParents}</p>

            <p className="my-3 text-sm font-bold" style={{ color: leaf }}>
              {isTa ? 'மற்றும்' : 'WEDS'}
            </p>

            <h1 className="font-editorial text-4xl font-bold leading-tight sm:text-5xl" style={{ color: vermilion }}>
              {content.brideName}
            </h1>
            <p className="mt-1 text-xs opacity-75">{content.brideParents}</p>

            <div className="mt-7 border-y-2 py-4" style={{ borderColor: turmeric }}>
              <p className="text-base font-bold" style={{ color: leaf }}>{formatReadableDate(content.weddingDate)}</p>
              <p className="mt-1 text-xs font-semibold">{content.weddingTime}</p>
              {content.muhurthamNote && <p className="mt-1 text-[11px] italic" style={{ color: vermilion }}>{content.muhurthamNote}</p>}
            </div>

            <p className="mt-5 text-sm font-semibold">{content.venueName}</p>
            <p className="text-xs opacity-75">{content.venueAddress}</p>
          </main>

          {/* Right Wing — Printed Reply Slip RSVP */}
          {rightOpen && (
            <section
              className="relative border-2 p-6 shadow-md lg:col-span-3"
              style={{ backgroundColor: ivory, borderColor: leaf, color: '#3B1810' }}
            >
              {cornerMark('top-1 right-1')}
              {cornerMark('bottom-1 right-1')}
              <p className="text-center text-xs font-bold tracking-[0.18em] uppercase" style={{ color: leaf }}>
                {isTa ? 'பதில் மடல்' : 'Reply Card · RSVP'}
              </p>
              {rsvp.submitted ? (
                <div className="py-10 text-center">
                  <Check className="mx-auto h-7 w-7" style={{ color: leaf }} />
                  <p className="font-editorial mt-3 text-2xl" style={{ color: vermilion }}>Received with joy!</p>
                </div>
              ) : (
                <form onSubmit={rsvp.submit} className="mt-5 space-y-3.5">
                  <input value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Your Name *" className="w-full border bg-white/80 px-3 py-2 text-xs" style={{ borderColor: `${leaf}55` }} />
                  <input type="number" min={1} max={15} value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value) || 1)} placeholder="Guests" className="w-full border bg-white/80 px-3 py-2 text-xs" style={{ borderColor: `${leaf}55` }} />
                  <textarea rows={3} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Blessings..." className="w-full border bg-white/80 px-3 py-2 text-xs" style={{ borderColor: `${leaf}55` }} />
                  {rsvp.error && <p className="text-[11px] text-red-700">{rsvp.error}</p>}
                  <button type="submit" disabled={rsvp.submitting} className="w-full cursor-pointer py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-white" style={{ backgroundColor: leaf }}>
                    {rsvp.submitting ? 'Sending...' : 'Confirm'}
                  </button>
                </form>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
