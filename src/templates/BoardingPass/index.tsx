import { useState } from 'react';
import { Plane, MapPin } from 'lucide-react';
import { getLocaleStrings } from '../../config/i18n.ts';
import { SafeImage } from '../../components/SafeImage.tsx';
import { formatReadableDate, formatShortDate } from '../../utils/format.ts';
import {
  CountdownBlock,
  MusicToggle,
  RsvpBlock,
  ShareStrip,
  VenueMapLink,
} from '../shared/InvitationSections.tsx';
import { OpeningExperience } from '../shared/OpeningExperience.tsx';
import { ScratchRevealCard } from '../shared/ScratchRevealCard.tsx';
import type { TemplateRenderProps } from '../shared/types.ts';

const COAST_HERO = '/src/assets/images/tpl_destination_coast_1798385194298.jpg';

export default function BoardingPassTemplate({
  content,
  theme,
  language,
  publicWishes = [],
  invitationSlug,
  mode,
  skipOpening = false,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [opened, setOpened] = useState(skipOpening || mode === 'editor');
  const [activeGate, setActiveGate] = useState(0);
  const t = getLocaleStrings(language);

  const navy = '#13263E';
  const brass = '#B9935A';
  const sky = '#F4F6F9';
  const firstGroom = content.groomName.split(' ')[0];
  const firstBride = content.brideName.split(' ')[0];
  const activeEvent = content.events[activeGate] || content.events[0];

  const cityCode = (content.venueAddress.split(',').pop() || 'MAA')
    .replace(/[^A-Za-z]/g, '')
    .slice(0, 3)
    .toUpperCase() || 'MAA';

  return (
    <div className="relative min-h-screen w-full overflow-x-clip" style={{ backgroundColor: sky, color: navy }}>
      {mode !== 'editor' && (
        <OpeningExperience
          isOpen={opened}
          onOpen={() => setOpened(true)}
          style="envelope"
          monogram={content.monogram}
          brideName={content.brideName}
          groomName={content.groomName}
          weddingDate={content.weddingDate}
          language={language}
          theme={{ ...theme, backgroundColor: navy, textColor: '#F4F6F9', accentColor: brass }}
          artworkUrl={COAST_HERO}
          embedded={mode === 'preview'}
        />
      )}

      {/* Full-bleed coastal banner header */}
      <section className="relative h-[46vh] min-h-[340px] w-full overflow-hidden">
        <SafeImage
          src={COAST_HERO}
          alt="Destination coastal wedding terrace at sunset"
          className="animate-ken-burns h-full w-full object-cover"
        />
        <div
          className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white"
          style={{
            background: 'linear-gradient(180deg, rgba(19,38,62,0.45) 0%, rgba(19,38,62,0.72) 100%)',
          }}
        >
          <p className="text-[11px] font-medium tracking-[0.28em] uppercase text-[#E6CFA0]">
            {language === 'ta' ? 'பயணத் திருமண அழைப்பிதழ்' : 'First Class Destination Wedding'}
          </p>
          <h1 className="font-editorial mt-3 text-4xl font-medium sm:text-6xl">
            {firstGroom} & {firstBride}
          </h1>
          <p className="mt-2 text-sm text-white/85">{formatReadableDate(content.weddingDate)} · {content.venueName}</p>
        </div>
      </section>

      {/* Main Perforated Boarding Pass Card */}
      <main className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
        <div className="relative z-10 -mt-14 overflow-hidden border border-[#13263E]/15 bg-white shadow-sm">
          <div className="grid md:grid-cols-12">
            {/* Left Ticket Body */}
            <div className="p-6 sm:p-8 md:col-span-8">
              <div className="flex items-center justify-between border-b border-[#13263E]/12 pb-4">
                <div>
                  <p className="text-[10px] tracking-[0.22em] uppercase text-[#13263E]/55">Passenger</p>
                  <p className="mt-0.5 text-sm font-semibold">{language === 'ta' ? 'அன்புள்ள விருந்தினர்கள்' : 'Distinguished Guest'}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] tracking-[0.22em] uppercase text-[#13263E]/55">Flight</p>
                  <p className="tabular-nums mt-0.5 font-mono text-sm font-semibold" style={{ color: brass }}>
                    {(firstGroom[0] || 'O')}{(firstBride[0] || 'W')}-{content.weddingDate.slice(0, 4)}
                  </p>
                </div>
              </div>

              {/* Departure -> Destination Route Graphic */}
              <div className="my-7 grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-center">
                <div>
                  <p className="font-editorial text-4xl font-semibold sm:text-5xl">LOVE</p>
                  <p className="mt-1 text-[11px] text-[#13263E]/60">{content.blessingLine.slice(0, 26)}</p>
                </div>
                <div className="flex flex-col items-center">
                  <Plane className="h-5 w-5" style={{ color: brass }} />
                  <div className="mt-1 h-px w-16 border-t border-dashed border-[#13263E]/35" />
                </div>
                <div>
                  <p className="font-editorial text-4xl font-semibold sm:text-5xl">{cityCode}</p>
                  <p className="mt-1 text-[11px] text-[#13263E]/60 truncate max-w-[140px] mx-auto">{content.venueName}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-[#13263E]/12 pt-4 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-[10px] uppercase text-[#13263E]/50">Date</p>
                  <p className="tabular-nums mt-0.5 font-semibold">{formatShortDate(content.weddingDate)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-[#13263E]/50">Boarding</p>
                  <p className="mt-0.5 font-semibold">{content.weddingTime.split('–')[0]?.trim()}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-[#13263E]/50">Class</p>
                  <p className="mt-0.5 font-semibold">Forever</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-[#13263E]/50">Seat</p>
                  <p className="mt-0.5 font-semibold">Front Row</p>
                </div>
              </div>
            </div>

            {/* Right Perforated Stub */}
            <div className="flex flex-col justify-between border-t-2 border-dashed border-[#13263E]/25 bg-[#13263E] p-6 text-[#F4F6F9] md:col-span-4 md:border-l-2 md:border-t-0">
              <div>
                <p className="text-[10px] tracking-[0.24em] uppercase" style={{ color: brass }}>
                  Boarding Stub
                </p>
                <p className="font-editorial mt-2 text-2xl">{content.groomName}</p>
                <p className="text-xs opacity-60">&</p>
                <p className="font-editorial text-2xl">{content.brideName}</p>
              </div>

              {/* Decorative Barcode SVG */}
              <div className="mt-6">
                <svg viewBox="0 0 180 42" className="h-10 w-full" aria-hidden="true">
                  {[0, 4, 10, 14, 18, 26, 30, 34, 42, 46, 52, 56, 62, 70, 74, 80, 84, 92, 96, 102, 108, 114, 122, 126, 134, 138, 144, 152, 156, 162, 168, 174].map((x, i) => (
                    <rect key={x} x={x} y="0" width={i % 3 === 0 ? 3 : 1.5} height="42" fill="#F4F6F9" opacity={0.9} />
                  ))}
                </svg>
                <p className="tabular-nums mt-1.5 text-center font-mono text-[10px] tracking-[0.22em] opacity-70">
                  {content.weddingDate.replaceAll('-', '')} · {content.monogram.replace(/\s+/g, '')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Welcome Message + Scratch Foil Reveal */}
        <section className="mt-12 grid items-center gap-8 md:grid-cols-2">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase" style={{ color: brass }}>
              Pre-Flight Note
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-medium">{content.greetingHeading}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#13263E]/78">{content.invitationMessage}</p>
            <div className="mt-5 grid gap-3 border-t border-[#13263E]/12 pt-4 text-xs sm:grid-cols-2">
              <div>
                <p className="uppercase tracking-[0.14em] text-[#13263E]/55">{t.sonOf}</p>
                <p className="mt-1 font-medium">{content.groomParents}</p>
              </div>
              <div>
                <p className="uppercase tracking-[0.14em] text-[#13263E]/55">{t.daughterOf}</p>
                <p className="mt-1 font-medium">{content.brideParents}</p>
              </div>
            </div>
          </div>
          <ScratchRevealCard
            groomName={content.groomName}
            brideName={content.brideName}
            weddingDate={content.weddingDate}
            weddingTime={content.weddingTime}
            accent={navy}
            backgroundColor="#FFFFFF"
            textColor={navy}
            headingFont="cormorant"
            foilStyle="silver"
            label="Scratch your boarding pass to reveal the date"
          />
        </section>

        {/* Interactive Terminal Gate Itinerary Tabs */}
        {activeEvent && (
          <section className="mt-14 border border-[#13263E]/12 bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-4 border-b border-[#13263E]/12 pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-medium tracking-[0.22em] uppercase" style={{ color: brass }}>
                  Terminal Itinerary
                </p>
                <h2 className="font-editorial mt-1 text-3xl">{t.scheduleHeading}</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {content.events.map((ev, idx) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setActiveGate(idx)}
                    className={`cursor-pointer border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                      idx === activeGate
                        ? 'border-[#13263E] bg-[#13263E] text-white'
                        : 'border-[#13263E]/20 bg-transparent text-[#13263E]/75 hover:border-[#13263E]'
                    }`}
                  >
                    Gate 0{idx + 1} · {formatShortDate(ev.date)}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-12 md:items-center">
              <div className="md:col-span-8">
                <p className="tabular-nums font-mono text-xs uppercase" style={{ color: brass }}>
                  {formatReadableDate(activeEvent.date)} · {activeEvent.startTime}
                </p>
                <h3 className="font-editorial mt-2 text-3xl font-medium">
                  {language === 'ta' && activeEvent.tamilTitle ? activeEvent.tamilTitle : activeEvent.title}
                </h3>
                <p className="mt-2 flex items-center gap-1.5 text-sm font-medium">
                  <MapPin className="h-4 w-4" style={{ color: brass }} />
                  {activeEvent.venue} — {activeEvent.address}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#13263E]/75">{activeEvent.description}</p>
              </div>
              <div className="border-t border-[#13263E]/12 pt-4 md:col-span-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#13263E]/55">{t.dressCode}</p>
                <p className="mt-1 text-sm font-semibold">{activeEvent.dressCode || 'Resort Formal / Festive Silk'}</p>
                <VenueMapLink url={activeEvent.mapsUrl} label={t.getDirections} accent={brass} textColor={navy} />
              </div>
            </div>
          </section>
        )}

        {/* Countdown */}
        {content.showCountdown && (
          <section className="mt-12">
            <CountdownBlock
              weddingDate={content.weddingDate}
              language={language}
              accent={navy}
              textColor={navy}
              surfaceBorder="rgba(19,38,62,0.22)"
              headingClass="font-editorial"
            />
          </section>
        )}

        {/* Gallery Postcards */}
        {content.photos.length > 0 && (
          <section className="mt-12 grid gap-5 sm:grid-cols-2">
            {content.photos.map((p) => (
              <figure key={p.id} className="border border-[#13263E]/12 bg-white p-2.5">
                <SafeImage src={p.url} alt={p.altText} className="aspect-[16/10] w-full object-cover" />
                {p.caption && <figcaption className="mt-2 text-xs text-[#13263E]/65">{p.caption}</figcaption>}
              </figure>
            ))}
          </section>
        )}

        {/* Check-In RSVP */}
        {content.allowRsvp && (
          <section className="mt-12 border border-[#13263E]/15 bg-white p-6 sm:p-10">
            <p className="mb-3 text-center font-mono text-[11px] tracking-[0.22em] uppercase" style={{ color: brass }}>
              Online Check-In · Confirm Your Seat
            </p>
            <RsvpBlock
              content={content}
              language={language}
              theme={{ ...theme, backgroundColor: '#FFFFFF', textColor: navy, accentColor: navy }}
              invitationSlug={invitationSlug}
              mode={mode}
              headingClass="font-editorial"
              onRsvpSubmitted={onRsvpSubmitted}
            />
          </section>
        )}

        {publicWishes.length > 0 && (
          <section className="mt-12 grid gap-4 sm:grid-cols-2">
            {publicWishes.map((w) => (
              <div key={w.id} className="border border-[#13263E]/12 bg-white p-5">
                <p className="text-sm italic text-[#13263E]/85">“{w.message}”</p>
                <p className="mt-2 text-xs font-semibold" style={{ color: brass }}>— {w.guestName}</p>
              </div>
            ))}
          </section>
        )}

        <footer className="mt-12 border-t border-[#13263E]/15 pt-8 text-center">
          {mode !== 'editor' && (
            <ShareStrip slug={invitationSlug} content={content} language={language} accent={brass} textColor={navy} />
          )}
          <p className="mt-6 text-xs text-[#13263E]/55">{t.madeWith}</p>
        </footer>
      </main>

      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={navy} bg={sky} />}
    </div>
  );
}
