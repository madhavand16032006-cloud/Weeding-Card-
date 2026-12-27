import { useState } from 'react';
import { Check, MapPin } from 'lucide-react';
import { formatReadableDate, formatShortDate } from '../../utils/format.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const PETALS = [
  { id: 'home', label: 'Welcome', ta: 'வரவேற்பு', angle: -90 },
  { id: 'couple', label: 'Couple', ta: 'மணமக்கள்', angle: -30 },
  { id: 'time', label: 'Muhurtham', ta: 'முகூர்த்தம்', angle: 30 },
  { id: 'events', label: 'Schedule', ta: 'நிகழ்ச்சி', angle: 90 },
  { id: 'wishes', label: 'Wishes', ta: 'வாழ்த்துகள்', angle: 150 },
  { id: 'rsvp', label: 'RSVP', ta: 'பதில்', angle: 210 },
] as const;

type PetalId = (typeof PETALS)[number]['id'];

export default function KaikudaiKolamTemplate({
  content,
  language,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [active, setActive] = useState<PetalId>('home');
  const isTa = language === 'ta';
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const oxide = '#7D2F26';
  const chalk = '#FAF7F2';
  const marigold = '#E08E2B';

  return (
    <div
      className="min-h-screen w-full overflow-x-clip px-4 py-10 font-tamil-script sm:px-8"
      style={{
        backgroundColor: oxide,
        color: chalk,
        backgroundImage: 'radial-gradient(circle at 50% 25%, rgba(255,255,255,0.08), transparent 60%)',
      }}
    >
      <div className="mx-auto max-w-4xl">
        {/* Radial Sikku Kolam Courtyard Hub */}
        <header className="text-center">
          <p className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#FAD496]">
            {isTa ? 'மார்கழி கோலம் · செம்மண் தரை அழைப்பிதழ்' : 'Dawn Rice-Flour Kolam on Red-Oxide Courtyard'}
          </p>
          <h1 className="font-editorial mt-3 text-4xl font-semibold sm:text-6xl">
            {content.groomName.split(' ')[0]} & {content.brideName.split(' ')[0]}
          </h1>
          <p className="mt-2 text-xs opacity-85">{formatReadableDate(content.weddingDate)} · {content.venueName}</p>
        </header>

        {/* Central Bespoke Chalk Kolam Compass + Clickable Petal Controls */}
        <div className="my-10 flex flex-col items-center">
          <svg viewBox="0 0 220 220" className="h-44 w-44 sm:h-52 sm:w-52" aria-hidden="true">
            <circle cx="110" cy="110" r="98" fill="none" stroke={chalk} strokeWidth="1.4" strokeDasharray="5 5" opacity="0.55" />
            <path d="M110 18 L142 78 L202 110 L142 142 L110 202 L78 142 L18 110 L78 78 Z" fill="none" stroke={chalk} strokeWidth="2.2" />
            <path d="M44 44 L176 176 M176 44 L44 176" stroke={chalk} strokeWidth="1" opacity="0.35" />
            <circle cx="110" cy="110" r="38" fill="none" stroke={marigold} strokeWidth="2" />
            <circle cx="110" cy="110" r="6" fill={chalk} />
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return <circle key={deg} cx={110 + Math.cos(rad) * 66} cy={110 + Math.sin(rad) * 66} r="4" fill={chalk} />;
            })}
            <text x="110" y="114" textAnchor="middle" fill={chalk} fontSize="14" fontFamily="Cormorant Garamond, serif">
              {content.monogram}
            </text>
          </svg>

          <nav className="mt-6 flex flex-wrap justify-center gap-2" aria-label="Kolam courtyard petals">
            {PETALS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActive(p.id)}
                className="cursor-pointer rounded-full border-2 px-4 py-2 text-xs font-semibold transition-colors"
                style={{
                  borderColor: active === p.id ? marigold : 'rgba(250,247,242,0.45)',
                  backgroundColor: active === p.id ? marigold : 'transparent',
                  color: active === p.id ? '#2B1712' : chalk,
                }}
              >
                {isTa ? p.ta : p.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Chalk-Line Framed Active Panel */}
        <main className="border-2 border-dashed p-6 sm:p-10" style={{ borderColor: 'rgba(250,247,242,0.55)', backgroundColor: 'rgba(43,23,18,0.42)' }}>
          {active === 'home' && (
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FAD496]">{content.blessingLine}</p>
              <h2 className="font-editorial mt-3 text-4xl">{content.greetingHeading}</h2>
              <p className="mt-4 text-sm leading-[1.9] opacity-90">{content.invitationMessage}</p>
            </div>
          )}

          {active === 'couple' && (
            <div className="grid gap-6 text-center sm:grid-cols-2">
              <div className="border border-[#FAF7F2]/30 p-6">
                <p className="text-xs text-[#FAD496]">{isTa ? 'மணமகன்' : 'Groom'}</p>
                <h3 className="font-editorial mt-2 text-3xl">{content.groomName}</h3>
                <p className="mt-2 text-xs opacity-80">{content.groomParents}</p>
              </div>
              <div className="border border-[#FAF7F2]/30 p-6">
                <p className="text-xs text-[#FAD496]">{isTa ? 'மணமகள்' : 'Bride'}</p>
                <h3 className="font-editorial mt-2 text-3xl">{content.brideName}</h3>
                <p className="mt-2 text-xs opacity-80">{content.brideParents}</p>
              </div>
            </div>
          )}

          {active === 'time' && (
            <div className="py-4 text-center">
              <p className="font-editorial text-5xl font-bold text-[#FAD496]">{formatShortDate(content.weddingDate)}</p>
              <p className="mt-2 text-lg">{content.weddingTime}</p>
              {content.muhurthamNote && <p className="mt-2 text-xs italic opacity-85">{content.muhurthamNote}</p>}
              <p className="mt-5 text-sm font-semibold">{content.venueName}</p>
              <a href={content.venueMapsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs underline text-[#FAD496]">
                <MapPin className="h-3.5 w-3.5" /> Open Directions
              </a>
            </div>
          )}

          {active === 'events' && (
            <div className="grid gap-4 md:grid-cols-3">
              {content.events.map((ev) => (
                <div key={ev.id} className="border border-[#FAF7F2]/30 p-5 text-center">
                  <p className="tabular-nums text-xs text-[#FAD496]">{formatShortDate(ev.date)} · {ev.startTime}</p>
                  <h3 className="font-editorial mt-2 text-2xl">{isTa && ev.tamilTitle ? ev.tamilTitle : ev.title}</h3>
                  <p className="mt-2 text-xs opacity-80">{ev.venue}</p>
                </div>
              ))}
            </div>
          )}

          {active === 'wishes' && (
            <div className="space-y-4">
              {publicWishes.length === 0 ? (
                <p className="text-center text-sm opacity-75">Be the first to share a blessing via the RSVP petal.</p>
              ) : (
                publicWishes.map((w) => (
                  <div key={w.id} className="border-b border-[#FAF7F2]/20 pb-3">
                    <p className="text-sm italic">“{w.message}”</p>
                    <p className="mt-1 text-xs text-[#FAD496]">— {w.guestName}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {active === 'rsvp' && (
            rsvp.submitted ? (
              <div className="py-8 text-center">
                <Check className="mx-auto h-9 w-9 text-[#FAD496]" />
                <p className="font-editorial mt-3 text-3xl">Your blessing has joined the courtyard!</p>
              </div>
            ) : (
              <form onSubmit={rsvp.submit} className="mx-auto max-w-lg space-y-3.5">
                <input value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Your Name *" className="w-full border border-[#FAF7F2]/40 bg-transparent px-4 py-2.5 text-sm placeholder:text-white/55 focus:outline-none" />
                <input type="number" min={1} max={15} value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value) || 1)} placeholder="Guest count" className="w-full border border-[#FAF7F2]/40 bg-transparent px-4 py-2.5 text-sm focus:outline-none" />
                <textarea rows={2} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Write your blessing..." className="w-full border border-[#FAF7F2]/40 bg-transparent px-4 py-2.5 text-sm placeholder:text-white/55 focus:outline-none" />
                {rsvp.error && <p className="text-xs text-amber-200">{rsvp.error}</p>}
                <button type="submit" disabled={rsvp.submitting} className="w-full cursor-pointer rounded-full py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#2B1712]" style={{ backgroundColor: marigold }}>
                  {rsvp.submitting ? 'Saving...' : 'Send Blessing & RSVP'}
                </button>
              </form>
            )
          )}
        </main>
      </div>
    </div>
  );
}
