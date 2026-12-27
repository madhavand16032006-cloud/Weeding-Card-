import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { formatReadableDate, formatShortDate } from '../../utils/format.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function ThinnaiLedgerTemplate({
  content,
  language,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [page, setPage] = useState<'main' | 'events' | 'rsvp'>('main');
  const isTa = language === 'ta';
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const cloth = '#8B2622';
  const paper = '#F9F2DF';
  const ink = '#1F2D4A';
  const rule = 'rgba(130,158,184,0.32)';

  return (
    <div className="min-h-screen w-full overflow-x-clip px-3 py-8 font-tamil-script sm:px-6 sm:py-12" style={{ backgroundColor: '#3B1815', color: ink }}>
      <div className="mx-auto max-w-5xl">
        {/* Red Cloth Ledger Book Frame */}
        <div className="border-[10px] p-1 shadow-2xl sm:border-[14px]" style={{ borderColor: cloth, backgroundColor: '#C5AD7E' }}>
          {/* Ledger Top Index Tabs */}
          <div className="flex flex-wrap justify-between gap-2 bg-[#EFE2C2] px-4 py-2 text-xs font-semibold">
            <span className="tracking-[0.16em] uppercase" style={{ color: cloth }}>
              {isTa ? 'நகரத்தார் கணக்குப் புத்தகம் · காரைக்குடி' : 'Nagarathar Family Ledger · Folio ' + content.weddingDate.slice(0, 4)}
            </span>
            <div className="flex gap-2">
              {([
                ['main', isTa ? 'பக்கம் 1' : 'Folio I · Couple'],
                ['events', isTa ? 'பக்கம் 2' : 'Folio II · Schedule'],
                ['rsvp', isTa ? 'பக்கம் 3' : 'Folio III · Reply'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPage(id)}
                  className="cursor-pointer border px-2.5 py-1 text-[11px]"
                  style={{
                    borderColor: page === id ? cloth : `${ink}30`,
                    backgroundColor: page === id ? cloth : 'transparent',
                    color: page === id ? '#F9F2DF' : ink,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Open Two-Page Spread */}
          <div
            className="grid min-h-[540px] md:grid-cols-2"
            style={{
              backgroundColor: paper,
              backgroundImage: `repeating-linear-gradient(180deg, transparent 0px, transparent 27px, ${rule} 28px)`,
            }}
          >
            {/* Left Ledger Page */}
            <div className="border-b-4 border-dashed p-6 sm:p-10 md:border-b-0 md:border-r-4 md:border-solid" style={{ borderColor: `${cloth}55` }}>
              {page === 'main' && (
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: cloth }}>Entry · Groom’s Ledger</p>
                  <h2 className="font-editorial mt-3 text-4xl font-semibold">{content.groomName}</h2>
                  <p className="mt-2 text-sm opacity-85">{content.groomParents}</p>
                  <div className="mt-8 border-t border-b py-5" style={{ borderColor: cloth }}>
                    <p className="text-xs font-semibold uppercase" style={{ color: cloth }}>Auspicious Date</p>
                    <p className="font-editorial mt-1 text-3xl font-semibold">{formatReadableDate(content.weddingDate)}</p>
                    <p className="mt-1 text-xs">{content.weddingTime}</p>
                  </div>
                  <p className="mt-6 text-sm leading-[1.85]">{content.invitationMessage}</p>
                </div>
              )}

              {page === 'events' && (
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: cloth }}>Debit · Ceremony Timings</p>
                  <div className="mt-5 space-y-5">
                    {content.events.map((ev, i) => (
                      <div key={ev.id} className="border-b pb-4" style={{ borderColor: `${ink}20` }}>
                        <p className="font-mono text-xs font-bold" style={{ color: cloth }}>
                          0{i + 1}. {formatShortDate(ev.date)} · {ev.startTime}
                        </p>
                        <h3 className="font-editorial text-2xl font-semibold">{ev.title}</h3>
                        <p className="text-xs opacity-80">{ev.venue}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {page === 'rsvp' && (
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: cloth }}>Venue & Seal</p>
                  <h2 className="font-editorial mt-3 text-3xl font-semibold">{content.venueName}</h2>
                  <p className="mt-2 text-sm opacity-80">{content.venueAddress}</p>
                  <a href={content.venueMapsUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold underline" style={{ color: cloth }}>
                    <MapPin className="h-3.5 w-3.5" /> Directions on Map
                  </a>
                  {publicWishes.length > 0 && (
                    <div className="mt-8 border-t pt-4 space-y-2.5" style={{ borderColor: `${cloth}30` }}>
                      <p className="font-mono text-[10px] uppercase" style={{ color: cloth }}>Logged Wishes</p>
                      {publicWishes.slice(0, 4).map((w) => (
                        <p key={w.id} className="text-xs italic">“{w.message}” — {w.guestName}</p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Ledger Page */}
            <div className="p-6 sm:p-10">
              {page === 'main' && (
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: cloth }}>Entry · Bride’s Ledger</p>
                  <h2 className="font-editorial mt-3 text-4xl font-semibold">{content.brideName}</h2>
                  <p className="mt-2 text-sm opacity-85">{content.brideParents}</p>
                  <div className="mt-8 border-t border-b py-5" style={{ borderColor: cloth }}>
                    <p className="text-xs font-semibold uppercase" style={{ color: cloth }}>Balance Due</p>
                    <p className="font-editorial mt-1 text-3xl font-semibold">One Lifetime of Joy</p>
                    <p className="mt-1 text-xs">{content.blessingLine}</p>
                  </div>
                  <div className="mt-8 flex justify-end">
                    <div className="flex h-24 w-24 rotate-[-8deg] flex-col items-center justify-center rounded-full border-4 text-center font-mono text-[10px] font-bold uppercase" style={{ borderColor: cloth, color: cloth }}>
                      <span>Verified</span>
                      <span>{content.monogram}</span>
                      <span>{content.weddingDate.slice(0, 4)}</span>
                    </div>
                  </div>
                </div>
              )}

              {page === 'events' && (
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: cloth }}>Credit · Notes & Dress Code</p>
                  <div className="mt-5 space-y-5">
                    {content.events.map((ev) => (
                      <div key={ev.id} className="border-b pb-4" style={{ borderColor: `${ink}20` }}>
                        <p className="text-xs font-semibold" style={{ color: ink }}>{ev.address}</p>
                        <p className="mt-1 text-xs opacity-75">{ev.description}</p>
                        {ev.dressCode && <p className="mt-1 text-xs italic" style={{ color: cloth }}>Attire: {ev.dressCode}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {page === 'rsvp' && (
                rsvp.submitted ? (
                  <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                    <div className="flex h-28 w-28 rotate-[-6deg] flex-col items-center justify-center rounded-full border-4 font-mono text-xs font-bold uppercase" style={{ borderColor: cloth, color: cloth }}>
                      <span>Logged</span>
                      <span>RSVP</span>
                    </div>
                    <p className="mt-5 font-editorial text-2xl">Recorded in the Family Ledger</p>
                  </div>
                ) : (
                  <form onSubmit={rsvp.submit} className="space-y-4">
                    <p className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: cloth }}>Ledger Entry · Confirm Guest</p>
                    <input value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Name of Family / Guest *" className="w-full border-b-2 bg-transparent py-2 text-sm focus:outline-none" style={{ borderColor: ink }} />
                    <input type="number" min={1} max={15} value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value) || 1)} placeholder="Headcount" className="w-full border-b-2 bg-transparent py-2 text-sm focus:outline-none" style={{ borderColor: ink }} />
                    <textarea rows={3} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Blessings note..." className="w-full border bg-white/50 p-2.5 text-sm focus:outline-none" style={{ borderColor: `${ink}35` }} />
                    {rsvp.error && <p className="text-xs text-red-700">{rsvp.error}</p>}
                    <button type="submit" disabled={rsvp.submitting} className="w-full cursor-pointer py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#F9F2DF]" style={{ backgroundColor: cloth }}>
                      {rsvp.submitting ? 'Writing Entry...' : 'Stamp Confirmation'}
                    </button>
                  </form>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
