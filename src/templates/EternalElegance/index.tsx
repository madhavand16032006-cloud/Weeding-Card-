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
import { OpeningExperience } from '../shared/OpeningExperience.tsx';
import { ScratchRevealCard } from '../shared/ScratchRevealCard.tsx';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function EternalEleganceTemplate({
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
          <section key="hero" className="mx-auto grid min-h-[90vh] max-w-5xl items-center gap-10 px-6 py-16 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs tracking-[0.26em] uppercase" style={{ color: accent }}>
                {formatReadableDate(content.weddingDate)}
              </p>
              <h1 className={`${headingClass} mt-6 text-6xl font-medium leading-[0.98] tracking-tight sm:text-8xl`}>
                {content.groomName.split(' ')[0]}
                <span className="block italic font-normal" style={{ color: accent }}>
                  & {content.brideName.split(' ')[0]}
                </span>
              </h1>
              <div className="my-8 h-px w-24" style={{ backgroundColor: accent }} />
              <p className="max-w-md text-sm leading-relaxed opacity-75">
                {content.invitationMessage}
              </p>
              <p className="mt-6 text-xs tracking-[0.16em] uppercase opacity-65">
                {content.venueName}
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="border p-2.5" style={{ borderColor: `${accent}55` }}>
                {content.couplePhotoUrl ? (
                  <SafeImage
                    src={content.couplePhotoUrl}
                    alt={`${content.groomName} and ${content.brideName}`}
                    className="aspect-[3/4] w-full object-cover"
                    fallbackTitle={content.monogram}
                    fallbackBg="#FFFFFF"
                    fallbackAccent={accent}
                  />
                ) : (
                  <div className="flex aspect-[3/4] items-center justify-center bg-white">
                    <span className={`${headingClass} text-5xl italic`} style={{ color: accent }}>
                      {content.monogram}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      case 'message':
        return (
          <SafeReveal key="message" className="border-y px-6 py-16" >
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs tracking-[0.22em] uppercase" style={{ color: accent }}>{content.blessingLine}</p>
              <h2 className={`${headingClass} mt-3 text-4xl font-normal`}>{content.greetingHeading}</h2>
              <div className="mt-10">
                <ScratchRevealCard
                  groomName={content.groomName}
                  brideName={content.brideName}
                  weddingDate={content.weddingDate}
                  weddingTime={content.weddingTime}
                  accent={accent}
                  backgroundColor="#FFFFFF"
                  textColor={textColor}
                  headingFont={theme.headingFont}
                  foilStyle="gold"
                  label={language === 'ta' ? 'மணமக்கள் பெயர்களைக் காண கீறவும்' : 'Scratch to reveal the couple & date'}
                />
              </div>
            </div>
          </SafeReveal>
        );
      case 'couple':
        return (
          <SafeReveal key="couple" className="px-6 py-20">
            <div className="mx-auto grid max-w-3xl gap-10 border-b pb-16 sm:grid-cols-2" style={{ borderColor: `${textColor}18` }}>
              <div>
                <p className="text-xs tracking-[0.2em] uppercase" style={{ color: accent }}>{t.sonOf}</p>
                <h3 className={`${headingClass} mt-2 text-3xl`}>{content.groomName}</h3>
                <p className="mt-2 text-sm opacity-70">{content.groomParents}</p>
              </div>
              <div>
                <p className="text-xs tracking-[0.2em] uppercase" style={{ color: accent }}>{t.daughterOf}</p>
                <h3 className={`${headingClass} mt-2 text-3xl`}>{content.brideName}</h3>
                <p className="mt-2 text-sm opacity-70">{content.brideParents}</p>
              </div>
            </div>
          </SafeReveal>
        );
      case 'countdown':
        return content.showCountdown ? (
          <SafeReveal key="countdown" className="px-6 py-12">
            <CountdownBlock
              weddingDate={content.weddingDate}
              language={language}
              accent={accent}
              textColor={textColor}
              headingClass={headingClass}
            />
          </SafeReveal>
        ) : null;
      case 'story':
        return content.milestones.length > 0 ? (
          <SafeReveal key="story" className="px-6 py-20">
            <div className="mx-auto max-w-3xl">
              <h2 className={`${headingClass} text-4xl`}>{t.ourStoryHeading}</h2>
              <div className="mt-8 divide-y" style={{ borderColor: `${textColor}16` }}>
                {content.milestones.map((m) => (
                  <div key={m.id} className="grid gap-3 py-6 sm:grid-cols-[90px_1fr]">
                    <span className="tabular-nums text-sm font-medium" style={{ color: accent }}>{m.year}</span>
                    <div>
                      <h4 className={`${headingClass} text-2xl`}>{m.title}</h4>
                      <p className="mt-1 text-sm opacity-75">{m.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        ) : null;
      case 'events':
        return (
          <SafeReveal key="events" className="bg-white px-6 py-20">
            <div className="mx-auto max-w-4xl">
              <h2 className={`${headingClass} text-4xl`}>{t.scheduleHeading}</h2>
              <div className="mt-10 divide-y" style={{ borderColor: `${textColor}15` }}>
                {content.events.map((ev) => (
                  <div key={ev.id} className="grid gap-4 py-8 md:grid-cols-[160px_1fr_auto] md:items-center">
                    <div>
                      <p className="tabular-nums text-sm font-medium">{formatShortDate(ev.date)}</p>
                      <p className="text-xs opacity-60">{ev.startTime}</p>
                    </div>
                    <div>
                      <h3 className={`${headingClass} text-3xl`}>{ev.title}</h3>
                      <p className="mt-1 text-sm opacity-75">{ev.venue} · {ev.address}</p>
                    </div>
                    <VenueMapLink url={ev.mapsUrl} label="Map" accent={accent} textColor={textColor} />
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        );
      case 'gallery':
        return content.photos.length > 0 ? (
          <SafeReveal key="gallery" className="px-6 py-20">
            <div className="mx-auto max-w-4xl grid gap-6 sm:grid-cols-2">
              {content.photos.map((p) => (
                <SafeImage key={p.id} src={p.url} alt={p.altText} className="aspect-[4/3] w-full object-cover" />
              ))}
            </div>
          </SafeReveal>
        ) : null;
      case 'venue':
        return (
          <SafeReveal key="venue" className="px-6 py-16 text-center">
            <h2 className={`${headingClass} text-4xl`}>{content.venueName}</h2>
            <p className="mt-2 text-sm opacity-70">{content.venueAddress}</p>
            <VenueMapLink url={content.venueMapsUrl} label={t.getDirections} accent={accent} textColor={textColor} />
          </SafeReveal>
        );
      case 'rsvp':
        return content.allowRsvp ? (
          <SafeReveal key="rsvp" className="bg-white px-6 py-20">
            <RsvpBlock
              content={content}
              language={language}
              theme={theme}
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
            <div className="mx-auto max-w-3xl">
              <h2 className={`${headingClass} text-center text-3xl`}>{t.wishesHeading}</h2>
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {publicWishes.map((w) => (
                  <div key={w.id} className="border-t pt-4" style={{ borderColor: `${accent}66` }}>
                    <p className="text-sm italic opacity-85">“{w.message}”</p>
                    <p className="mt-2 text-xs opacity-60">— {w.guestName}</p>
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        ) : null;
      default:
        return null;
    }
  };

  return (
    <div className={`relative min-h-screen w-full overflow-x-clip ${bodyClass}`} style={{ backgroundColor: bg, color: textColor }}>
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
          theme={theme}
          embedded={mode === 'preview'}
        />
      )}
      {ordered.map((s) => renderSection(s.type))}
      <footer className="border-t px-6 py-12 text-center" style={{ borderColor: `${textColor}15` }}>
        <p className={`${headingClass} text-3xl italic`} style={{ color: accent }}>{content.monogram}</p>
        {mode !== 'editor' && <ShareStrip slug={invitationSlug} content={content} language={language} accent={accent} textColor={textColor} />}
        <p className="mt-8 text-xs opacity-50">{t.madeWith}</p>
      </footer>
      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={accent} bg={bg} />}
    </div>
  );
}
