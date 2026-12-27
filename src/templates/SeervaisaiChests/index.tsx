import { useState } from 'react';
import { Check, MapPin, Lock, LockOpen } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { formatReadableDate, formatShortDate } from '../../utils/format.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const HEIRLOOM_PHOTO = '/src/assets/images/karaikudi_brass_heirlooms_1798385759753.jpg';

const DRAWERS = [
  { id: 'blessings', title: '01. Manjal & Kumkum', sub: 'Opening Blessing', ta: 'மஞ்சள் & குங்குமம்' },
  { id: 'couple', title: '02. Heirloom Lineage', sub: 'Groom & Bride Families', ta: 'குடும்பப் பாரம்பரியம்' },
  { id: 'events', title: '03. Ceremony Scroll', sub: 'Dates & Timings', ta: 'நிகழ்ச்சி நேரம்' },
  { id: 'photos', title: '04. Keepsake Album', sub: 'Family Portraits', ta: 'புகைப்படப் பெட்டி' },
  { id: 'venue', title: '05. Travel Brass Box', sub: 'Location & Directions', ta: 'மண்டப வழி' },
  { id: 'rsvp', title: '06. Sealed RSVP Chest', sub: 'Confirm Attendance', ta: 'வருகைப் பதிவு' },
] as const;

type DrawerId = (typeof DRAWERS)[number]['id'];

export default function SeervaisaiChestsTemplate({
  content,
  language,
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [openDrawer, setOpenDrawer] = useState<DrawerId>('blessings');
  const isTa = language === 'ta';
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const rosewood = '#3B241A';
  const brass = '#CE9C43';
  const linen = '#F4EDE0';
  const velvet = '#5B1D26';

  return (
    <div className="min-h-screen w-full overflow-x-clip px-4 py-8 font-tamil-script sm:px-8 sm:py-12" style={{ backgroundColor: rosewood, color: linen }}>
      <div className="mx-auto max-w-5xl">
        {/* Top Heirloom Cabinet Crown */}
        <header className="grid items-center gap-6 border-2 p-6 sm:p-8 md:grid-cols-12" style={{ borderColor: brass, backgroundColor: '#2B1911' }}>
          <div className="md:col-span-7">
            <p className="text-[11px] font-semibold tracking-[0.26em] uppercase" style={{ color: brass }}>
              {isTa ? 'செட்டிநாடு சீர்வரிசைப் பெட்டி' : 'Antique Chettinad Trousseau Cabinet'}
            </p>
            <h1 className="font-editorial mt-2 text-4xl font-semibold sm:text-5xl">
              {content.groomName} <span style={{ color: brass }}>&</span> {content.brideName}
            </h1>
            <p className="mt-2 text-xs opacity-75">{formatReadableDate(content.weddingDate)} · {content.venueName}</p>
          </div>
          <div className="overflow-hidden border-2 md:col-span-5" style={{ borderColor: brass }}>
            <SafeImage src={HEIRLOOM_PHOTO} alt="Antique Chettinad brass vessels and carved rosewood box" className="aspect-[16/10] w-full object-cover" />
          </div>
        </header>

        {/* 6 Interactive Brass-Clasp Rosewood Drawers */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DRAWERS.map((d) => {
            const isOpen = openDrawer === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setOpenDrawer(d.id)}
                className="flex cursor-pointer items-center justify-between border-2 px-5 py-4 text-left transition-colors"
                style={{
                  borderColor: isOpen ? brass : 'rgba(206,156,67,0.35)',
                  backgroundColor: isOpen ? velvet : '#2B1911',
                  color: linen,
                }}
              >
                <div>
                  <p className="text-sm font-semibold" style={{ color: isOpen ? '#F9DE9A' : linen }}>
                    {isTa ? d.ta : d.title}
                  </p>
                  <p className="mt-0.5 text-[11px] opacity-70">{d.sub}</p>
                </div>
                {isOpen ? <LockOpen className="h-4 w-4 shrink-0" style={{ color: brass }} /> : <Lock className="h-4 w-4 shrink-0 opacity-55" />}
              </button>
            );
          })}
        </div>

        {/* Opened Drawer Velvet Lining Stage */}
        <main className="mt-6 border-2 p-6 sm:p-10" style={{ backgroundColor: linen, borderColor: brass, color: rosewood }}>
          {openDrawer === 'blessings' && (
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: velvet }}>{content.blessingLine}</p>
              <h2 className="font-editorial mt-3 text-4xl font-semibold">{content.greetingHeading}</h2>
              <p className="mt-4 text-sm leading-[1.9] opacity-85">{content.invitationMessage}</p>
            </div>
          )}

          {openDrawer === 'couple' && (
            <div className="grid gap-8 text-center sm:grid-cols-2">
              <div className="border bg-white p-6" style={{ borderColor: `${brass}65` }}>
                <p className="text-xs font-semibold uppercase" style={{ color: velvet }}>{isTa ? 'மணமகன்' : 'Groom'}</p>
                <h3 className="font-editorial mt-2 text-3xl font-semibold">{content.groomName}</h3>
                <p className="mt-2 text-sm opacity-75">{content.groomParents}</p>
              </div>
              <div className="border bg-white p-6" style={{ borderColor: `${brass}65` }}>
                <p className="text-xs font-semibold uppercase" style={{ color: velvet }}>{isTa ? 'மணமகள்' : 'Bride'}</p>
                <h3 className="font-editorial mt-2 text-3xl font-semibold">{content.brideName}</h3>
                <p className="mt-2 text-sm opacity-75">{content.brideParents}</p>
              </div>
            </div>
          )}

          {openDrawer === 'events' && (
            <div className="grid gap-5 md:grid-cols-3">
              {content.events.map((ev) => (
                <div key={ev.id} className="border bg-white p-5" style={{ borderColor: `${brass}65` }}>
                  <p className="tabular-nums text-xs font-bold" style={{ color: velvet }}>{formatShortDate(ev.date)} · {ev.startTime}</p>
                  <h3 className="font-editorial mt-2 text-2xl font-semibold">{isTa && ev.tamilTitle ? ev.tamilTitle : ev.title}</h3>
                  <p className="mt-2 text-xs font-medium">{ev.venue}</p>
                  <p className="mt-1 text-xs opacity-75">{ev.description}</p>
                </div>
              ))}
            </div>
          )}

          {openDrawer === 'photos' && (
            <div className="grid gap-5 sm:grid-cols-2">
              {content.photos.map((p) => (
                <figure key={p.id} className="border-4 bg-white p-2" style={{ borderColor: brass }}>
                  <SafeImage src={p.url} alt={p.altText} className="aspect-[4/3] w-full object-cover" />
                  {p.caption && <figcaption className="mt-2 text-center text-xs italic opacity-75">{p.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}

          {openDrawer === 'venue' && (
            <div className="py-6 text-center">
              <h2 className="font-editorial text-4xl font-semibold">{content.venueName}</h2>
              <p className="mt-2 text-sm opacity-80">{content.venueAddress}</p>
              <p className="mt-1 text-xs font-semibold" style={{ color: velvet }}>{formatReadableDate(content.weddingDate)} · {content.weddingTime}</p>
              <a href={content.venueMapsUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1.5 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white" style={{ backgroundColor: velvet }}>
                <MapPin className="h-4 w-4" /> Open Google Maps
              </a>
            </div>
          )}

          {openDrawer === 'rsvp' && (
            rsvp.submitted ? (
              <div className="py-8 text-center">
                <Check className="mx-auto h-9 w-9" style={{ color: velvet }} />
                <h3 className="font-editorial mt-3 text-3xl">Your heirloom reply is locked in!</h3>
              </div>
            ) : (
              <form onSubmit={rsvp.submit} className="mx-auto max-w-lg space-y-4">
                <h3 className="font-editorial text-center text-3xl font-semibold" style={{ color: velvet }}>RSVP Keepsake Card</h3>
                <input value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Your Name *" className="w-full border bg-white px-3.5 py-2.5 text-sm" style={{ borderColor: `${rosewood}30` }} />
                <input type="number" min={1} max={15} value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value) || 1)} placeholder="Guest count" className="w-full border bg-white px-3.5 py-2.5 text-sm" style={{ borderColor: `${rosewood}30` }} />
                <textarea rows={2} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Blessings..." className="w-full border bg-white px-3.5 py-2.5 text-sm" style={{ borderColor: `${rosewood}30` }} />
                {rsvp.error && <p className="text-xs text-red-700">{rsvp.error}</p>}
                <button type="submit" disabled={rsvp.submitting} className="w-full cursor-pointer py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white" style={{ backgroundColor: velvet }}>
                  {rsvp.submitting ? 'Saving...' : 'Place Reply Inside Chest'}
                </button>
              </form>
            )
          )}
        </main>
      </div>
    </div>
  );
}
