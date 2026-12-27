import { useState } from 'react';
import { getLocaleStrings } from '../../config/i18n.ts';
import { SafeImage } from '../../components/SafeImage.tsx';
import {
  formatReadableDate,
  formatShortDate,
  getBodyFontClass,
  getHeadingFontClass,
} from '../../utils/format.ts';
import {
  CountdownBlock,
  MusicToggle,
  RsvpBlock,
  SafeReveal,
  ShareStrip,
  VenueMapLink,
} from '../shared/InvitationSections.tsx';
import { AmbientMotionLayer } from '../shared/AmbientMotionLayer.tsx';
import { OpeningExperience } from '../shared/OpeningExperience.tsx';
import { ScratchRevealCard } from '../shared/ScratchRevealCard.tsx';
import { ArtDecoCrest } from '../shared/SvgMotifs.tsx';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function GrandCelebrationTemplate({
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
  const headingClass = getHeadingFontClass(theme.headingFont);
  const bodyClass = getBodyFontClass(theme.bodyFont);
  const accent = theme.accentColor;
  const bg = theme.backgroundColor;
  const textColor = theme.textColor;

  const ordered = [...content.sections]
    .filter((s) => s.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const renderSection = (type: string) => {
    switch (type) {
      case 'hero':
        return (
          <section key="hero" className="relative flex min-h-[94vh] items-center justify-center px-6 py-16">
            <div className="mx-auto flex w-full max-w-4xl flex-col items-center border p-10 text-center sm:p-20" style={{ borderColor: `${accent}66` }}>
              <p className="text-[11px] tracking-[0.36em] uppercase" style={{ color: accent }}>
                Black Tie · Wedding Weekend
              </p>
              <ArtDecoCrest color={accent} className="my-8" />
              <h1 className={`${headingClass} text-4xl font-medium tracking-[0.12em] uppercase sm:text-6xl`}>
                {content.groomName}
              </h1>
              <p className={`${headingClass} my-4 text-xl italic`} style={{ color: accent }}>&</p>
              <h1 className={`${headingClass} text-4xl font-medium tracking-[0.12em] uppercase sm:text-6xl`}>
                {content.brideName}
              </h1>
              <ArtDecoCrest color={accent} className="my-8" />
              <p className="text-sm tracking-[0.2em] uppercase" style={{ color: accent }}>
                {formatReadableDate(content.weddingDate)}
              </p>
              <p className="mt-2 text-xs tracking-[0.18em] uppercase opacity-70">{content.venueName}</p>
            </div>
          </section>
        );
      case 'message':
        return (
          <SafeReveal key="message" className="px-6 py-20 text-center">
            <div className="mx-auto max-w-2xl">
              <h2 className={`${headingClass} text-3xl tracking-[0.08em] uppercase`} style={{ color: accent }}>{content.greetingHeading}</h2>
              <p className="mt-6 text-base leading-relaxed opacity-80">{content.invitationMessage}</p>
              <div className="mt-12">
                <ScratchRevealCard
                  groomName={content.groomName}
                  brideName={content.brideName}
                  weddingDate={content.weddingDate}
                  weddingTime={content.weddingTime}
                  accent={accent}
                  backgroundColor="#1A1A1A"
                  textColor={textColor}
                  headingFont={theme.headingFont}
                  foilStyle="gold"
                  label={language === 'ta' ? 'மணமக்கள் பெயர்களைக் காண கீறவும்' : 'Scratch the gold foil to reveal the names'}
                />
              </div>
            </div>
          </SafeReveal>
        );
      case 'couple':
        return (
          <SafeReveal key="couple" className="px-6 py-16">
            <div className="mx-auto max-w-4xl grid gap-8 border-y py-14 text-center sm:grid-cols-2" style={{ borderColor: `${accent}33` }}>
              <div>
                <p className="text-[11px] tracking-[0.28em] uppercase" style={{ color: accent }}>{t.sonOf}</p>
                <h3 className={`${headingClass} mt-3 text-2xl tracking-[0.06em]`}>{content.groomName}</h3>
                <p className="mt-2 text-sm opacity-70">{content.groomParents}</p>
              </div>
              <div>
                <p className="text-[11px] tracking-[0.28em] uppercase" style={{ color: accent }}>{t.daughterOf}</p>
                <h3 className={`${headingClass} mt-3 text-2xl tracking-[0.06em]`}>{content.brideName}</h3>
                <p className="mt-2 text-sm opacity-70">{content.brideParents}</p>
              </div>
            </div>
          </SafeReveal>
        );
      case 'countdown':
        return content.showCountdown ? (
          <SafeReveal key="countdown" className="px-6 py-16">
            <CountdownBlock
              weddingDate={content.weddingDate}
              language={language}
              accent={accent}
              textColor={textColor}
              headingClass={headingClass}
            />
          </SafeReveal>
        ) : null;
      case 'events':
        return (
          <SafeReveal key="events" className="bg-[#1A1A1A] px-6 py-20">
            <div className="mx-auto max-w-4xl">
              <h2 className={`${headingClass} text-center text-3xl tracking-[0.1em] uppercase`} style={{ color: accent }}>{t.scheduleHeading}</h2>
              <div className="mt-12 divide-y" style={{ borderColor: `${accent}33` }}>
                {content.events.map((ev, idx) => (
                  <div key={ev.id} className="grid gap-4 py-8 md:grid-cols-[80px_160px_1fr_auto] md:items-center">
                    <span className="tabular-nums text-xs tracking-[0.22em]" style={{ color: accent }}>0{idx + 1}</span>
                    <div>
                      <p className="tabular-nums text-sm font-medium">{formatShortDate(ev.date)}</p>
                      <p className="text-xs opacity-60">{ev.startTime}</p>
                    </div>
                    <div>
                      <h3 className={`${headingClass} text-2xl tracking-wide`}>{ev.title}</h3>
                      <p className="mt-1 text-sm opacity-75">{ev.venue}</p>
                      {ev.dressCode && <p className="mt-1 text-xs" style={{ color: accent }}>{t.dressCode}: {ev.dressCode}</p>}
                    </div>
                    <VenueMapLink url={ev.mapsUrl} label="Map" accent={accent} textColor={textColor} />
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        );
      case 'story':
        return content.milestones.length > 0 ? (
          <SafeReveal key="story" className="px-6 py-16">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className={`${headingClass} text-3xl tracking-[0.08em] uppercase`} style={{ color: accent }}>{t.ourStoryHeading}</h2>
              <div className="mt-10 grid gap-6 sm:grid-cols-3">
                {content.milestones.map((m) => (
                  <div key={m.id} className="border p-6" style={{ borderColor: `${accent}33` }}>
                    <span className="tabular-nums text-xs tracking-[0.2em]" style={{ color: accent }}>{m.year}</span>
                    <h4 className={`${headingClass} mt-2 text-xl`}>{m.title}</h4>
                    <p className="mt-2 text-xs leading-relaxed opacity-75">{m.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        ) : null;
      case 'gallery':
        return content.photos.length > 0 ? (
          <SafeReveal key="gallery" className="px-6 py-16">
            <div className="mx-auto max-w-4xl grid gap-5 sm:grid-cols-2">
              {content.photos.map((p) => (
                <div key={p.id} className="border p-2" style={{ borderColor: `${accent}44` }}>
                  <SafeImage src={p.url} alt={p.altText} className="aspect-[4/3] w-full object-cover" />
                </div>
              ))}
            </div>
          </SafeReveal>
        ) : null;
      case 'venue':
        return (
          <SafeReveal key="venue" className="px-6 py-16 text-center">
            <h2 className={`${headingClass} text-3xl tracking-[0.08em] uppercase`} style={{ color: accent }}>{content.venueName}</h2>
            <p className="mt-2 text-sm opacity-75">{content.venueAddress}</p>
            <VenueMapLink url={content.venueMapsUrl} label={t.getDirections} accent={accent} textColor={textColor} />
          </SafeReveal>
        );
      case 'rsvp':
        return content.allowRsvp ? (
          <SafeReveal key="rsvp" className="bg-[#1A1A1A] px-6 py-20">
            <div className="mx-auto max-w-2xl border p-8 sm:p-12" style={{ borderColor: `${accent}55` }}>
              <RsvpBlock
                content={content}
                language={language}
                theme={theme}
                invitationSlug={invitationSlug}
                mode={mode}
                headingClass={headingClass}
                onRsvpSubmitted={onRsvpSubmitted}
              />
            </div>
          </SafeReveal>
        ) : null;
      case 'wishes':
        return publicWishes.length > 0 ? (
          <SafeReveal key="wishes" className="px-6 py-16">
            <div className="mx-auto max-w-3xl grid gap-4 sm:grid-cols-2">
              {publicWishes.map((w) => (
                <div key={w.id} className="border p-5" style={{ borderColor: `${accent}33` }}>
                  <p className="text-sm italic opacity-85">“{w.message}”</p>
                  <p className="mt-3 text-xs" style={{ color: accent }}>— {w.guestName}</p>
                </div>
              ))}
            </div>
          </SafeReveal>
        ) : null;
      default:
        return null;
    }
  };

  return (
    <div className={`relative min-h-screen w-full overflow-x-clip ${bodyClass}`} style={{ backgroundColor: bg, color: textColor }}>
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
          theme={theme}
          embedded={mode === 'preview'}
        />
      )}
      {ordered.map((s) => renderSection(s.type))}
      <footer className="border-t px-6 py-14 text-center" style={{ borderColor: `${accent}33` }}>
        <ArtDecoCrest color={accent} className="mb-4 scale-75" />
        <p className={`${headingClass} text-xl tracking-[0.14em] uppercase`} style={{ color: accent }}>{content.hashtag || content.monogram}</p>
        {mode !== 'editor' && <ShareStrip slug={invitationSlug} content={content} language={language} accent={accent} textColor={textColor} />}
        <p className="mt-8 text-xs opacity-45">{t.madeWith}</p>
      </footer>
      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={accent} bg={bg} />}
    </div>
  );
}
