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
import { CathedralArchMotif } from '../shared/SvgMotifs.tsx';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function SacredVowsTemplate({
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
  const leaf = '#4A554E';
  const bg = theme.backgroundColor;
  const textColor = theme.textColor;

  const ordered = [...content.sections]
    .filter((s) => s.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const renderSection = (type: string) => {
    switch (type) {
      case 'hero':
        return (
          <section key="hero" className="px-6 py-16">
            <div className="mx-auto flex min-h-[82vh] max-w-2xl flex-col items-center justify-center rounded-t-full border bg-white px-8 py-16 text-center" style={{ borderColor: `${accent}77` }}>
              <CathedralArchMotif color={accent} leafColor={leaf} className="h-24 w-32" />
              <p className="mt-4 text-xs tracking-[0.26em] uppercase" style={{ color: leaf }}>
                {content.blessingLine}
              </p>
              <h1 className={`${headingClass} mt-6 text-5xl font-normal leading-tight sm:text-6xl`}>
                {content.groomName}
              </h1>
              <span className={`${headingClass} my-2 text-xl italic`} style={{ color: accent }}>and</span>
              <h1 className={`${headingClass} text-5xl font-normal leading-tight sm:text-6xl`}>
                {content.brideName}
              </h1>
              <div className="my-7 h-px w-16" style={{ backgroundColor: accent }} />
              <p className="text-sm font-medium">{formatReadableDate(content.weddingDate)}</p>
              <p className="mt-1 text-sm opacity-70">{content.venueName}</p>
            </div>
          </section>
        );
      case 'message':
        return (
          <SafeReveal key="message" className="px-6 py-16 text-center">
            <div className="mx-auto max-w-xl">
              <h2 className={`${headingClass} text-3xl italic`} style={{ color: leaf }}>{content.greetingHeading}</h2>
              <p className="mt-5 text-base leading-relaxed opacity-80">{content.invitationMessage}</p>
              <div className="mt-10">
                <ScratchRevealCard
                  groomName={content.groomName}
                  brideName={content.brideName}
                  weddingDate={content.weddingDate}
                  weddingTime={content.weddingTime}
                  accent={leaf}
                  backgroundColor="#FFFFFF"
                  textColor={textColor}
                  headingFont={theme.headingFont}
                  foilStyle="silver"
                  label={language === 'ta' ? 'மணமக்கள் பெயர்களைக் காண கீறவும்' : 'Scratch the silver foil to reveal the names'}
                />
              </div>
            </div>
          </SafeReveal>
        );
      case 'couple':
        return (
          <SafeReveal key="couple" className="px-6 py-16">
            <div className="mx-auto max-w-3xl grid gap-8 border-y py-12 text-center sm:grid-cols-2" style={{ borderColor: `${accent}44` }}>
              <div>
                <p className="text-xs tracking-[0.2em] uppercase" style={{ color: leaf }}>{t.sonOf}</p>
                <h3 className={`${headingClass} mt-2 text-2xl`}>{content.groomName}</h3>
                <p className="mt-1 text-sm opacity-70">{content.groomParents}</p>
              </div>
              <div>
                <p className="text-xs tracking-[0.2em] uppercase" style={{ color: leaf }}>{t.daughterOf}</p>
                <h3 className={`${headingClass} mt-2 text-2xl`}>{content.brideName}</h3>
                <p className="mt-1 text-sm opacity-70">{content.brideParents}</p>
              </div>
            </div>
          </SafeReveal>
        );
      case 'countdown':
        return content.showCountdown ? (
          <SafeReveal key="countdown" className="px-6 py-14">
            <CountdownBlock
              weddingDate={content.weddingDate}
              language={language}
              accent={leaf}
              textColor={textColor}
              surfaceBorder={`${accent}66`}
              headingClass={headingClass}
            />
          </SafeReveal>
        ) : null;
      case 'events':
        return (
          <SafeReveal key="events" className="bg-white px-6 py-18">
            <div className="mx-auto max-w-4xl">
              <h2 className={`${headingClass} text-center text-4xl`}>{t.scheduleHeading}</h2>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {content.events.map((ev) => (
                  <div key={ev.id} className="border p-6 text-center" style={{ borderColor: `${accent}44` }}>
                    <p className="tabular-nums text-xs tracking-[0.18em] uppercase" style={{ color: leaf }}>{formatShortDate(ev.date)}</p>
                    <h3 className={`${headingClass} mt-2 text-2xl`}>{ev.title}</h3>
                    <p className="mt-2 text-xs font-medium">{ev.startTime}</p>
                    <p className="mt-2 text-sm">{ev.venue}</p>
                    <p className="mt-2 text-xs opacity-70">{ev.description}</p>
                    <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent={accent} textColor={textColor} />
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        );
      case 'story':
        return content.milestones.length > 0 ? (
          <SafeReveal key="story" className="px-6 py-16">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className={`${headingClass} text-3xl`}>{t.ourStoryHeading}</h2>
              <div className="mt-8 space-y-6">
                {content.milestones.map((m) => (
                  <div key={m.id}>
                    <span className="tabular-nums text-xs" style={{ color: accent }}>{m.year}</span>
                    <h4 className={`${headingClass} text-2xl`}>{m.title}</h4>
                    <p className="mt-1 text-sm opacity-75">{m.description}</p>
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
                <SafeImage key={p.id} src={p.url} alt={p.altText} className="aspect-[4/3] w-full object-cover" />
              ))}
            </div>
          </SafeReveal>
        ) : null;
      case 'venue':
        return (
          <SafeReveal key="venue" className="px-6 py-16 text-center">
            <h2 className={`${headingClass} text-3xl`}>{content.venueName}</h2>
            <p className="mt-2 text-sm opacity-75">{content.venueAddress}</p>
            <VenueMapLink url={content.venueMapsUrl} label={t.getDirections} accent={accent} textColor={textColor} />
          </SafeReveal>
        );
      case 'rsvp':
        return content.allowRsvp ? (
          <SafeReveal key="rsvp" className="bg-white px-6 py-20">
            <RsvpBlock
              content={content}
              language={language}
              theme={{ ...theme, accentColor: leaf }}
              invitationSlug={invitationSlug}
              mode={mode}
              headingClass={headingClass}
              onRsvpSubmitted={onRsvpSubmitted}
            />
          </SafeReveal>
        ) : null;
      case 'wishes':
        return publicWishes.length > 0 ? (
          <SafeReveal key="wishes" className="px-6 py-16">
            <div className="mx-auto max-w-3xl grid gap-4 sm:grid-cols-2">
              {publicWishes.map((w) => (
                <div key={w.id} className="bg-white border p-5" style={{ borderColor: `${accent}44` }}>
                  <p className="text-sm italic opacity-85">“{w.message}”</p>
                  <p className="mt-2 text-xs font-medium" style={{ color: leaf }}>— {w.guestName}</p>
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
      <AmbientMotionLayer variant="jasmine" active={opened} />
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
          theme={{ ...theme, accentColor: leaf }}
          embedded={mode === 'preview'}
        />
      )}
      {ordered.map((s) => renderSection(s.type))}
      <footer className="border-t px-6 py-12 text-center" style={{ borderColor: `${accent}44` }}>
        <p className={`${headingClass} text-2xl italic`} style={{ color: leaf }}>{content.hashtag || content.monogram}</p>
        {mode !== 'editor' && <ShareStrip slug={invitationSlug} content={content} language={language} accent={accent} textColor={textColor} />}
        <p className="mt-8 text-xs opacity-50">{t.madeWith}</p>
      </footer>
      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={leaf} bg={bg} />}
    </div>
  );
}
