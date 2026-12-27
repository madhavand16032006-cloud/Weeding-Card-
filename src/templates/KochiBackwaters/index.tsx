import { useState } from 'react';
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
import { TempleBlessingLamp } from '../shared/TempleBlessingLamp.tsx';
import type { TemplateRenderProps } from '../shared/types.ts';

const BACKWATERS_PHOTO = '/src/assets/images/tpl_kochi_backwaters_1798385195016.jpg';

export default function KochiBackwatersTemplate({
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
  const t = getLocaleStrings(language);

  const lagoon = '#0D3439';
  const paper = '#F2F6F4';
  const copper = '#C98C4E';

  const firstGroom = content.groomName.split(' ')[0];
  const firstBride = content.brideName.split(' ')[0];

  return (
    <div className="relative min-h-screen w-full overflow-x-clip" style={{ backgroundColor: paper, color: '#142628' }}>
      {mode !== 'editor' && (
        <OpeningExperience
          isOpen={opened}
          onOpen={() => setOpened(true)}
          style="arch"
          monogram={content.monogram}
          brideName={content.brideName}
          groomName={content.groomName}
          weddingDate={content.weddingDate}
          language={language}
          theme={{ ...theme, backgroundColor: lagoon, textColor: '#F2F6F4', accentColor: copper }}
          artworkUrl={BACKWATERS_PHOTO}
          embedded={mode === 'preview'}
        />
      )}

      {/* 50/50 Asymmetric Split-Screen: Fixed Left Poster + Scrolling Right Story */}
      <div className="grid lg:grid-cols-12">
        {/* Left Sticky Backwaters Poster */}
        <aside className="relative h-[52vh] min-h-[380px] overflow-hidden lg:sticky lg:top-0 lg:col-span-5 lg:h-screen">
          <SafeImage
            src={BACKWATERS_PHOTO}
            alt="Twilight Kochi backwaters with brass lamps and houseboat"
            className="animate-ken-burns h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 flex flex-col justify-between p-8 text-[#F2F6F4] sm:p-10"
            style={{
              background:
                'linear-gradient(180deg, rgba(13,52,57,0.45) 0%, rgba(13,52,57,0.22) 48%, rgba(13,52,57,0.88) 100%)',
            }}
          >
            <p className="text-[11px] font-medium tracking-[0.26em] uppercase" style={{ color: '#F0CFA2' }}>
              {language === 'ta' ? 'காயல் நிலாத் திருமணம்' : 'Backwater Twilight Union'}
            </p>
            <div>
              <h1 className="font-editorial text-5xl font-medium leading-[1.02] sm:text-6xl">
                {firstGroom}
                <span className="block italic font-normal" style={{ color: '#F0CFA2' }}>
                  & {firstBride}
                </span>
              </h1>
              <div className="my-5 h-px w-16 bg-[#C98C4E]" />
              <p className="text-sm font-medium">{formatReadableDate(content.weddingDate)}</p>
              <p className="mt-1 text-xs opacity-80">{content.venueName}</p>
            </div>
          </div>
        </aside>

        {/* Right Scrollable Narrative */}
        <main className="px-6 py-12 sm:px-12 sm:py-16 lg:col-span-7">
          <section className="border-b border-[#0D3439]/15 pb-12">
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase" style={{ color: copper }}>
              {content.blessingLine}
            </p>
            <h2 className="font-editorial mt-3 text-4xl font-medium" style={{ color: lagoon }}>
              {content.greetingHeading}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-[1.85] text-[#142628]/80">
              {content.invitationMessage}
            </p>

            <div className="mt-8 grid gap-6 border-t border-[#0D3439]/12 pt-6 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em]" style={{ color: copper }}>{t.sonOf}</p>
                <h3 className="font-editorial mt-1 text-2xl font-semibold" style={{ color: lagoon }}>{content.groomName}</h3>
                <p className="mt-1 text-xs text-[#142628]/70">{content.groomParents}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em]" style={{ color: copper }}>{t.daughterOf}</p>
                <h3 className="font-editorial mt-1 text-2xl font-semibold" style={{ color: lagoon }}>{content.brideName}</h3>
                <p className="mt-1 text-xs text-[#142628]/70">{content.brideParents}</p>
              </div>
            </div>
          </section>

          <section className="grid items-center gap-8 border-b border-[#0D3439]/15 py-12 sm:grid-cols-2">
            <ScratchRevealCard
              groomName={content.groomName}
              brideName={content.brideName}
              weddingDate={content.weddingDate}
              weddingTime={content.weddingTime}
              accent={lagoon}
              backgroundColor="#FFFFFF"
              textColor={lagoon}
              headingFont="cormorant"
              foilStyle="copper"
              label="Scratch water-gold foil to reveal"
            />
            <TempleBlessingLamp
              coupleLabel={`${firstGroom} & ${firstBride}`}
              accent={copper}
              textColor="#142628"
              tamil={language === 'ta'}
            />
          </section>

          {/* Celebrations */}
          <section className="border-b border-[#0D3439]/15 py-12">
            <h2 className="font-editorial text-3xl font-medium" style={{ color: lagoon }}>
              {t.scheduleHeading}
            </h2>
            <div className="mt-6 space-y-5">
              {content.events.map((ev) => (
                <div key={ev.id} className="border border-[#0D3439]/12 bg-white p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-editorial text-2xl font-semibold" style={{ color: lagoon }}>
                      {language === 'ta' && ev.tamilTitle ? ev.tamilTitle : ev.title}
                    </h3>
                    <span className="tabular-nums text-xs font-medium" style={{ color: copper }}>
                      {formatShortDate(ev.date)} · {ev.startTime}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium">{ev.venue}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#142628]/70">{ev.description}</p>
                  <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent={copper} textColor={lagoon} />
                </div>
              ))}
            </div>
          </section>

          {content.showCountdown && (
            <section className="border-b border-[#0D3439]/15 py-12">
              <CountdownBlock
                weddingDate={content.weddingDate}
                language={language}
                accent={lagoon}
                textColor={lagoon}
                surfaceBorder="rgba(13,52,57,0.2)"
                headingClass="font-editorial"
              />
            </section>
          )}

          {content.photos.length > 0 && (
            <section className="border-b border-[#0D3439]/15 py-12">
              <div className="grid gap-4 sm:grid-cols-2">
                {content.photos.map((p) => (
                  <SafeImage key={p.id} src={p.url} alt={p.altText} className="aspect-[4/3] w-full object-cover" />
                ))}
              </div>
            </section>
          )}

          {content.allowRsvp && (
            <section className="py-12">
              <div className="border border-[#0D3439]/15 bg-white p-6 sm:p-10">
                <RsvpBlock
                  content={content}
                  language={language}
                  theme={{ ...theme, backgroundColor: '#FFFFFF', textColor: '#142628', accentColor: lagoon }}
                  invitationSlug={invitationSlug}
                  mode={mode}
                  headingClass="font-editorial"
                  onRsvpSubmitted={onRsvpSubmitted}
                />
              </div>
            </section>
          )}

          {publicWishes.length > 0 && (
            <section className="border-t border-[#0D3439]/15 py-10 grid gap-4 sm:grid-cols-2">
              {publicWishes.map((w) => (
                <div key={w.id} className="bg-white border border-[#0D3439]/10 p-5">
                  <p className="text-sm italic">“{w.message}”</p>
                  <p className="mt-2 text-xs font-medium" style={{ color: copper }}>— {w.guestName}</p>
                </div>
              ))}
            </section>
          )}

          <footer className="border-t border-[#0D3439]/15 pt-8 text-center">
            {mode !== 'editor' && (
              <ShareStrip slug={invitationSlug} content={content} language={language} accent={copper} textColor={lagoon} />
            )}
            <p className="mt-6 text-xs text-[#142628]/55">{t.madeWith}</p>
          </footer>
        </main>
      </div>

      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={copper} bg={lagoon} />}
    </div>
  );
}
