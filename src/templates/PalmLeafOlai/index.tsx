import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getLocaleStrings } from '../../config/i18n.ts';
import { formatReadableDate, formatShortDate } from '../../utils/format.ts';
import {
  MusicToggle,
  RsvpBlock,
  ShareStrip,
  VenueMapLink,
} from '../shared/InvitationSections.tsx';
import { AmbientMotionLayer } from '../shared/AmbientMotionLayer.tsx';
import { OpeningExperience } from '../shared/OpeningExperience.tsx';
import { ScratchRevealCard } from '../shared/ScratchRevealCard.tsx';
import { TempleBlessingLamp } from '../shared/TempleBlessingLamp.tsx';
import type { TemplateRenderProps } from '../shared/types.ts';

const LEAVES = [
  { id: 'blessing', en: 'Leaf 01 · Blessing', ta: 'ஓலை 1 · வாழ்த்து' },
  { id: 'couple', en: 'Leaf 02 · Families', ta: 'ஓலை 2 · குடும்பம்' },
  { id: 'schedule', en: 'Leaf 03 · Muhurtham', ta: 'ஓலை 3 · முகூர்த்தம்' },
  { id: 'lamp', en: 'Leaf 04 · Temple Lamp', ta: 'ஓலை 4 · திருவிளக்கு' },
  { id: 'rsvp', en: 'Leaf 05 · RSVP', ta: 'ஓலை 5 · பதில்' },
];

export default function PalmLeafOlaiTemplate({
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
  const [leafIndex, setLeafIndex] = useState(0);
  const t = getLocaleStrings(language);
  const isTa = language === 'ta';

  const bg = '#2D1C12';
  const leafBg = '#E9D3A3';
  const ink = '#3A2314';
  const vermilion = '#8F2D1E';
  const brass = '#D8B165';

  const activeLeaf = LEAVES[leafIndex];

  return (
    <div
      className="relative min-h-screen w-full overflow-x-clip font-tamil-script"
      style={{
        backgroundColor: bg,
        color: '#F5E7C6',
        backgroundImage:
          'radial-gradient(circle at 50% 0%, rgba(216,177,101,0.14), transparent 60%)',
      }}
    >
      <AmbientMotionLayer variant="gold-dust" active={opened} />

      {mode !== 'editor' && (
        <OpeningExperience
          isOpen={opened}
          onOpen={() => setOpened(true)}
          style="doors"
          monogram={content.monogram}
          brideName={content.brideName}
          groomName={content.groomName}
          weddingDate={content.weddingDate}
          language={language}
          theme={{ ...theme, backgroundColor: '#2B180F', textColor: '#F5E7C6', accentColor: brass }}
          embedded={mode === 'preview'}
        />
      )}

      <main className="relative z-10 mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-14">
        {/* Title Header */}
        <header className="text-center">
          <p className="text-[11px] tracking-[0.28em] uppercase" style={{ color: brass }}>
            {isTa ? 'பாரம்பரிய ஓலைச் சுவடி அழைப்பிதழ்' : 'Traditional Tamil Palm-Leaf Manuscript'}
          </p>
          <h1 className="font-editorial mt-3 text-4xl font-medium sm:text-5xl">
            {content.groomName} & {content.brideName}
          </h1>
          <p className="mt-2 text-xs opacity-75">{formatReadableDate(content.weddingDate)} · {content.venueName}</p>
        </header>

        {/* Interactive Manuscript Leaf Selector */}
        <nav
          aria-label="Palm leaf manuscript pages"
          className="mt-8 flex flex-wrap items-center justify-center gap-2"
        >
          {LEAVES.map((leaf, idx) => (
            <button
              key={leaf.id}
              type="button"
              onClick={() => setLeafIndex(idx)}
              className={`cursor-pointer border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                idx === leafIndex
                  ? 'border-[#D8B165] bg-[#D8B165] text-[#2D1C12]'
                  : 'border-[#D8B165]/30 bg-transparent text-[#F5E7C6]/80 hover:border-[#D8B165]/75'
              }`}
            >
              {isTa ? leaf.ta : leaf.en}
            </button>
          ))}
        </nav>

        {/* Bound Wooden-Rod Palm Leaf Stage */}
        <section className="relative mt-8">
          {/* Top & bottom antique wooden rods holding the palm leaves */}
          <div className="h-3.5 w-full rounded-full bg-gradient-to-b from-[#6B3E23] via-[#4A2916] to-[#261409] shadow-md" />

          <div
            className="relative my-3 rounded-[24px] border-2 px-6 py-10 shadow-2xl sm:px-14 sm:py-12"
            style={{
              backgroundColor: leafBg,
              color: ink,
              borderColor: '#A6834D',
              backgroundImage:
                'repeating-linear-gradient(180deg, rgba(130,90,40,0.06) 0px, rgba(130,90,40,0.06) 1px, transparent 1px, transparent 26px)',
            }}
          >
            {/* Traditional woven twine binding holes */}
            <div className="pointer-events-none absolute left-4 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-4 sm:flex">
              <span className="h-4 w-4 rounded-full border-2 border-[#6B3E23] bg-[#2D1C12]" />
              <span className="h-12 w-1 bg-[#8F2D1E]/75 rounded-full" />
            </div>
            <div className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-4 sm:flex">
              <span className="h-4 w-4 rounded-full border-2 border-[#6B3E23] bg-[#2D1C12]" />
              <span className="h-12 w-1 bg-[#8F2D1E]/75 rounded-full" />
            </div>

            <div className="mx-auto max-w-xl text-center">
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase" style={{ color: vermilion }}>
                {isTa ? activeLeaf.ta : activeLeaf.en}
              </p>

              {activeLeaf.id === 'blessing' && (
                <div className="mt-5">
                  <p className="text-sm font-semibold" style={{ color: vermilion }}>
                    {isTa ? 'வாழ்க வளமுடன் · சுபம்' : 'May This Union Flourish in Grace'}
                  </p>
                  <h2 className="font-editorial mt-3 text-3xl font-semibold sm:text-4xl">
                    {content.greetingHeading}
                  </h2>
                  <p className="mt-4 text-sm leading-[1.9]">{content.invitationMessage}</p>
                  <div className="mt-8">
                    <ScratchRevealCard
                      groomName={content.groomName}
                      brideName={content.brideName}
                      weddingDate={content.weddingDate}
                      weddingTime={content.weddingTime}
                      accent={vermilion}
                      backgroundColor="#F6E9C8"
                      textColor={ink}
                      headingFont="cormorant"
                      foilStyle="copper"
                      label={isTa ? 'மணமக்கள் பெயர்களைக் காண கீறவும்' : 'Scratch to reveal the inscribed names'}
                    />
                  </div>
                </div>
              )}

              {activeLeaf.id === 'couple' && (
                <div className="mt-6 grid gap-8 sm:grid-cols-2">
                  <div className="border-b border-[#6B3E23]/25 pb-5 sm:border-b-0 sm:border-r sm:pr-6">
                    <p className="text-xs font-semibold uppercase" style={{ color: vermilion }}>{t.sonOf}</p>
                    <h3 className="font-editorial mt-2 text-3xl font-semibold">{content.groomName}</h3>
                    <p className="mt-2 text-xs leading-relaxed opacity-85">{content.groomParents}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase" style={{ color: vermilion }}>{t.daughterOf}</p>
                    <h3 className="font-editorial mt-2 text-3xl font-semibold">{content.brideName}</h3>
                    <p className="mt-2 text-xs leading-relaxed opacity-85">{content.brideParents}</p>
                  </div>
                </div>
              )}

              {activeLeaf.id === 'schedule' && (
                <div className="mt-5 space-y-5 text-left">
                  {content.events.map((ev) => (
                    <div key={ev.id} className="border-b border-[#6B3E23]/25 pb-4 last:border-b-0">
                      <p className="tabular-nums text-[11px] font-semibold" style={{ color: vermilion }}>
                        {formatShortDate(ev.date)} · {ev.startTime}
                      </p>
                      <h3 className="font-editorial mt-1 text-2xl font-semibold">
                        {isTa && ev.tamilTitle ? ev.tamilTitle : ev.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium">{ev.venue} — {ev.address}</p>
                      <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent={vermilion} textColor={ink} />
                    </div>
                  ))}
                </div>
              )}

              {activeLeaf.id === 'lamp' && (
                <div className="mt-6">
                  <TempleBlessingLamp
                    coupleLabel={`${content.groomName.split(' ')[0]} & ${content.brideName.split(' ')[0]}`}
                    accent={vermilion}
                    textColor={ink}
                    tamil={isTa}
                  />
                  {publicWishes.length > 0 && (
                    <div className="mt-8 grid gap-3 border-t border-[#6B3E23]/25 pt-6 text-left">
                      {publicWishes.slice(0, 4).map((w) => (
                        <div key={w.id} className="border-b border-[#6B3E23]/15 pb-3 last:border-b-0">
                          <p className="text-xs italic">“{w.message}”</p>
                          <p className="mt-1 text-[11px] font-semibold" style={{ color: vermilion }}>— {w.guestName}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeLeaf.id === 'rsvp' && content.allowRsvp && (
                <div className="mt-4 text-left">
                  <RsvpBlock
                    content={content}
                    language={language}
                    theme={{ ...theme, backgroundColor: leafBg, textColor: ink, accentColor: vermilion }}
                    invitationSlug={invitationSlug}
                    mode={mode}
                    headingClass="font-editorial"
                    onRsvpSubmitted={onRsvpSubmitted}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="h-3.5 w-full rounded-full bg-gradient-to-b from-[#6B3E23] via-[#4A2916] to-[#261409] shadow-md" />

          {/* Prev / Next Leaf Controls */}
          <div className="mt-6 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={leafIndex === 0}
              onClick={() => setLeafIndex((i) => Math.max(0, i - 1))}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#D8B165]/40 px-4 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
              {isTa ? 'முந்தைய ஓலை' : 'Previous Leaf'}
            </button>
            <span className="tabular-nums text-xs opacity-70">
              {leafIndex + 1} / {LEAVES.length}
            </span>
            <button
              type="button"
              disabled={leafIndex === LEAVES.length - 1}
              onClick={() => setLeafIndex((i) => Math.min(LEAVES.length - 1, i + 1))}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#D8B165]/40 px-4 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-35"
            >
              {isTa ? 'அடுத்த ஓலை' : 'Next Leaf'}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        <footer className="mt-14 border-t border-[#D8B165]/25 pt-8 text-center">
          {mode !== 'editor' && (
            <ShareStrip slug={invitationSlug} content={content} language={language} accent={brass} textColor="#F5E7C6" />
          )}
          <p className="mt-6 text-xs opacity-55">{t.madeWith}</p>
        </footer>
      </main>

      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={brass} bg={bg} />}
    </div>
  );
}
