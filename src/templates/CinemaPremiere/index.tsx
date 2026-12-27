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

const CINEMA_POSTER = '/src/assets/images/tpl_cinema_silhouettes_1798385194136.jpg';

export default function CinemaPremiereTemplate({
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

  const bg = '#0B0D12';
  const surface = '#141720';
  const gold = '#D6A64F';
  const silver = '#E8E4DC';

  const firstGroom = content.groomName.split(' ')[0];
  const firstBride = content.brideName.split(' ')[0];

  return (
    <div className="relative min-h-screen w-full overflow-x-clip" style={{ backgroundColor: bg, color: silver }}>
      <AmbientMotionLayer variant="stars" active={opened} />

      {mode !== 'editor' && (
        <OpeningExperience
          isOpen={opened}
          onOpen={() => setOpened(true)}
          style="curtain"
          monogram={content.monogram}
          brideName={content.brideName}
          groomName={content.groomName}
          weddingDate={content.weddingDate}
          language={language}
          theme={{ ...theme, backgroundColor: bg, textColor: silver, accentColor: gold }}
          artworkUrl={CINEMA_POSTER}
          embedded={mode === 'preview'}
        />
      )}

      {/* Widescreen 2.39:1 Letterbox Movie Poster Hero */}
      <section className="relative bg-black">
        <div className="h-5 w-full bg-black sm:h-7" />
        <div className="relative mx-auto aspect-[21/9] max-h-[620px] min-h-[290px] w-full overflow-hidden">
          <SafeImage
            src={CINEMA_POSTER}
            alt="Cinematic wedding silhouette beneath golden lights"
            className="animate-ken-burns h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 flex flex-col items-center justify-end px-6 pb-8 text-center sm:pb-12"
            style={{
              background: 'linear-gradient(180deg, rgba(11,13,18,0.18) 0%, rgba(11,13,18,0.45) 55%, rgba(11,13,18,0.94) 100%)',
            }}
          >
            <p className="text-[10px] tracking-[0.38em] uppercase" style={{ color: gold }}>
              {language === 'ta' ? 'சிறப்புத் திருமண வெளியீடு' : 'A Worldwide Premiere · Two Families Present'}
            </p>
            <h1 className="font-cinzel-script mt-3 text-3xl font-medium tracking-[0.14em] uppercase sm:text-6xl">
              {firstGroom} <span className="italic font-normal" style={{ color: gold }}>&</span> {firstBride}
            </h1>
            <p className="mt-2 font-mono text-xs tracking-[0.22em] opacity-80">
              {formatReadableDate(content.weddingDate)} · {content.venueName}
            </p>
          </div>
        </div>
        <div className="h-5 w-full bg-black sm:h-7" />
      </section>

      <main className="relative z-10 mx-auto max-w-5xl px-5 py-14 sm:px-8">
        {/* Theatrical Billing Block (Cast & Crew Credits) */}
        <section className="border-y border-[#D6A64F]/30 py-8 text-center">
          <p className="text-[10px] tracking-[0.34em] uppercase" style={{ color: gold }}>
            Starring & Produced By
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 md:grid-cols-4 text-xs">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-55">Leading Man</p>
              <p className="font-cinzel-script mt-1 text-base tracking-wide">{content.groomName}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-55">Leading Lady</p>
              <p className="font-cinzel-script mt-1 text-base tracking-wide">{content.brideName}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-55">Executive Producers</p>
              <p className="mt-1 opacity-85">{content.groomParents}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-55">Co-Producers</p>
              <p className="mt-1 opacity-85">{content.brideParents}</p>
            </div>
          </div>
        </section>

        {/* Synopsis + Scratch Reveal Poster Ticket */}
        <section className="mt-14 grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="font-mono text-[10px] tracking-[0.26em] uppercase" style={{ color: gold }}>
              Act I · Synopsis
            </p>
            <h2 className="font-editorial mt-2 text-4xl font-medium">{content.greetingHeading}</h2>
            <p className="mt-4 text-sm leading-[1.85] opacity-80">{content.invitationMessage}</p>
            <p className="mt-4 text-xs italic opacity-65">{content.blessingLine}</p>
          </div>
          <ScratchRevealCard
            groomName={content.groomName}
            brideName={content.brideName}
            weddingDate={content.weddingDate}
            weddingTime={content.weddingTime}
            accent={gold}
            backgroundColor={surface}
            textColor={silver}
            headingFont="cinzel"
            foilStyle="gold"
            label="Scratch the marquee seal for premiere date"
          />
        </section>

        {/* 35mm Filmstrip Storyboard */}
        {content.milestones.length > 0 && (
          <section className="mt-16">
            <p className="mb-5 font-mono text-[10px] tracking-[0.26em] uppercase" style={{ color: gold }}>
              35mm Storyboard · Behind The Scenes
            </p>
            <div className="overflow-x-auto border-y-8 border-dotted border-[#D6A64F]/40 bg-black/50 py-6">
              <div className="flex min-w-max gap-5 px-4">
                {content.milestones.map((m, idx) => (
                  <div
                    key={m.id}
                    className="w-72 border border-[#D6A64F]/35 bg-[#141720] p-5"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] opacity-60">
                      <span>FRAME 0{idx + 1}</span>
                      <span className="tabular-nums">{m.year}</span>
                    </div>
                    <h3 className="font-editorial mt-3 text-2xl font-medium" style={{ color: gold }}>
                      {m.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed opacity-80">{m.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Screening Schedule */}
        <section className="mt-16">
          <p className="text-center font-mono text-[10px] tracking-[0.26em] uppercase" style={{ color: gold }}>
            Showtimes & Venues
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {content.events.map((ev, idx) => (
              <div key={ev.id} className="border border-[#D6A64F]/30 bg-[#141720] p-6">
                <p className="tabular-nums font-mono text-[10px] uppercase" style={{ color: gold }}>
                  Screening 0{idx + 1} · {formatShortDate(ev.date)}
                </p>
                <h3 className="font-cinzel-script mt-2 text-xl tracking-wide">{ev.title}</h3>
                <p className="mt-2 text-xs font-semibold text-white/90">{ev.startTime} · {ev.venue}</p>
                <p className="mt-2 text-xs leading-relaxed opacity-70">{ev.description}</p>
                <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent={gold} textColor={silver} />
              </div>
            ))}
          </div>
        </section>

        {/* Countdown */}
        {content.showCountdown && (
          <section className="mt-14">
            <CountdownBlock
              weddingDate={content.weddingDate}
              language={language}
              accent={gold}
              textColor={silver}
              surfaceBorder="rgba(214,166,79,0.35)"
              headingClass="font-cinzel-script"
            />
          </section>
        )}

        {/* Stills Gallery */}
        {content.photos.length > 0 && (
          <section className="mt-14 grid gap-5 sm:grid-cols-2">
            {content.photos.map((p, idx) => (
              <figure key={p.id} className="border border-[#D6A64F]/25 bg-black p-2">
                <SafeImage src={p.url} alt={p.altText} className="aspect-[16/9] w-full object-cover" />
                <figcaption className="mt-2 font-mono text-[10px] opacity-60">
                  STILL {idx + 1} — {p.caption || p.altText}
                </figcaption>
              </figure>
            ))}
          </section>
        )}

        {/* ADMIT ONE RSVP Stub */}
        {content.allowRsvp && (
          <section className="mx-auto mt-16 max-w-2xl border-2 border-dashed border-[#D6A64F]/55 bg-[#141720] p-6 sm:p-10">
            <p className="mb-3 text-center font-mono text-[11px] tracking-[0.28em] uppercase" style={{ color: gold }}>
              ★ Admit One · Reserve Your Premiere Seat ★
            </p>
            <RsvpBlock
              content={content}
              language={language}
              theme={{ ...theme, backgroundColor: surface, textColor: silver, accentColor: gold }}
              invitationSlug={invitationSlug}
              mode={mode}
              headingClass="font-cinzel-script"
              onRsvpSubmitted={onRsvpSubmitted}
            />
          </section>
        )}

        {publicWishes.length > 0 && (
          <section className="mt-14">
            <p className="text-center font-mono text-[10px] tracking-[0.28em] uppercase" style={{ color: gold }}>
              Critic Reviews & Family Applause
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {publicWishes.map((w) => (
                <div key={w.id} className="border border-[#D6A64F]/25 bg-[#141720] p-5">
                  <p className="text-sm italic opacity-90">“{w.message}”</p>
                  <p className="mt-2 text-xs" style={{ color: gold }}>— {w.guestName}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="mt-16 border-t border-[#D6A64F]/25 pt-8 text-center">
          <p className="font-cinzel-script text-sm tracking-[0.26em] uppercase" style={{ color: gold }}>
            Fin · {content.hashtag || content.monogram}
          </p>
          {mode !== 'editor' && (
            <ShareStrip slug={invitationSlug} content={content} language={language} accent={gold} textColor={silver} />
          )}
          <p className="mt-6 text-xs opacity-45">{t.madeWith}</p>
        </footer>
      </main>

      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={gold} bg={bg} />}
    </div>
  );
}
