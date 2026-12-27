import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { formatReadableDate, formatShortDate } from '../../utils/format.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const POSTCARD_VALAVU = '/src/assets/images/karaikudi_mansion_valavu_1798385758191.jpg';
const POSTCARD_TILES = '/src/assets/images/karaikudi_athangudi_tiles_1798385757843.jpg';
const POSTCARD_SILK = '/src/assets/images/karaikudi_kandaangi_silk_1798385758863.jpg';
const POSTCARD_LEAF = '/src/assets/images/karaikudi_banana_leaf_1798385754700.jpg';

const CARDS = [
  { id: 'cover', title: 'Greetings from Karaikudi', stamp: '630001' },
  { id: 'couple', title: 'Two Families Unite', stamp: 'LOVE' },
  { id: 'events', title: 'Celebration Schedule', stamp: 'DATES' },
  { id: 'venue', title: 'Where To Find Us', stamp: 'MAP' },
  { id: 'rsvp', title: 'Return Postage RSVP', stamp: 'REPLY' },
] as const;

export default function KaraikudiPostcardsTemplate({
  content,
  language,
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [idx, setIdx] = useState(0);
  const isTa = language === 'ta';
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const kraft = '#EFE4CE';
  const teal = '#1C4E52';
  const ink = '#3D2B1F';
  const crimson = '#8E2929';
  const current = CARDS[idx];

  return (
    <div className="min-h-screen w-full overflow-x-clip px-4 py-10 font-tamil-script sm:px-8" style={{ backgroundColor: '#2A231D', color: ink }}>
      <div className="mx-auto max-w-4xl">
        {/* Top Postal Dispatch Header */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#EFE4CE]">
          <span className="font-mono tracking-[0.22em] uppercase text-[#E2C289]">
            Air Mail · Karaikudi 630001
          </span>
          <span className="tabular-nums font-mono">
            Postcard 0{idx + 1} / 0{CARDS.length}
          </span>
        </header>

        {/* Active Vintage Postal Postcard Stack */}
        <div
          className="relative border-[10px] bg-[#FAF4E8] p-6 shadow-2xl sm:p-10"
          style={{ borderColor: kraft }}
        >
          {/* Postage Stamp & Cancellation Mark */}
          <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#3D2B1F]/20 pb-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: teal }}>
                {current.title}
              </p>
              <p className="font-editorial mt-1 text-2xl font-semibold">
                {content.groomName.split(' ')[0]} & {content.brideName.split(' ')[0]}
              </p>
            </div>
            <div className="flex flex-col items-center justify-center border-2 border-dashed px-3 py-2 font-mono text-[10px] font-bold" style={{ borderColor: crimson, color: crimson }}>
              <span>{current.stamp}</span>
              <span className="text-[8px] opacity-75">INDIA</span>
            </div>
          </div>

          <div className="min-h-[340px]">
            {current.id === 'cover' && (
              <div className="grid items-center gap-6 md:grid-cols-2">
                <SafeImage src={POSTCARD_VALAVU} alt="Karaikudi heritage courtyard" className="aspect-[4/3] w-full border-4 border-white object-cover shadow-sm" />
                <div>
                  <h1 className="font-editorial text-4xl font-semibold" style={{ color: teal }}>
                    {content.greetingHeading}
                  </h1>
                  <p className="mt-3 text-sm leading-[1.85] opacity-85">{content.invitationMessage}</p>
                  <p className="mt-5 font-mono text-xs font-semibold" style={{ color: crimson }}>
                    {formatReadableDate(content.weddingDate)}
                  </p>
                </div>
              </div>
            )}

            {current.id === 'couple' && (
              <div className="grid items-center gap-6 md:grid-cols-2">
                <SafeImage src={POSTCARD_SILK} alt="Chettinad silk sarees" className="aspect-[4/3] w-full border-4 border-white object-cover shadow-sm" />
                <div className="space-y-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase" style={{ color: teal }}>{isTa ? 'மணமகன்' : 'Groom'}</p>
                    <h2 className="font-editorial text-3xl font-semibold">{content.groomName}</h2>
                    <p className="text-xs opacity-75">{content.groomParents}</p>
                  </div>
                  <div className="border-t border-[#3D2B1F]/15 pt-4">
                    <p className="font-mono text-[10px] uppercase" style={{ color: crimson }}>{isTa ? 'மணமகள்' : 'Bride'}</p>
                    <h2 className="font-editorial text-3xl font-semibold">{content.brideName}</h2>
                    <p className="text-xs opacity-75">{content.brideParents}</p>
                  </div>
                </div>
              </div>
            )}

            {current.id === 'events' && (
              <div className="grid items-start gap-6 md:grid-cols-12">
                <div className="md:col-span-5">
                  <SafeImage src={POSTCARD_LEAF} alt="Chettinad banana leaf feast" className="aspect-[4/3] w-full border-4 border-white object-cover shadow-sm" />
                </div>
                <div className="space-y-4 md:col-span-7">
                  {content.events.map((ev) => (
                    <div key={ev.id} className="border-b border-[#3D2B1F]/15 pb-3 last:border-b-0">
                      <p className="font-mono text-[11px] font-bold" style={{ color: teal }}>{formatShortDate(ev.date)} · {ev.startTime}</p>
                      <h3 className="font-editorial text-2xl font-semibold">{isTa && ev.tamilTitle ? ev.tamilTitle : ev.title}</h3>
                      <p className="text-xs opacity-80">{ev.venue}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {current.id === 'venue' && (
              <div className="grid items-center gap-6 md:grid-cols-2">
                <SafeImage src={POSTCARD_TILES} alt="Athangudi tiles floor" className="aspect-square w-full border-4 border-white object-cover shadow-sm" />
                <div className="text-center md:text-left">
                  <p className="font-mono text-[10px] uppercase" style={{ color: crimson }}>Delivery Address</p>
                  <h2 className="font-editorial mt-2 text-3xl font-semibold">{content.venueName}</h2>
                  <p className="mt-2 text-sm opacity-80">{content.venueAddress}</p>
                  <p className="mt-3 text-xs font-semibold" style={{ color: teal }}>{content.weddingTime}</p>
                  <a href={content.venueMapsUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white" style={{ backgroundColor: teal }}>
                    <MapPin className="h-3.5 w-3.5" /> Open Map
                  </a>
                </div>
              </div>
            )}

            {current.id === 'rsvp' && (
              rsvp.submitted ? (
                <div className="py-12 text-center">
                  <Check className="mx-auto h-9 w-9" style={{ color: teal }} />
                  <h3 className="font-editorial mt-3 text-3xl" style={{ color: crimson }}>Your reply postcard is stamped & mailed!</h3>
                </div>
              ) : (
                <form onSubmit={rsvp.submit} className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-3 border-b border-[#3D2B1F]/20 pb-5 md:border-b-0 md:border-r md:pr-6">
                    <p className="font-mono text-[10px] uppercase" style={{ color: teal }}>Message Side</p>
                    <textarea rows={5} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Write a personal note or blessing..." className="w-full border bg-white/80 p-3 text-sm focus:outline-none" style={{ borderColor: `${ink}25` }} />
                  </div>
                  <div className="space-y-3">
                    <p className="font-mono text-[10px] uppercase" style={{ color: crimson }}>Return Address</p>
                    <input value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Your Name *" className="w-full border-b-2 bg-transparent py-2 text-sm focus:outline-none" style={{ borderColor: ink }} />
                    <input type="number" min={1} max={15} value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value) || 1)} placeholder="Number of guests" className="w-full border-b-2 bg-transparent py-2 text-sm focus:outline-none" style={{ borderColor: ink }} />
                    {rsvp.error && <p className="text-xs text-red-700">{rsvp.error}</p>}
                    <button type="submit" disabled={rsvp.submitting} className="mt-2 w-full cursor-pointer py-3 text-xs font-bold uppercase tracking-[0.18em] text-white" style={{ backgroundColor: crimson }}>
                      {rsvp.submitting ? 'Mailing...' : 'Stamp & Send Reply'}
                    </button>
                  </div>
                </form>
              )
            )}
          </div>
        </div>

        {/* Postcard Stack Controls */}
        <div className="mt-6 flex items-center justify-between gap-4 text-[#EFE4CE]">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            className="inline-flex cursor-pointer items-center gap-1 border border-[#E2C289]/40 px-4 py-2 text-xs disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" /> Prev Card
          </button>
          <div className="flex gap-1.5">
            {CARDS.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setIdx(i)}
                className="h-2.5 w-6 cursor-pointer transition-colors"
                aria-label={`View postcard ${i + 1}`}
                style={{ backgroundColor: i === idx ? '#E2C289' : 'rgba(226,194,137,0.25)' }}
              />
            ))}
          </div>
          <button
            type="button"
            disabled={idx === CARDS.length - 1}
            onClick={() => setIdx((i) => Math.min(CARDS.length - 1, i + 1))}
            className="inline-flex cursor-pointer items-center gap-1 border border-[#E2C289]/40 px-4 py-2 text-xs disabled:opacity-35"
          >
            Next Card <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
