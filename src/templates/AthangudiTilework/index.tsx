import { useState } from 'react';
import { MapPin, Check, Copy, ArrowLeft } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { formatReadableDate, formatShortDate } from '../../utils/format.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import { getPublicInvitationUrl } from '../../utils/shareUrl.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const TILE_PHOTO = '/src/assets/images/karaikudi_athangudi_tiles_1798385757843.jpg';

type TileId = 'invite' | 'families' | 'muhurtham' | 'events' | 'gallery' | 'rsvp';

const TILE_META: Array<{ id: TileId; num: string; title: string; ta: string; color: string }> = [
  { id: 'invite', num: '01', title: 'Blessing Note', ta: 'வாழ்த்து மடல்', color: '#8E3B2E' },
  { id: 'families', num: '02', title: 'Two Families', ta: 'மணமக்கள் & குடும்பம்', color: '#1D4B47' },
  { id: 'muhurtham', num: '03', title: 'Muhurtham', ta: 'சுப முகூர்த்தம்', color: '#B87E29' },
  { id: 'events', num: '04', title: 'Ceremonies', ta: 'நிகழ்ச்சி நிரல்', color: '#244A52' },
  { id: 'gallery', num: '05', title: 'Photographs', ta: 'நினைவுப் படங்கள்', color: '#6E322C' },
  { id: 'rsvp', num: '06', title: 'Reply Tile', ta: 'வருகையைப் பதிய', color: '#1C3F36' },
];

export default function AthangudiTileworkTemplate({
  content,
  language,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [activeTile, setActiveTile] = useState<TileId | null>(null);
  const [copied, setCopied] = useState(false);
  const isTa = language === 'ta';
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const handleCopy = () => {
    const url = invitationSlug ? getPublicInvitationUrl(invitationSlug) : window.location.href;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="min-h-screen w-full overflow-x-clip px-4 py-8 font-tamil-script sm:px-8 sm:py-12"
      style={{ backgroundColor: '#F4ECDA', color: '#2B1F17' }}
    >
      <div className="mx-auto max-w-5xl">
        {/* Top Glazed Border Bar */}
        <header
          className="relative overflow-hidden border-4 p-6 text-center sm:p-10"
          style={{ borderColor: '#8E3B2E', backgroundColor: '#FAF5E8' }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.09]"
            style={{ backgroundImage: `url(${TILE_PHOTO})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
          />
          <div className="relative z-10">
            <p className="text-[11px] font-semibold tracking-[0.26em] uppercase" style={{ color: '#1D4B47' }}>
              {isTa ? 'ஆத்தங்குடி ஓடு · காரைக்குடி பாரம்பரியம்' : 'Hand-Crafted Athangudi Tile Courtyard · Karaikudi'}
            </p>
            <h1 className="font-editorial mt-3 text-4xl font-semibold sm:text-6xl" style={{ color: '#8E3B2E' }}>
              {content.groomName} <span className="text-[#D6A64F]">&</span> {content.brideName}
            </h1>
            <p className="mt-2 text-xs font-medium tracking-[0.14em] text-[#1D4B47]">
              {formatReadableDate(content.weddingDate)} · {content.venueName}
            </p>
          </div>
        </header>

        {/* Interactive Courtyard Tile Grid — Click any glazed ceramic tile to inspect */}
        {!activeTile ? (
          <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TILE_META.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => setActiveTile(tile.id)}
                className="group relative flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden border-4 p-6 text-center transition-transform duration-300 hover:scale-[1.015]"
                style={{ borderColor: tile.color, backgroundColor: '#FFFDF7' }}
              >
                {/* Hand-drawn geometric Athangudi SVG medallion background */}
                <svg
                  viewBox="0 0 200 200"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16] transition-transform duration-500 group-hover:rotate-12"
                  aria-hidden="true"
                >
                  <rect x="8" y="8" width="184" height="184" fill="none" stroke={tile.color} strokeWidth="2" />
                  <polygon points="100,18 182,100 100,182 18,100" fill="none" stroke={tile.color} strokeWidth="2" />
                  <polygon points="100,40 160,100 100,160 40,100" fill={tile.color} opacity="0.22" />
                  <circle cx="100" cy="100" r="24" fill="none" stroke={tile.color} strokeWidth="2" />
                  <circle cx="100" cy="100" r="8" fill={tile.color} />
                </svg>

                <span className="relative z-10 font-mono text-xs font-bold tracking-[0.2em]" style={{ color: tile.color }}>
                  {tile.num}
                </span>
                <span className="relative z-10 font-editorial mt-2 text-3xl font-semibold text-[#2B1F17]">
                  {isTa ? tile.ta : tile.title}
                </span>
                <span className="relative z-10 mt-1 text-xs opacity-65">
                  {isTa ? tile.title : tile.ta}
                </span>
                <span
                  className="relative z-10 mt-5 border-b px-2 pb-0.5 text-[10px] font-semibold tracking-[0.2em] uppercase"
                  style={{ borderColor: tile.color, color: tile.color }}
                >
                  {isTa ? 'திறக்கவும்' : 'Open Tile'}
                </span>
              </button>
            ))}
          </section>
        ) : (
          <section
            className="mt-6 border-4 bg-[#FFFDF7] p-6 sm:p-10"
            style={{ borderColor: TILE_META.find((t) => t.id === activeTile)?.color || '#8E3B2E' }}
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#2B1F17]/15 pb-4">
              <button
                type="button"
                onClick={() => setActiveTile(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#8E3B2E] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                {isTa ? 'அனைத்து ஓடுகளுக்கும் திரும்ப' : 'Back to Tile Courtyard'}
              </button>
              <div className="flex flex-wrap gap-1.5">
                {TILE_META.map((tm) => (
                  <button
                    key={tm.id}
                    type="button"
                    onClick={() => setActiveTile(tm.id)}
                    className="cursor-pointer border px-2.5 py-1 text-[10px] font-semibold"
                    style={{
                      borderColor: tm.color,
                      backgroundColor: activeTile === tm.id ? tm.color : 'transparent',
                      color: activeTile === tm.id ? '#FFFDF7' : tm.color,
                    }}
                  >
                    {tm.num}
                  </button>
                ))}
              </div>
            </div>

            {activeTile === 'invite' && (
              <div className="grid items-center gap-8 md:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E3B2E]">{content.blessingLine}</p>
                  <h2 className="font-editorial mt-3 text-4xl font-semibold">{content.greetingHeading}</h2>
                  <p className="mt-4 text-sm leading-[1.9] opacity-85">{content.invitationMessage}</p>
                  {publicWishes.length > 0 && (
                    <div className="mt-6 border-t border-[#8E3B2E]/20 pt-5 space-y-3">
                      <p className="text-xs font-semibold text-[#1D4B47]">{isTa ? 'உறவினர் வாழ்த்துகள்' : 'Family Wishes'}</p>
                      {publicWishes.slice(0, 3).map((w) => (
                        <p key={w.id} className="text-xs italic opacity-85">“{w.message}” — <strong>{w.guestName}</strong></p>
                      ))}
                    </div>
                  )}
                </div>
                <SafeImage src={TILE_PHOTO} alt="Handmade Karaikudi Athangudi tiles" className="aspect-square w-full border-4 border-[#1D4B47] object-cover" />
              </div>
            )}

            {activeTile === 'families' && (
              <div className="grid gap-8 sm:grid-cols-2">
                <div className="border-2 border-[#1D4B47] bg-[#F4ECDA]/55 p-7 text-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1D4B47]">{isTa ? 'மணமகன்' : 'Groom'}</p>
                  <h2 className="font-editorial mt-2 text-4xl font-semibold text-[#8E3B2E]">{content.groomName}</h2>
                  <p className="mt-3 text-sm opacity-80">{content.groomParents}</p>
                </div>
                <div className="border-2 border-[#8E3B2E] bg-[#F4ECDA]/55 p-7 text-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8E3B2E]">{isTa ? 'மணமகள்' : 'Bride'}</p>
                  <h2 className="font-editorial mt-2 text-4xl font-semibold text-[#1D4B47]">{content.brideName}</h2>
                  <p className="mt-3 text-sm opacity-80">{content.brideParents}</p>
                </div>
              </div>
            )}

            {activeTile === 'muhurtham' && (
              <div className="mx-auto max-w-xl border-4 border-double border-[#B87E29] bg-[#FAF5E8] p-8 text-center">
                <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#B87E29]">
                  {isTa ? 'சுப முகூர்த்த நேரம்' : 'Auspicious Muhurtham'}
                </p>
                <p className="font-editorial mt-4 text-5xl font-bold text-[#8E3B2E]">{formatShortDate(content.weddingDate)}</p>
                <p className="mt-2 text-lg font-semibold text-[#1D4B47]">{content.weddingTime}</p>
                {content.muhurthamNote && <p className="mt-3 text-sm italic opacity-80">{content.muhurthamNote}</p>}
                <div className="mt-6 border-t border-[#B87E29]/35 pt-5">
                  <p className="text-sm font-semibold">{content.venueName}</p>
                  <p className="mt-1 text-xs opacity-75">{content.venueAddress}</p>
                  <a href={content.venueMapsUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 bg-[#1D4B47] px-5 py-2.5 text-xs font-medium text-white">
                    <MapPin className="h-3.5 w-3.5" /> Open Directions
                  </a>
                </div>
              </div>
            )}

            {activeTile === 'events' && (
              <div className="grid gap-5 md:grid-cols-3">
                {content.events.map((ev, i) => (
                  <div key={ev.id} className="border-2 p-5" style={{ borderColor: i % 2 === 0 ? '#8E3B2E' : '#1D4B47' }}>
                    <p className="tabular-nums text-[11px] font-bold text-[#B87E29]">{formatShortDate(ev.date)} · {ev.startTime}</p>
                    <h3 className="font-editorial mt-2 text-2xl font-semibold">{isTa && ev.tamilTitle ? ev.tamilTitle : ev.title}</h3>
                    <p className="mt-2 text-xs font-medium">{ev.venue}</p>
                    <p className="mt-1.5 text-xs opacity-75">{ev.description}</p>
                    {ev.mapsUrl && (
                      <a href={ev.mapsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1D4B47] underline">
                        <MapPin className="h-3 w-3" /> Map
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeTile === 'gallery' && (
              <div className="grid gap-5 sm:grid-cols-2">
                {content.photos.map((p) => (
                  <figure key={p.id} className="border-4 border-[#1D4B47]/40 bg-[#F4ECDA] p-2">
                    <SafeImage src={p.url} alt={p.altText} className="aspect-[4/3] w-full object-cover" />
                    {p.caption && <figcaption className="mt-2 text-center text-xs italic opacity-75">{p.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}

            {activeTile === 'rsvp' && (
              rsvp.submitted ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center border-2 border-[#1D4B47] text-[#1D4B47]">
                    <Check className="h-6 w-6" />
                  </div>
                  <h3 className="font-editorial mt-4 text-3xl text-[#8E3B2E]">
                    {isTa ? 'தங்கள் வருகை உறுதிசெய்யப்பட்டது' : 'Your Response Is Recorded'}
                  </h3>
                  <p className="mt-2 text-sm opacity-75">Thank you for joining our Karaikudi courtyard celebration.</p>
                </div>
              ) : (
                <form onSubmit={rsvp.submit} className="mx-auto max-w-xl space-y-4">
                  <h3 className="font-editorial text-center text-3xl font-semibold text-[#1D4B47]">
                    {isTa ? 'வருகையைப் பதிவு செய்யவும்' : 'Inscribe Your Attendance Tile'}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      value={rsvp.guestName}
                      onChange={(e) => rsvp.setGuestName(e.target.value)}
                      placeholder="Full Name *"
                      className="border-2 border-[#1D4B47]/35 bg-[#FAF5E8] px-3.5 py-2.5 text-sm focus:border-[#8E3B2E] focus:outline-none"
                    />
                    <input
                      value={rsvp.phone}
                      onChange={(e) => rsvp.setPhone(e.target.value)}
                      placeholder="Phone (optional)"
                      className="border-2 border-[#1D4B47]/35 bg-[#FAF5E8] px-3.5 py-2.5 text-sm focus:border-[#8E3B2E] focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-3">
                    {(['attending', 'declined'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => rsvp.setStatus(st)}
                        className="flex-1 cursor-pointer border-2 py-2.5 text-xs font-semibold uppercase"
                        style={{
                          borderColor: rsvp.status === st ? '#8E3B2E' : 'rgba(29,75,71,0.25)',
                          backgroundColor: rsvp.status === st ? '#8E3B2E' : 'transparent',
                          color: rsvp.status === st ? '#FFFDF7' : '#2B1F17',
                        }}
                      >
                        {st === 'attending' ? 'Will Attend' : 'Unable to Attend'}
                      </button>
                    ))}
                  </div>
                  {rsvp.status === 'attending' && (
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={rsvp.guestCount}
                      onChange={(e) => rsvp.setGuestCount(Number(e.target.value) || 1)}
                      className="w-full border-2 border-[#1D4B47]/35 bg-[#FAF5E8] px-3.5 py-2.5 text-sm"
                      placeholder="Number of guests"
                    />
                  )}
                  <textarea
                    rows={3}
                    value={rsvp.message}
                    onChange={(e) => rsvp.setMessage(e.target.value)}
                    placeholder="Write your blessings..."
                    className="w-full border-2 border-[#1D4B47]/35 bg-[#FAF5E8] px-3.5 py-2.5 text-sm focus:border-[#8E3B2E] focus:outline-none"
                  />
                  {rsvp.error && <p className="text-xs text-red-700">{rsvp.error}</p>}
                  <button
                    type="submit"
                    disabled={rsvp.submitting}
                    className="w-full cursor-pointer bg-[#1D4B47] py-3 text-xs font-semibold tracking-[0.2em] uppercase text-[#FAF5E8]"
                  >
                    {rsvp.submitting ? 'Saving...' : 'Confirm Attendance'}
                  </button>
                </form>
              )
            )}
          </section>
        )}

        {/* Unique Tile Courtyard Footer */}
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-2 border-[#8E3B2E]/35 pt-5 text-xs">
          <span className="font-semibold text-[#8E3B2E]">{content.hashtag || content.monogram} · Karaikudi</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[#1D4B47]/40 px-3 py-1.5 text-xs font-medium text-[#1D4B47]"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Link Copied' : 'Copy Invite Link'}
          </button>
        </footer>
      </div>
    </div>
  );
}
