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
import type { TemplateRenderProps } from '../shared/types.ts';

const MAGAZINE_COVER = '/src/assets/images/tpl_magazine_editorial_1798385195278.jpg';

type MagTab = 'cover' | 'couple' | 'schedule' | 'gallery' | 'rsvp';

const TABS: Array<{ id: MagTab; label: string }> = [
  { id: 'cover', label: '01. Cover' },
  { id: 'couple', label: '02. The Couple' },
  { id: 'schedule', label: '03. Itinerary' },
  { id: 'gallery', label: '04. Lookbook' },
  { id: 'rsvp', label: '05. RSVP' },
];

export default function MagazineIssueTemplate({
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
  const [activeTab, setActiveTab] = useState<MagTab>('cover');
  const t = getLocaleStrings(language);

  const ink = '#111111';
  const crimson = '#9E2A2B';
  const firstGroom = content.groomName.split(' ')[0];
  const firstBride = content.brideName.split(' ')[0];

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-white text-[#111111]">
      {mode !== 'editor' && (
        <OpeningExperience
          isOpen={opened}
          onOpen={() => setOpened(true)}
          style="editorial"
          monogram={content.monogram}
          brideName={content.brideName}
          groomName={content.groomName}
          weddingDate={content.weddingDate}
          language={language}
          theme={{ ...theme, backgroundColor: '#FFFFFF', textColor: ink, accentColor: crimson }}
          artworkUrl={MAGAZINE_COVER}
          embedded={mode === 'preview'}
        />
      )}

      {/* Magazine Top Masthead & Horizontal Issue Chapter Tabs */}
      <header className="sticky top-0 z-20 border-b border-[#111111]/12 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <span className="font-editorial text-xl font-semibold tracking-[0.26em] uppercase">
            Atelier
          </span>
          <nav className="flex flex-wrap items-center gap-1 sm:gap-2" aria-label="Magazine chapters">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#111111] text-white'
                    : 'text-[#111111]/65 hover:text-[#111111]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        {activeTab === 'cover' && (
          <section className="grid items-stretch gap-8 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-[11px] font-medium tracking-[0.26em] uppercase" style={{ color: crimson }}>
                  The Wedding Issue · {content.weddingDate.slice(0, 4)}
                </p>
                <h1 className="font-editorial mt-4 text-6xl font-medium leading-[0.94] tracking-tight sm:text-7xl lg:text-8xl">
                  {firstGroom}
                  <span className="block italic font-normal" style={{ color: crimson }}>
                    & {firstBride}
                  </span>
                </h1>
                <p className="mt-6 max-w-md text-sm leading-relaxed text-[#111111]/72">
                  {content.invitationMessage}
                </p>
              </div>
              <div className="mt-8 border-t border-[#111111]/12 pt-6">
                <p className="text-sm font-semibold">{formatReadableDate(content.weddingDate)}</p>
                <p className="mt-1 text-xs text-[#111111]/60">{content.venueName} · {content.weddingTime}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('schedule')}
                    className="cursor-pointer bg-[#111111] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#9E2A2B]"
                  >
                    Read Full Itinerary
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('rsvp')}
                    className="cursor-pointer border border-[#111111]/25 px-5 py-2.5 text-xs font-medium hover:border-[#111111]"
                  >
                    Confirm Attendance
                  </button>
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden border border-[#111111]/10 lg:col-span-6">
              <SafeImage
                src={MAGAZINE_COVER}
                alt="Minimalist editorial silk drapery with white jasmine and gold ring"
                className="h-full min-h-[420px] w-full object-cover"
              />
            </div>
          </section>
        )}

        {activeTab === 'couple' && (
          <section className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-7">
              <div>
                <p className="text-[11px] font-medium tracking-[0.22em] uppercase" style={{ color: crimson }}>
                  Feature Profile
                </p>
                <h2 className="font-editorial mt-2 text-5xl font-medium">{content.greetingHeading}</h2>
              </div>
              <div className="grid gap-6 border-y border-[#111111]/12 py-8 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em]" style={{ color: crimson }}>{t.sonOf}</p>
                  <h3 className="font-editorial mt-1 text-3xl">{content.groomName}</h3>
                  <p className="mt-2 text-sm text-[#111111]/70">{content.groomParents}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em]" style={{ color: crimson }}>{t.daughterOf}</p>
                  <h3 className="font-editorial mt-1 text-3xl">{content.brideName}</h3>
                  <p className="mt-2 text-sm text-[#111111]/70">{content.brideParents}</p>
                </div>
              </div>
              {content.milestones.length > 0 && (
                <div className="space-y-4">
                  {content.milestones.map((m) => (
                    <div key={m.id} className="grid gap-2 border-b border-[#111111]/10 pb-4 sm:grid-cols-[70px_1fr]">
                      <span className="tabular-nums text-xs font-semibold" style={{ color: crimson }}>{m.year}</span>
                      <div>
                        <h4 className="font-editorial text-2xl">{m.title}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-[#111111]/70">{m.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="lg:col-span-5">
              <ScratchRevealCard
                groomName={content.groomName}
                brideName={content.brideName}
                weddingDate={content.weddingDate}
                weddingTime={content.weddingTime}
                accent={crimson}
                backgroundColor="#FAF9F7"
                textColor={ink}
                headingFont="cormorant"
                foilStyle="silver"
                label="Scratch the silver seal to reveal"
              />
            </div>
          </section>
        )}

        {activeTab === 'schedule' && (
          <section className="space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111111]/12 pb-6">
              <div>
                <p className="text-[11px] tracking-[0.24em] uppercase" style={{ color: crimson }}>
                  Run of Show
                </p>
                <h2 className="font-editorial mt-1 text-5xl font-medium">{t.scheduleHeading}</h2>
              </div>
              {content.showCountdown && (
                <div className="w-full max-w-md">
                  <CountdownBlock
                    weddingDate={content.weddingDate}
                    language={language}
                    accent={crimson}
                    textColor={ink}
                    headingClass="font-editorial"
                  />
                </div>
              )}
            </div>

            <div className="divide-y divide-[#111111]/12">
              {content.events.map((ev, idx) => (
                <div key={ev.id} className="grid gap-4 py-8 md:grid-cols-[80px_180px_1fr_auto] md:items-center">
                  <span className="font-editorial text-4xl font-light text-[#111111]/30">0{idx + 1}</span>
                  <div>
                    <p className="tabular-nums text-sm font-semibold">{formatShortDate(ev.date)}</p>
                    <p className="text-xs text-[#111111]/60">{ev.startTime}</p>
                  </div>
                  <div>
                    <h3 className="font-editorial text-3xl">{ev.title}</h3>
                    <p className="mt-1 text-sm text-[#111111]/70">{ev.venue} · {ev.address}</p>
                    {ev.dressCode && (
                      <p className="mt-1 text-xs" style={{ color: crimson }}>{t.dressCode}: {ev.dressCode}</p>
                    )}
                  </div>
                  <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent={crimson} textColor={ink} />
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'gallery' && (
          <section className="space-y-8">
            <h2 className="font-editorial text-5xl font-medium">The Lookbook</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              <figure className="border border-[#111111]/10 p-3">
                <SafeImage src={MAGAZINE_COVER} alt="Minimalist wedding still life" className="aspect-[4/3] w-full object-cover" />
                <figcaption className="mt-3 text-xs italic text-[#111111]/60">Plate 01 — Silk & Jasmine</figcaption>
              </figure>
              {content.photos.map((p, idx) => (
                <figure key={p.id} className="border border-[#111111]/10 p-3">
                  <SafeImage src={p.url} alt={p.altText} className="aspect-[4/3] w-full object-cover" />
                  <figcaption className="mt-3 text-xs italic text-[#111111]/60">
                    Plate 0{idx + 2} — {p.caption || p.altText}
                  </figcaption>
                </figure>
              ))}
            </div>
            {publicWishes.length > 0 && (
              <div className="border-t border-[#111111]/12 pt-10">
                <h3 className="font-editorial text-3xl">{t.wishesHeading}</h3>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {publicWishes.map((w) => (
                    <div key={w.id} className="border-t border-[#9E2A2B]/35 pt-4">
                      <p className="text-sm italic">“{w.message}”</p>
                      <p className="mt-2 text-xs text-[#111111]/60">— {w.guestName}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {activeTab === 'rsvp' && content.allowRsvp && (
          <section className="mx-auto max-w-2xl border border-[#111111]/12 bg-[#FAF9F7] p-6 sm:p-12">
            <RsvpBlock
              content={content}
              language={language}
              theme={{ ...theme, backgroundColor: '#FAF9F7', textColor: ink, accentColor: crimson }}
              invitationSlug={invitationSlug}
              mode={mode}
              headingClass="font-editorial"
              onRsvpSubmitted={onRsvpSubmitted}
            />
          </section>
        )}
      </main>

      <footer className="border-t border-[#111111]/12 px-6 py-10 text-center">
        {mode !== 'editor' && (
          <ShareStrip slug={invitationSlug} content={content} language={language} accent={crimson} textColor={ink} />
        )}
        <p className="mt-6 text-xs text-[#111111]/50">{t.madeWith}</p>
      </footer>

      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={ink} bg="#FFFFFF" />}
    </div>
  );
}
