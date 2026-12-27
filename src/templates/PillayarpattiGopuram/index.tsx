import { useState } from 'react';
import { Bell, Check, MapPin } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { formatReadableDate, formatShortDate } from '../../utils/format.ts';
import { TempleBlessingLamp } from '../shared/TempleBlessingLamp.tsx';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const TEMPLE_PHOTO = '/src/assets/images/karaikudi_pillayarpatti_lamp_1798385758949.jpg';

const PRAKARAMS = [
  { id: 0, ring: '1st Ring', title: 'Rajagopuram', ta: 'ராஜகோபுரம்' },
  { id: 1, ring: '2nd Ring', title: 'Mandapam', ta: 'மண்டபம்' },
  { id: 2, ring: '3rd Ring', title: 'Deepa Lamp', ta: 'தீப ஆசி' },
  { id: 3, ring: 'Sanctum', title: 'RSVP Slip', ta: 'வருகைப் பதிவு' },
];

export default function PillayarpattiGopuramTemplate({
  content,
  language,
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [ring, setRing] = useState(0);
  const [bellRung, setBellRung] = useState(false);
  const isTa = language === 'ta';
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const granite = '#221C18';
  const sandal = '#E4CCA3';
  const gold = '#D9AB52';
  const maroon = '#6D2321';

  const triggerBell = () => {
    setBellRung(true);
    window.setTimeout(() => setBellRung(false), 1800);
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip font-tamil-script" style={{ backgroundColor: granite, color: sandal }}>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
        {/* Temple Corridor Header */}
        <header className="relative overflow-hidden border-2" style={{ borderColor: gold }}>
          <div className="grid md:grid-cols-12">
            <div className="relative min-h-[260px] md:col-span-5">
              <SafeImage src={TEMPLE_PHOTO} alt="Carved granite Pillayarpatti temple corridor with brass lamps" className="h-full w-full object-cover" />
            </div>
            <div className="flex flex-col justify-center p-7 text-center md:col-span-7 md:text-left" style={{ backgroundColor: '#2D211B' }}>
              <p className="text-[11px] font-semibold tracking-[0.26em] uppercase" style={{ color: gold }}>
                {isTa ? 'பிள்ளையார்பட்டி கோவில் திருக்கோல அழைப்பிதழ்' : 'Karaikudi Temple Corridor · Sacred Union'}
              </p>
              <h1 className="font-editorial mt-3 text-4xl font-semibold sm:text-5xl">
                {content.groomName} <span style={{ color: gold }}>&</span> {content.brideName}
              </h1>
              <p className="mt-2 text-xs opacity-80">{formatReadableDate(content.weddingDate)} · {content.venueName}</p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                <button
                  type="button"
                  onClick={triggerBell}
                  className="inline-flex cursor-pointer items-center gap-2 border px-4 py-2 text-xs font-semibold transition-transform active:scale-95"
                  style={{
                    borderColor: gold,
                    backgroundColor: bellRung ? gold : 'transparent',
                    color: bellRung ? granite : gold,
                  }}
                >
                  <Bell className={`h-3.5 w-3.5 ${bellRung ? 'animate-bounce' : ''}`} />
                  {bellRung ? (isTa ? 'மணி ஓசை ஒலித்தது!' : 'Temple Bell Rung · Subham') : (isTa ? 'ஆலய மணி அடிக்க' : 'Ring Temple Bell')}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Concentric Prakaram Stepper */}
        <nav className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Temple prakarams">
          {PRAKARAMS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setRing(p.id)}
              className="cursor-pointer border px-4 py-3 text-center transition-colors"
              style={{
                borderColor: ring === p.id ? gold : `${gold}35`,
                backgroundColor: ring === p.id ? maroon : '#2A221E',
                color: ring === p.id ? '#FFF3D4' : sandal,
              }}
            >
              <p className="font-mono text-[10px] uppercase opacity-75">{p.ring}</p>
              <p className="mt-0.5 text-sm font-semibold">{isTa ? p.ta : p.title}</p>
            </button>
          ))}
        </nav>

        {/* Nested Granite Ring Frame */}
        <main className="mt-6 border-2 p-2" style={{ borderColor: `${gold}55` }}>
          <div className="border p-2" style={{ borderColor: `${gold}40` }}>
            <div className="border bg-[#2C231E] p-6 sm:p-10" style={{ borderColor: gold }}>
              {ring === 0 && (
                <div className="mx-auto max-w-2xl text-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: gold }}>{content.blessingLine}</p>
                  <h2 className="font-editorial mt-3 text-4xl">{content.greetingHeading}</h2>
                  <p className="mt-4 text-sm leading-[1.9] opacity-85">{content.invitationMessage}</p>
                  <div className="mt-8 grid gap-6 border-t pt-6 sm:grid-cols-2" style={{ borderColor: `${gold}30` }}>
                    <div>
                      <p className="text-xs uppercase" style={{ color: gold }}>{isTa ? 'மணமகன்' : 'Groom'}</p>
                      <p className="font-editorial mt-1 text-2xl">{content.groomName}</p>
                      <p className="mt-1 text-xs opacity-75">{content.groomParents}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase" style={{ color: gold }}>{isTa ? 'மணமகள்' : 'Bride'}</p>
                      <p className="font-editorial mt-1 text-2xl">{content.brideName}</p>
                      <p className="mt-1 text-xs opacity-75">{content.brideParents}</p>
                    </div>
                  </div>
                </div>
              )}

              {ring === 1 && (
                <div className="grid gap-5 md:grid-cols-3">
                  {content.events.map((ev) => (
                    <div key={ev.id} className="border p-5" style={{ borderColor: `${gold}40`, backgroundColor: '#221C18' }}>
                      <p className="tabular-nums text-xs font-semibold" style={{ color: gold }}>{formatShortDate(ev.date)} · {ev.startTime}</p>
                      <h3 className="font-editorial mt-2 text-2xl">{isTa && ev.tamilTitle ? ev.tamilTitle : ev.title}</h3>
                      <p className="mt-2 text-xs font-medium">{ev.venue}</p>
                      <p className="mt-1 text-xs opacity-70">{ev.description}</p>
                      {ev.mapsUrl && (
                        <a href={ev.mapsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs underline" style={{ color: gold }}>
                          <MapPin className="h-3 w-3" /> Map
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {ring === 2 && (
                <div className="py-6">
                  <TempleBlessingLamp
                    coupleLabel={`${content.groomName.split(' ')[0]} & ${content.brideName.split(' ')[0]}`}
                    accent={gold}
                    textColor={sandal}
                    tamil={isTa}
                  />
                </div>
              )}

              {ring === 3 && (
                rsvp.submitted ? (
                  <div className="py-8 text-center">
                    <Check className="mx-auto h-9 w-9" style={{ color: gold }} />
                    <h3 className="font-editorial mt-3 text-3xl">Your blessing & RSVP are received.</h3>
                  </div>
                ) : (
                  <form onSubmit={rsvp.submit} className="mx-auto max-w-lg space-y-4">
                    <h3 className="font-editorial text-center text-3xl" style={{ color: gold }}>
                      {isTa ? 'சந்நிதி வருகைப் பதிவு' : 'Sanctum Guest RSVP'}
                    </h3>
                    <input value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Your Name *" className="w-full border bg-[#221C18] px-3.5 py-2.5 text-sm text-[#E4CCA3] focus:outline-none" style={{ borderColor: `${gold}55` }} />
                    <input type="number" min={1} max={15} value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value) || 1)} placeholder="Guest count" className="w-full border bg-[#221C18] px-3.5 py-2.5 text-sm text-[#E4CCA3]" style={{ borderColor: `${gold}55` }} />
                    <textarea rows={2} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Prayer or blessing..." className="w-full border bg-[#221C18] px-3.5 py-2.5 text-sm text-[#E4CCA3]" style={{ borderColor: `${gold}55` }} />
                    {rsvp.error && <p className="text-xs text-red-300">{rsvp.error}</p>}
                    <button type="submit" disabled={rsvp.submitting} className="w-full cursor-pointer py-3 text-xs font-semibold uppercase tracking-[0.2em]" style={{ backgroundColor: gold, color: granite }}>
                      {rsvp.submitting ? 'Submitting...' : 'Offer Blessing & Confirm'}
                    </button>
                  </form>
                )
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
