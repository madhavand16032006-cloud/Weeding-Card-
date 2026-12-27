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
import { AmbientMotionLayer } from '../shared/AmbientMotionLayer.tsx';
import { OpeningExperience } from '../shared/OpeningExperience.tsx';
import { ScratchRevealCard } from '../shared/ScratchRevealCard.tsx';
import type { TemplateRenderProps } from '../shared/types.ts';

const HERBARIUM_PLATE = '/src/assets/images/tpl_botanical_pressed_1798385194059.jpg';

export default function BotanicalHerbariumTemplate({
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

  const bg = '#F6F7F2';
  const sage = '#2F4538';
  const sepia = '#6B5848';

  return (
    <div className="relative min-h-screen w-full overflow-x-clip font-lora-script" style={{ backgroundColor: bg, color: '#242B26' }}>
      <AmbientMotionLayer variant="jasmine" active={opened} />

      {mode !== 'editor' && (
        <OpeningExperience
          isOpen={opened}
          onOpen={() => setOpened(true)}
          style="bloom"
          monogram={content.monogram}
          brideName={content.brideName}
          groomName={content.groomName}
          weddingDate={content.weddingDate}
          language={language}
          theme={{ ...theme, backgroundColor: bg, textColor: '#242B26', accentColor: sage }}
          artworkUrl={HERBARIUM_PLATE}
          embedded={mode === 'preview'}
        />
      )}

      <main className="relative z-10 mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        {/* Museum Specimen Header */}
        <header className="border-b border-[#2F4538]/20 pb-8">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.22em] uppercase text-[#6B5848]">
            <span>Herbarium Archive · Plate No. 14</span>
            <span>{formatReadableDate(content.weddingDate)}</span>
          </div>
          <h1 className="font-editorial mt-5 text-5xl font-medium tracking-tight text-[#2F4538] sm:text-6xl">
            {content.groomName} <span className="italic font-normal text-[#6B5848]">&</span> {content.brideName}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[#6B5848]">{content.blessingLine}</p>
        </header>

        {/* Pressed Flower Plate Hero with Archival Tape Accents */}
        <section className="relative my-10 border border-[#2F4538]/15 bg-white p-4 sm:p-6">
          <div className="pointer-events-none absolute -top-2.5 left-10 h-5 w-16 rotate-[-4deg] bg-[#EAE1CE]/85" />
          <div className="pointer-events-none absolute -top-2.5 right-10 h-5 w-16 rotate-[5deg] bg-[#EAE1CE]/85" />
          <SafeImage
            src={HERBARIUM_PLATE}
            alt="Pressed jasmine, rose petals, and eucalyptus herbarium specimen"
            className="aspect-[16/9] w-full object-cover"
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs italic text-[#6B5848]">
            <span>Fig. 1 — Jasminum sambac, Rosa damascena & Eucalyptus cinerea</span>
            <span>{content.venueName}</span>
          </div>
        </section>

        {/* 70 / 30 Asymmetric Reading Canvas with Margin Accession Notes */}
        <section className="grid gap-10 border-b border-[#2F4538]/20 py-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#6B5848]">
              Field Note · The Invitation
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-medium text-[#2F4538]">
              {content.greetingHeading}
            </h2>
            <p className="mt-4 max-w-prose text-base leading-[1.85] text-[#242B26]/85">
              {content.invitationMessage}
            </p>

            {/* Specimen Events Table */}
            <div className="mt-10">
              <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#6B5848]">
                Botanical Itinerary
              </p>
              <div className="mt-4 divide-y divide-[#2F4538]/15 border-y border-[#2F4538]/15">
                {content.events.map((ev, idx) => (
                  <div key={ev.id} className="grid gap-3 py-5 sm:grid-cols-[110px_1fr_auto] sm:items-start">
                    <span className="tabular-nums font-mono text-xs text-[#6B5848]">
                      No. 0{idx + 1} · {formatShortDate(ev.date)}
                    </span>
                    <div>
                      <h3 className="font-editorial text-2xl font-medium text-[#2F4538]">{ev.title}</h3>
                      <p className="mt-1 text-xs font-medium text-[#6B5848]">{ev.startTime} · {ev.venue}</p>
                      <p className="mt-1 text-xs leading-relaxed opacity-75">{ev.description}</p>
                    </div>
                    <VenueMapLink url={ev.mapsUrl} label="Map" accent={sage} textColor="#242B26" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 30% Margin Accession Sidebar */}
          <aside className="space-y-6 lg:col-span-4 lg:border-l lg:border-[#2F4538]/15 lg:pl-8">
            <dl className="space-y-4 text-xs">
              <div className="border-b border-[#2F4538]/12 pb-3">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B5848]">Specimen</dt>
                <dd className="mt-1 font-medium text-[#2F4538]">{content.monogram} Union</dd>
              </div>
              <div className="border-b border-[#2F4538]/12 pb-3">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B5848]">{t.sonOf}</dt>
                <dd className="mt-1 font-medium">{content.groomName}</dd>
                <dd className="mt-0.5 text-[#6B5848]">{content.groomParents}</dd>
              </div>
              <div className="border-b border-[#2F4538]/12 pb-3">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B5848]">{t.daughterOf}</dt>
                <dd className="mt-1 font-medium">{content.brideName}</dd>
                <dd className="mt-0.5 text-[#6B5848]">{content.brideParents}</dd>
              </div>
              <div className="border-b border-[#2F4538]/12 pb-3">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B5848]">Locality</dt>
                <dd className="mt-1 font-medium">{content.venueName}</dd>
                <dd className="mt-0.5 text-[#6B5848]">{content.venueAddress}</dd>
              </div>
            </dl>

            <ScratchRevealCard
              groomName={content.groomName}
              brideName={content.brideName}
              weddingDate={content.weddingDate}
              weddingTime={content.weddingTime}
              accent={sage}
              backgroundColor="#FFFFFF"
              textColor="#242B26"
              headingFont="cormorant"
              foilStyle="rose"
              label="Scratch pressed wax seal"
            />
          </aside>
        </section>

        {content.showCountdown && (
          <section className="py-12">
            <CountdownBlock
              weddingDate={content.weddingDate}
              language={language}
              accent={sage}
              textColor="#242B26"
              surfaceBorder="rgba(47,69,56,0.25)"
              headingClass="font-editorial"
            />
          </section>
        )}

        {/* Story Notes */}
        {content.milestones.length > 0 && (
          <section className="border-t border-[#2F4538]/15 py-12">
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#6B5848]">Seasons Together</p>
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              {content.milestones.map((m) => (
                <div key={m.id} className="border border-[#2F4538]/12 bg-white p-5">
                  <span className="tabular-nums font-mono text-xs text-[#6B5848]">{m.year}</span>
                  <h3 className="font-editorial mt-1.5 text-2xl text-[#2F4538]">{m.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed opacity-80">{m.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Archival Postcard RSVP */}
        {content.allowRsvp && (
          <section className="my-8 border border-[#2F4538]/20 bg-white p-6 sm:p-10">
            <p className="mb-3 text-center font-mono text-[10px] tracking-[0.24em] uppercase text-[#6B5848]">
              Reply Postcard · RSVP
            </p>
            <RsvpBlock
              content={content}
              language={language}
              theme={{ ...theme, backgroundColor: '#FFFFFF', textColor: '#242B26', accentColor: sage }}
              invitationSlug={invitationSlug}
              mode={mode}
              headingClass="font-editorial"
              onRsvpSubmitted={onRsvpSubmitted}
            />
          </section>
        )}

        {publicWishes.length > 0 && (
          <section className="py-10 grid gap-4 sm:grid-cols-2">
            {publicWishes.map((w) => (
              <div key={w.id} className="border-t border-[#2F4538]/20 pt-4">
                <p className="text-sm italic">“{w.message}”</p>
                <p className="mt-2 text-xs font-medium text-[#6B5848]">— {w.guestName}</p>
              </div>
            ))}
          </section>
        )}

        <footer className="border-t border-[#2F4538]/20 pt-8 text-center">
          {mode !== 'editor' && (
            <ShareStrip slug={invitationSlug} content={content} language={language} accent={sepia} textColor="#242B26" />
          )}
          <p className="mt-6 text-xs text-[#6B5848]/75">{t.madeWith}</p>
        </footer>
      </main>

      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={sage} bg={bg} />}
    </div>
  );
}
