import { useState } from 'react';
import { MapPin, Check } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { formatReadableDate, formatShortDate } from '../../utils/format.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const VALAVU_PHOTO = '/src/assets/images/karaikudi_mansion_valavu_1798385758191.jpg';

const ROOMS = [
  { id: 'thinnai', label: '01. Thinnai', ta: 'திண்ணை', subtitle: 'Front Verandah · Welcome' },
  { id: 'valavu', label: '02. Valavu', ta: 'வளவு', subtitle: 'Central Courtyard · Couple' },
  { id: 'mugappu', label: '03. Mugappu', ta: 'முகப்பு', subtitle: 'Pillar Hall · Muhurtham' },
  { id: 'kalyanam', label: '04. Mandapam', ta: 'மண்டபம்', subtitle: 'Events & Feast Hall' },
  { id: 'kanaku', label: '05. Guest Book', ta: 'வருகைப் பதிவு', subtitle: 'RSVP & Directions' },
] as const;

type RoomId = (typeof ROOMS)[number]['id'];

export default function ValavuMansionTemplate({
  content,
  language,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [room, setRoom] = useState<RoomId>('thinnai');
  const isTa = language === 'ta';
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const teak = '#4A2B1D';
  const lime = '#EFE6D5';
  const brass = '#C89B49';
  const oxide = '#274739';

  return (
    <div className="min-h-screen w-full overflow-x-clip font-tamil-script" style={{ backgroundColor: lime, color: teak }}>
      {/* Top Teak Beam Navigation Strip */}
      <div className="border-b-4" style={{ backgroundColor: teak, borderColor: brass, color: lime }}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-[10px] tracking-[0.26em] uppercase" style={{ color: brass }}>
              {isTa ? 'செட்டிநாடு வளவு இல்லம் · காரைக்குடி' : 'Karaikudi Heritage Mansion Walkthrough'}
            </p>
            <p className="font-editorial text-2xl font-medium">
              {content.groomName.split(' ')[0]} & {content.brideName.split(' ')[0]}
            </p>
          </div>
          <p className="tabular-nums text-xs opacity-80">{formatReadableDate(content.weddingDate)}</p>
        </div>
      </div>

      {/* Main Architectural Blueprint Floor-Plan Layout */}
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12">
        {/* Left Interactive Floor-Plan Room Selector */}
        <aside className="lg:col-span-4">
          <div className="border-2 bg-[#FAF5E9] p-5" style={{ borderColor: teak }}>
            <p className="border-b pb-3 text-[11px] font-semibold tracking-[0.2em] uppercase" style={{ borderColor: `${teak}25`, color: oxide }}>
              {isTa ? 'மனை வரைபடம் · அறையைத் தேர்' : 'Mansion Floor Plan · Select Room'}
            </p>
            <div className="mt-4 space-y-2.5">
              {ROOMS.map((r) => {
                const active = room === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRoom(r.id)}
                    className="flex w-full cursor-pointer items-center justify-between border-2 px-4 py-3.5 text-left transition-colors"
                    style={{
                      borderColor: active ? oxide : `${teak}30`,
                      backgroundColor: active ? oxide : 'transparent',
                      color: active ? '#FAF5E9' : teak,
                    }}
                  >
                    <div>
                      <p className="text-sm font-semibold">{isTa ? r.ta : r.label}</p>
                      <p className="text-[11px] opacity-75">{r.subtitle}</p>
                    </div>
                    <span className="text-xs font-bold">{active ? '●' : '○'}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-6 border-t pt-4 text-xs opacity-75" style={{ borderColor: `${teak}20` }}>
              <p className="font-semibold">{content.venueName}</p>
              <p className="mt-0.5">{content.venueAddress}</p>
            </div>
          </div>
        </aside>

        {/* Right Active Mansion Room Stage */}
        <main className="lg:col-span-8">
          <div className="min-h-[540px] border-2 bg-[#FFFBF2] p-6 sm:p-10" style={{ borderColor: teak }}>
            {room === 'thinnai' && (
              <div>
                <div className="overflow-hidden border-2" style={{ borderColor: brass }}>
                  <SafeImage src={VALAVU_PHOTO} alt="Chettinad mansion open courtyard with carved teak pillars" className="aspect-[16/9] w-full object-cover" />
                </div>
                <p className="mt-6 text-xs font-semibold tracking-[0.22em] uppercase" style={{ color: oxide }}>
                  {content.blessingLine}
                </p>
                <h1 className="font-editorial mt-2 text-4xl font-semibold sm:text-5xl">{content.greetingHeading}</h1>
                <p className="mt-4 max-w-2xl text-sm leading-[1.9] opacity-85">{content.invitationMessage}</p>
                <button
                  type="button"
                  onClick={() => setRoom('valavu')}
                  className="mt-7 cursor-pointer px-6 py-3 text-xs font-semibold tracking-[0.18em] uppercase text-[#FAF5E9]"
                  style={{ backgroundColor: teak }}
                >
                  Step Into The Valavu →
                </button>
              </div>
            )}

            {room === 'valavu' && (
              <div className="space-y-8">
                <div>
                  <p className="text-xs font-semibold tracking-[0.22em] uppercase" style={{ color: oxide }}>Central Sky-Lit Courtyard</p>
                  <h2 className="font-editorial mt-2 text-4xl font-semibold">Bride & Groom Lineage</h2>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="border-t-4 bg-[#EFE6D5]/70 p-6" style={{ borderColor: teak }}>
                    <p className="text-xs uppercase opacity-65">{isTa ? 'மணமகன்' : 'Groom'}</p>
                    <h3 className="font-editorial mt-2 text-3xl font-semibold">{content.groomName}</h3>
                    <p className="mt-2 text-sm opacity-80">{content.groomParents}</p>
                  </div>
                  <div className="border-t-4 bg-[#EFE6D5]/70 p-6" style={{ borderColor: oxide }}>
                    <p className="text-xs uppercase opacity-65">{isTa ? 'மணமகள்' : 'Bride'}</p>
                    <h3 className="font-editorial mt-2 text-3xl font-semibold">{content.brideName}</h3>
                    <p className="mt-2 text-sm opacity-80">{content.brideParents}</p>
                  </div>
                </div>
                {content.milestones.length > 0 && (
                  <div className="border-t pt-6" style={{ borderColor: `${teak}20` }}>
                    <p className="text-xs font-semibold uppercase" style={{ color: oxide }}>Family Chronicle</p>
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      {content.milestones.map((m) => (
                        <div key={m.id} className="border p-4" style={{ borderColor: `${teak}22` }}>
                          <span className="tabular-nums text-xs font-bold" style={{ color: brass }}>{m.year}</span>
                          <h4 className="font-editorial mt-1 text-xl font-semibold">{m.title}</h4>
                          <p className="mt-1 text-xs opacity-75">{m.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {room === 'mugappu' && (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-xs font-semibold tracking-[0.26em] uppercase" style={{ color: oxide }}>
                  {isTa ? 'சுப முகூர்த்த நேரம்' : 'Carved Teak Pillar Hall · Muhurtham'}
                </p>
                <p className="font-editorial mt-5 text-6xl font-bold" style={{ color: teak }}>
                  {formatShortDate(content.weddingDate)}
                </p>
                <p className="mt-2 text-xl font-semibold" style={{ color: brass }}>{content.weddingTime}</p>
                {content.muhurthamNote && <p className="mt-3 max-w-md text-sm italic opacity-80">{content.muhurthamNote}</p>}
                <div className="mt-8 border-y px-8 py-5" style={{ borderColor: `${teak}28` }}>
                  <p className="text-base font-semibold">{content.venueName}</p>
                  <p className="mt-1 text-xs opacity-75">{content.venueAddress}</p>
                </div>
                <a
                  href={content.venueMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold text-white"
                  style={{ backgroundColor: oxide }}
                >
                  <MapPin className="h-4 w-4" /> Navigate to Mandapam
                </a>
              </div>
            )}

            {room === 'kalyanam' && (
              <div>
                <h2 className="font-editorial text-4xl font-semibold">Ceremonies & Feast Hall</h2>
                <div className="mt-6 divide-y" style={{ borderColor: `${teak}20` }}>
                  {content.events.map((ev) => (
                    <div key={ev.id} className="grid gap-3 py-5 sm:grid-cols-[140px_1fr_auto] sm:items-center">
                      <div>
                        <p className="tabular-nums text-xs font-bold" style={{ color: oxide }}>{formatShortDate(ev.date)}</p>
                        <p className="text-xs opacity-70">{ev.startTime}</p>
                      </div>
                      <div>
                        <h3 className="font-editorial text-2xl font-semibold">{isTa && ev.tamilTitle ? ev.tamilTitle : ev.title}</h3>
                        <p className="text-xs opacity-75">{ev.venue} — {ev.description}</p>
                      </div>
                      {ev.mapsUrl && (
                        <a href={ev.mapsUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold underline" style={{ color: oxide }}>
                          Map
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {room === 'kanaku' && (
              <div>
                <h2 className="font-editorial text-4xl font-semibold">Mansion Guest Register</h2>
                {rsvp.submitted ? (
                  <div className="mt-8 border-2 p-8 text-center" style={{ borderColor: oxide }}>
                    <Check className="mx-auto h-8 w-8" style={{ color: oxide }} />
                    <p className="font-editorial mt-3 text-3xl">Your entry is written in the guest book.</p>
                  </div>
                ) : (
                  <form onSubmit={rsvp.submit} className="mt-6 space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Guest or Family Name *" className="border-b-2 bg-transparent py-2.5 text-sm focus:outline-none" style={{ borderColor: teak }} />
                      <input value={rsvp.phone} onChange={(e) => rsvp.setPhone(e.target.value)} placeholder="Phone Number" className="border-b-2 bg-transparent py-2.5 text-sm focus:outline-none" style={{ borderColor: teak }} />
                    </div>
                    <div className="flex gap-3">
                      {(['attending', 'declined'] as const).map((s) => (
                        <button key={s} type="button" onClick={() => rsvp.setStatus(s)} className="flex-1 cursor-pointer border-2 py-2.5 text-xs font-semibold" style={{ borderColor: rsvp.status === s ? teak : `${teak}30`, backgroundColor: rsvp.status === s ? teak : 'transparent', color: rsvp.status === s ? lime : teak }}>
                          {s === 'attending' ? 'Honoured to Attend' : 'Sending Blessings'}
                        </button>
                      ))}
                    </div>
                    <textarea rows={3} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Leave a blessing for the family..." className="w-full border bg-[#FAF5E9] p-3 text-sm" style={{ borderColor: `${teak}35` }} />
                    {rsvp.error && <p className="text-xs text-red-700">{rsvp.error}</p>}
                    <button type="submit" disabled={rsvp.submitting} className="cursor-pointer px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF5E9]" style={{ backgroundColor: oxide }}>
                      {rsvp.submitting ? 'Signing...' : 'Sign Guest Register'}
                    </button>
                  </form>
                )}
                {publicWishes.length > 0 && (
                  <div className="mt-8 border-t pt-5 space-y-2.5" style={{ borderColor: `${teak}20` }}>
                    <p className="text-xs font-semibold uppercase" style={{ color: oxide }}>Recent Signatures</p>
                    {publicWishes.slice(0, 4).map((w) => (
                      <p key={w.id} className="text-xs italic">“{w.message}” — <strong>{w.guestName}</strong></p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
