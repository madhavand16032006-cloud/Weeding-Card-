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
import { IslamicGeometricStar } from '../shared/SvgMotifs.tsx';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function NoorNikahTemplate({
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
          <section key="hero" className="px-4 py-12 sm:px-8">
            <div className="mx-auto flex min-h-[86vh] max-w-2xl flex-col items-center justify-center rounded-t-[200px] border p-8 text-center sm:p-16" style={{ borderColor: `${accent}88`, backgroundColor: '#16382E' }}>
              <IslamicGeometricStar color={accent} size={108} />
              <p className="mt-5 text-xs tracking-[0.26em] uppercase" style={{ color: accent }}>
                {content.blessingLine}
              </p>
              <h1 className={`${headingClass} mt-7 text-4xl font-medium tracking-[0.06em] sm:text-5xl`}>
                {content.groomName}
              </h1>
              <span className={`${headingClass} my-3 text-xl italic`} style={{ color: accent }}>&</span>
              <h1 className={`${headingClass} text-4xl font-medium tracking-[0.06em] sm:text-5xl`}>
                {content.brideName}
              </h1>
              <div className="my-8 h-px w-24" style={{ backgroundColor: accent }} />
              <p className="text-sm tracking-[0.14em]" style={{ color: accent }}>{formatReadableDate(content.weddingDate)}</p>
              <p className="mt-2 text-sm opacity-80">{content.venueName}</p>
            </div>
          </section>
        );
      case 'message':
        return (
          <SafeReveal key="message" className="px-6 py-16 text-center">
            <div className="mx-auto max-w-2xl">
              <h2 className={`${headingClass} text-3xl`} style={{ color: accent }}>{content.greetingHeading}</h2>
              <p className="mt-5 text-base leading-relaxed opacity-85">{content.invitationMessage}</p>
              <div className="mt-10">
                <ScratchRevealCard
                  groomName={content.groomName}
                  brideName={content.brideName}
                  weddingDate={content.weddingDate}
                  weddingTime={content.weddingTime}
                  accent={accent}
                  backgroundColor="#16382E"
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
          <SafeReveal key="couple" className="px-6 py-14">
            <div className="mx-auto max-w-3xl grid gap-8 border-y py-12 text-center sm:grid-cols-2" style={{ borderColor: `${accent}44` }}>
              <div>
                <p className="text-xs tracking-[0.22em] uppercase" style={{ color: accent }}>{t.sonOf}</p>
                <h3 className={`${headingClass} mt-2 text-2xl`}>{content.groomName}</h3>
                <p className="mt-1 text-sm opacity-75">{content.groomParents}</p>
              </div>
              <div>
                <p className="text-xs tracking-[0.22em] uppercase" style={{ color: accent }}>{t.daughterOf}</p>
                <h3 className={`${headingClass} mt-2 text-2xl`}>{content.brideName}</h3>
                <p className="mt-1 text-sm opacity-75">{content.brideParents}</p>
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
              accent={accent}
              textColor={textColor}
              headingClass={headingClass}
            />
          </SafeReveal>
        ) : null;
      case 'events':
        return (
          <SafeReveal key="events" className="px-6 py-18">
            <div className="mx-auto max-w-4xl">
              <h2 className={`${headingClass} text-center text-3xl tracking-[0.06em]`} style={{ color: accent }}>{t.scheduleHeading}</h2>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {content.events.map((ev) => (
                  <div key={ev.id} className="border p-6 text-center" style={{ borderColor: `${accent}55`, backgroundColor: '#16382E' }}>
                    <p className="tabular-nums text-xs tracking-[0.18em] uppercase" style={{ color: accent }}>{formatShortDate(ev.date)}</p>
                    <h3 className={`${headingClass} mt-2 text-xl`}>{ev.title}</h3>
                    <p className="mt-2 text-xs font-medium" style={{ color: accent }}>{ev.startTime}</p>
                    <p className="mt-2 text-sm">{ev.venue}</p>
                    <p className="mt-2 text-xs opacity-75">{ev.description}</p>
                    <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent={accent} textColor={textColor} />
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        );
      case 'story':
        return content.milestones.length > 0 ? (
          <SafeReveal key="story" className="px-6 py-14">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className={`${headingClass} text-3xl`} style={{ color: accent }}>{t.ourStoryHeading}</h2>
              <div className="mt-8 space-y-5">
                {content.milestones.map((m) => (
                  <div key={m.id} className="border-b pb-4" style={{ borderColor: `${accent}33` }}>
                    <span className="tabular-nums text-xs" style={{ color: accent }}>{m.year}</span>
                    <h4 className={`${headingClass} text-xl`}>{m.title}</h4>
                    <p className="mt-1 text-sm opacity-80">{m.description}</p>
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
          <SafeReveal key="venue" className="px-6 py-14 text-center">
            <h2 className={`${headingClass} text-3xl`} style={{ color: accent }}>{t.venueHeading}</h2>
            <p className={`${headingClass} mt-3 text-2xl`}>{content.venueName}</p>
            <p className="mt-2 text-sm opacity-80">{content.venueAddress}</p>
            <VenueMapLink url={content.venueMapsUrl} label={t.getDirections} accent={accent} textColor={textColor} />
          </SafeReveal>
        );
      case 'rsvp':
        return content.allowRsvp ? (
          <SafeReveal key="rsvp" className="px-6 py-20">
            <div className="mx-auto max-w-2xl border p-8 sm:p-12" style={{ borderColor: `${accent}66`, backgroundColor: '#16382E' }}>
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
          <SafeReveal key="wishes" className="px-6 py-14 text-center">
            <h2 className={`${headingClass} text-3xl`} style={{ color: accent }}>{t.wishesHeading}</h2>
            <div className="mx-auto mt-8 max-w-3xl grid gap-4 sm:grid-cols-2">
              {publicWishes.map((w) => (
                <div key={w.id} className="border p-5 text-left" style={{ borderColor: `${accent}44` }}>
                  <p className="text-sm italic opacity-90">“{w.message}”</p>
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
      <AmbientMotionLayer variant="emerald" active={opened} />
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
          theme={theme}
          embedded={mode === 'preview'}
        />
      )}
      {ordered.map((s) => renderSection(s.type))}
      <footer className="border-t px-6 py-12 text-center" style={{ borderColor: `${accent}33` }}>
        <IslamicGeometricStar color={accent} size={46} className="mx-auto mb-3" />
        <p className={`${headingClass} text-xl`} style={{ color: accent }}>{content.hashtag || content.monogram}</p>
        {mode !== 'editor' && <ShareStrip slug={invitationSlug} content={content} language={language} accent={accent} textColor={textColor} />}
        <p className="mt-8 text-xs opacity-50">{t.madeWith}</p>
      </footer>
      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={accent} bg={bg} />}
    </div>
  );
}
