import { useState } from 'react';
import { Disc3, Pause, Play } from 'lucide-react';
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

export default function VinylSangeetTemplate({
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
  const [spinning, setSpinning] = useState(true);
  const [side, setSide] = useState<'A' | 'B'>('A');
  const t = getLocaleStrings(language);

  const bg = '#1E1820';
  const sleeve = '#F5EEE2';
  const amber = '#E2A25D';
  const ink = '#1E1820';

  const firstGroom = content.groomName.split(' ')[0];
  const firstBride = content.brideName.split(' ')[0];

  return (
    <div className="relative min-h-screen w-full overflow-x-clip" style={{ backgroundColor: bg, color: sleeve }}>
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
          theme={{ ...theme, backgroundColor: bg, textColor: sleeve, accentColor: amber }}
          embedded={mode === 'preview'}
        />
      )}

      <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        {/* Gatefold Album Cover Hero + Interactive Spinning Vinyl LP */}
        <section className="grid items-center gap-10 lg:grid-cols-12">
          {/* Album Jacket Left */}
          <div
            className="relative z-10 border border-[#E2A25D]/35 p-8 sm:p-10 lg:col-span-6"
            style={{ backgroundColor: sleeve, color: ink }}
          >
            <p className="font-mono text-[10px] font-medium tracking-[0.26em] uppercase" style={{ color: '#9A5B25' }}>
              Limited Pressing · LP {content.weddingDate.slice(0, 4)}
            </p>
            <h1 className="font-playfair-script mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
              {firstGroom} & {firstBride}
            </h1>
            <p className="mt-2 font-editorial text-xl italic text-[#5C4940]">
              The Greatest Love Duet
            </p>
            {content.couplePhotoUrl && (
              <div className="mt-6 aspect-[4/3] overflow-hidden border border-[#1E1820]/15">
                <SafeImage
                  src={content.couplePhotoUrl}
                  alt={`${firstGroom} and ${firstBride}`}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#1E1820]/15 pt-4 text-xs">
              <span className="font-medium">{formatReadableDate(content.weddingDate)}</span>
              <span className="opacity-70">{content.venueName}</span>
            </div>
          </div>

          {/* Interactive Spinning Vinyl Record Right */}
          <div className="flex flex-col items-center justify-center lg:col-span-6">
            <button
              type="button"
              onClick={() => setSpinning((s) => !s)}
              className="group relative flex h-72 w-72 cursor-pointer items-center justify-center rounded-full shadow-2xl transition-transform hover:scale-[1.02] sm:h-80 sm:w-80"
              aria-label={spinning ? 'Pause spinning vinyl record' : 'Spin vinyl record'}
              style={{
                background:
                  'repeating-radial-gradient(circle, #111013 0px, #111013 3px, #1C1921 4px, #111013 6px)',
              }}
            >
              {/* Spinning grooves & center label */}
              <div
                className={`flex h-full w-full items-center justify-center rounded-full ${
                  spinning ? 'animate-vinyl-spin' : ''
                }`}
              >
                <div
                  className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 border-[#111013] p-2 text-center"
                  style={{ backgroundColor: amber, color: ink }}
                >
                  <span className="text-[8px] font-bold tracking-[0.2em] uppercase">Side {side}</span>
                  <span className="font-editorial text-lg font-bold leading-none">{content.monogram}</span>
                  <span className="mt-1 tabular-nums font-mono text-[8px]">{content.weddingDate.slice(0, 4)}</span>
                  <span className="mt-1.5 h-3 w-3 rounded-full bg-[#1E1820]" />
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSpinning((s) => !s)}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 border border-[#E2A25D]/50 px-4 py-2 text-xs font-medium"
              style={{ color: amber }}
            >
              {spinning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {spinning ? 'Pause Record' : 'Spin Record'}
            </button>
          </div>
        </section>

        {/* Interactive A-Side / B-Side Tracklist Switcher */}
        <section className="mt-16 border border-[#E2A25D]/25 bg-[#261F28] p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2A25D]/20 pb-5">
            <div className="flex items-center gap-2.5">
              <Disc3 className="h-5 w-5" style={{ color: amber }} />
              <h2 className="font-playfair-script text-3xl font-medium">Tracklist & Liner Notes</h2>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSide('A')}
                className={`cursor-pointer border px-4 py-2 text-xs font-medium whitespace-nowrap ${
                  side === 'A'
                    ? 'border-[#E2A25D] bg-[#E2A25D] text-[#1E1820]'
                    : 'border-[#E2A25D]/30 text-[#F5EEE2]/80'
                }`}
              >
                Side A · Events
              </button>
              <button
                type="button"
                onClick={() => setSide('B')}
                className={`cursor-pointer border px-4 py-2 text-xs font-medium whitespace-nowrap ${
                  side === 'B'
                    ? 'border-[#E2A25D] bg-[#E2A25D] text-[#1E1820]'
                    : 'border-[#E2A25D]/30 text-[#F5EEE2]/80'
                }`}
              >
                Side B · Our Story
              </button>
            </div>
          </div>

          {side === 'A' ? (
            <div className="mt-4 divide-y divide-[#E2A25D]/15">
              {content.events.map((ev, idx) => (
                <div key={ev.id} className="grid gap-3 py-5 sm:grid-cols-[50px_1fr_auto] sm:items-center">
                  <span className="tabular-nums font-mono text-sm" style={{ color: amber }}>
                    A{idx + 1}
                  </span>
                  <div>
                    <h3 className="font-editorial text-2xl font-medium">
                      {language === 'ta' && ev.tamilTitle ? ev.tamilTitle : ev.title}
                    </h3>
                    <p className="mt-0.5 text-xs opacity-75">
                      {formatShortDate(ev.date)} · {ev.startTime} · {ev.venue}
                    </p>
                  </div>
                  <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent={amber} textColor={sleeve} />
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#E2A25D]/15">
              {content.milestones.map((m, idx) => (
                <div key={m.id} className="grid gap-3 py-5 sm:grid-cols-[50px_1fr_80px] sm:items-center">
                  <span className="tabular-nums font-mono text-sm" style={{ color: amber }}>
                    B{idx + 1}
                  </span>
                  <div>
                    <h3 className="font-editorial text-2xl font-medium">{m.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed opacity-75">{m.description}</p>
                  </div>
                  <span className="tabular-nums font-mono text-xs opacity-60 sm:text-right">{m.year}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Liner Notes & Scratch Foil Sleeve */}
        <section className="mt-14 grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="font-mono text-[10px] tracking-[0.26em] uppercase" style={{ color: amber }}>
              Sleeve Note
            </p>
            <h2 className="font-playfair-script mt-2 text-3xl">{content.greetingHeading}</h2>
            <p className="mt-3 text-sm leading-relaxed opacity-80">{content.invitationMessage}</p>
            <div className="mt-6 grid gap-4 border-t border-[#E2A25D]/20 pt-5 text-xs sm:grid-cols-2">
              <div>
                <p className="opacity-55">{t.sonOf}</p>
                <p className="mt-1 font-medium">{content.groomParents}</p>
              </div>
              <div>
                <p className="opacity-55">{t.daughterOf}</p>
                <p className="mt-1 font-medium">{content.brideParents}</p>
              </div>
            </div>
          </div>
          <ScratchRevealCard
            groomName={content.groomName}
            brideName={content.brideName}
            weddingDate={content.weddingDate}
            weddingTime={content.weddingTime}
            accent={amber}
            backgroundColor="#261F28"
            textColor={sleeve}
            headingFont="playfair"
            foilStyle="gold"
            label="Scratch the gold label to reveal the release date"
          />
        </section>

        {content.showCountdown && (
          <section className="mt-14">
            <CountdownBlock
              weddingDate={content.weddingDate}
              language={language}
              accent={amber}
              textColor={sleeve}
              surfaceBorder="rgba(226,162,93,0.35)"
              headingClass="font-playfair-script"
            />
          </section>
        )}

        {/* Concert Pass RSVP */}
        {content.allowRsvp && (
          <section
            className="mt-14 border border-[#E2A25D]/35 p-6 sm:p-10"
            style={{ backgroundColor: sleeve, color: ink }}
          >
            <p className="mb-3 text-center font-mono text-[10px] font-semibold tracking-[0.26em] uppercase" style={{ color: '#9A5B25' }}>
              Guestlist Pass · RSVP
            </p>
            <RsvpBlock
              content={content}
              language={language}
              theme={{ ...theme, backgroundColor: sleeve, textColor: ink, accentColor: '#9A5B25' }}
              invitationSlug={invitationSlug}
              mode={mode}
              headingClass="font-playfair-script"
              onRsvpSubmitted={onRsvpSubmitted}
            />
          </section>
        )}

        {publicWishes.length > 0 && (
          <section className="mt-14 grid gap-4 sm:grid-cols-2">
            {publicWishes.map((w) => (
              <div key={w.id} className="border border-[#E2A25D]/25 bg-[#261F28] p-5">
                <p className="text-sm italic opacity-90">“{w.message}”</p>
                <p className="mt-2 text-xs" style={{ color: amber }}>— {w.guestName}</p>
              </div>
            ))}
          </section>
        )}

        <footer className="mt-14 border-t border-[#E2A25D]/20 pt-8 text-center">
          {mode !== 'editor' && (
            <ShareStrip slug={invitationSlug} content={content} language={language} accent={amber} textColor={sleeve} />
          )}
          <p className="mt-6 text-xs opacity-50">{t.madeWith}</p>
        </footer>
      </main>

      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={amber} bg={bg} />}
    </div>
  );
}
