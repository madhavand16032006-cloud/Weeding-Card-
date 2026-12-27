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
import { KolamDivider } from '../shared/SvgMotifs.tsx';
import { TempleBlessingLamp } from '../shared/TempleBlessingLamp.tsx';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function ThirumanaMangalyamTemplate({
  template,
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

  const isEnabled = (type: string) => {
    const s = content.sections.find((sec) => sec.type === type);
    return s ? s.enabled : true;
  };

  const orderedSections = [...content.sections]
    .filter((s) => s.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const renderSection = (type: string) => {
    switch (type) {
      case 'hero':
        return (
          <section key="hero" className="relative flex min-h-[92vh] items-center justify-center overflow-hidden px-4 py-12">
            <AmbientMotionLayer variant="gold-dust" active={opened} />
            {template.artworkUrl && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <SafeImage
                  src={template.artworkUrl}
                  alt="Temple archway border"
                  eager
                  className="animate-ken-burns h-full w-full object-cover"
                  fallbackBg={bg}
                  fallbackAccent={accent}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `radial-gradient(ellipse at 50% 50%, ${bg}cc 0%, ${bg}7a 48%, rgba(25,8,12,0.22) 100%)`,
                  }}
                />
              </div>
            )}

            <div className="relative z-10 mx-auto max-w-xl px-6 py-16 text-center">
              <p className="font-tamil-script text-sm tracking-[0.18em]" style={{ color: accent }}>
                {language === 'ta' ? 'சுபம் · திருமண அழைப்பிதழ்' : 'Subham · Thirumana Azhaippithazh'}
              </p>
              <KolamDivider color={accent} className="my-5" />
              <p className="text-xs tracking-[0.22em] uppercase opacity-85" style={{ color: textColor }}>
                {content.blessingLine}
              </p>
              <h1
                className={`${headingClass} mt-6 text-5xl font-medium leading-[1.08] tracking-tight sm:text-6xl`}
                style={{ color: textColor }}
              >
                {content.groomName}
                <span className="my-2 block text-3xl italic" style={{ color: accent }}>
                  &
                </span>
                {content.brideName}
              </h1>
              <KolamDivider color={accent} className="my-6" />
              <p className="text-base font-medium tracking-wide" style={{ color: accent }}>
                {formatReadableDate(content.weddingDate)}
              </p>
              <p className="mt-1 text-sm opacity-85">{content.weddingTime}</p>
              <p className="mt-3 text-sm opacity-75">{content.venueName}</p>
            </div>
          </section>
        );

      case 'message':
        return (
          <SafeReveal key="message" className="px-6 py-20">
            <div
              className="mx-auto max-w-2xl border p-8 text-center sm:p-12"
              style={{ borderColor: `${accent}55`, backgroundColor: 'rgba(0,0,0,0.18)' }}
            >
              <h2 className={`${headingClass} text-3xl font-medium sm:text-4xl`} style={{ color: accent }}>
                {content.greetingHeading}
              </h2>
              <p className="mt-5 text-base leading-relaxed opacity-90">{content.invitationMessage}</p>
              {content.muhurthamNote && (
                <p className="mt-5 text-sm italic" style={{ color: accent }}>
                  {content.muhurthamNote}
                </p>
              )}
              <div className="mt-10">
                <ScratchRevealCard
                  groomName={content.groomName}
                  brideName={content.brideName}
                  weddingDate={content.weddingDate}
                  weddingTime={content.weddingTime}
                  accent={accent}
                  backgroundColor="#3D131B"
                  textColor={textColor}
                  headingFont={theme.headingFont}
                  foilStyle="gold"
                  label={
                    language === 'ta'
                      ? 'மணமக்கள் பெயரைக் காண சுரண்டிப் பார்க்கவும்'
                      : 'Scratch the temple gold foil to reveal names'
                  }
                />
              </div>
              <div className="mt-10 border-t pt-8" style={{ borderColor: `${accent}33` }}>
                <TempleBlessingLamp
                  coupleLabel={`${content.groomName.split(' ')[0]} & ${content.brideName.split(' ')[0]}`}
                  accent={accent}
                  textColor={textColor}
                  tamil={language === 'ta'}
                />
              </div>
            </div>
          </SafeReveal>
        );

      case 'couple':
        return (
          <SafeReveal key="couple" className="px-6 py-16">
            <div className="mx-auto grid max-w-4xl items-center gap-10 md:grid-cols-2">
              <div className="text-center md:text-right">
                <p className="text-xs tracking-[0.2em] uppercase" style={{ color: accent }}>
                  {t.sonOf}
                </p>
                <h3 className={`${headingClass} mt-2 text-3xl font-medium`}>{content.groomName}</h3>
                <p className="mt-2 text-sm opacity-80">{content.groomParents}</p>
              </div>
              <div className="text-center md:border-l md:pl-10 md:text-left" style={{ borderColor: `${accent}44` }}>
                <p className="text-xs tracking-[0.2em] uppercase" style={{ color: accent }}>
                  {t.daughterOf}
                </p>
                <h3 className={`${headingClass} mt-2 text-3xl font-medium`}>{content.brideName}</h3>
                <p className="mt-2 text-sm opacity-80">{content.brideParents}</p>
              </div>
            </div>
            {content.couplePhotoUrl && (
              <div className="mx-auto mt-12 max-w-lg border p-2" style={{ borderColor: `${accent}66` }}>
                <SafeImage
                  src={content.couplePhotoUrl}
                  alt={`${content.groomName} and ${content.brideName}`}
                  className="aspect-[4/3] w-full object-cover"
                  fallbackTitle={content.monogram}
                  fallbackBg={bg}
                  fallbackAccent={accent}
                />
              </div>
            )}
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

      case 'story':
        return content.milestones.length > 0 ? (
          <SafeReveal key="story" className="px-6 py-16">
            <div className="mx-auto max-w-2xl">
              <h2 className={`${headingClass} text-center text-4xl font-medium`} style={{ color: accent }}>
                {t.ourStoryHeading}
              </h2>
              <KolamDivider color={accent} className="my-5" />
              <div className="mt-8 space-y-6">
                {content.milestones.map((ms) => (
                  <div
                    key={ms.id}
                    className="grid gap-2 border-b pb-5 sm:grid-cols-[80px_1fr]"
                    style={{ borderColor: `${accent}33` }}
                  >
                    <span className="tabular-nums text-sm font-semibold" style={{ color: accent }}>
                      {ms.year}
                    </span>
                    <div>
                      <h4 className={`${headingClass} text-2xl font-medium`}>{ms.title}</h4>
                      <p className="mt-1 text-sm leading-relaxed opacity-85">{ms.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        ) : null;

      case 'events':
        return content.events.length > 0 ? (
          <SafeReveal key="events" className="px-6 py-16">
            <div className="mx-auto max-w-4xl">
              <h2 className={`${headingClass} text-center text-4xl font-medium`} style={{ color: accent }}>
                {t.scheduleHeading}
              </h2>
              <KolamDivider color={accent} className="my-5" />
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {content.events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col border p-6 text-center"
                    style={{ borderColor: `${accent}55`, backgroundColor: 'rgba(0,0,0,0.2)' }}
                  >
                    <span className="tabular-nums text-xs tracking-[0.18em] uppercase" style={{ color: accent }}>
                      {formatShortDate(ev.date)}
                    </span>
                    <h3 className={`${headingClass} mt-3 text-2xl font-medium`}>{ev.title}</h3>
                    {ev.tamilTitle && (
                      <p className="font-tamil-script mt-1 text-xs opacity-75">{ev.tamilTitle}</p>
                    )}
                    <p className="mt-3 text-sm font-medium" style={{ color: accent }}>
                      {ev.startTime}
                      {ev.endTime ? ` – ${ev.endTime}` : ''}
                    </p>
                    <p className="mt-3 text-sm font-medium">{ev.venue}</p>
                    <p className="mt-1 text-xs leading-relaxed opacity-75">{ev.description}</p>
                    {ev.dressCode && (
                      <p className="mt-4 pt-3 text-xs italic border-t opacity-80" style={{ borderColor: `${accent}33` }}>
                        {t.dressCode}: {ev.dressCode}
                      </p>
                    )}
                    <div className="mt-auto pt-3">
                      <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent={accent} textColor={textColor} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        ) : null;

      case 'gallery':
        return content.photos.length > 0 ? (
          <SafeReveal key="gallery" className="px-6 py-16">
            <div className="mx-auto max-w-4xl">
              <h2 className={`${headingClass} text-center text-4xl font-medium`} style={{ color: accent }}>
                {t.galleryHeading}
              </h2>
              <KolamDivider color={accent} className="my-5" />
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {content.photos.map((photo) => (
                  <figure key={photo.id} className="border p-2" style={{ borderColor: `${accent}44` }}>
                    <SafeImage
                      src={photo.url}
                      alt={photo.altText}
                      className="aspect-[4/3] w-full object-cover"
                      fallbackBg={bg}
                      fallbackAccent={accent}
                    />
                    {photo.caption && (
                      <figcaption className="px-2 pt-3 pb-1 text-center text-xs opacity-75">
                        {photo.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </div>
          </SafeReveal>
        ) : null;

      case 'venue':
        return (
          <SafeReveal key="venue" className="px-6 py-16 text-center">
            <h2 className={`${headingClass} text-4xl font-medium`} style={{ color: accent }}>
              {t.venueHeading}
            </h2>
            <KolamDivider color={accent} className="my-5" />
            <p className={`${headingClass} text-2xl`}>{content.venueName}</p>
            <p className="mx-auto mt-2 max-w-md text-sm opacity-80">{content.venueAddress}</p>
            <VenueMapLink url={content.venueMapsUrl} label={t.getDirections} accent={accent} textColor={textColor} />
          </SafeReveal>
        );

      case 'rsvp':
        return content.allowRsvp ? (
          <SafeReveal key="rsvp" className="px-6 py-20">
            <div className="mx-auto max-w-2xl border p-8 sm:p-12" style={{ borderColor: `${accent}55`, backgroundColor: 'rgba(0,0,0,0.2)' }}>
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
            <div className="mx-auto max-w-3xl text-center">
              <h2 className={`${headingClass} text-4xl font-medium`} style={{ color: accent }}>
                {t.wishesHeading}
              </h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {publicWishes.map((w) => (
                  <div
                    key={w.id}
                    className="border p-5 text-left"
                    style={{ borderColor: `${accent}44` }}
                  >
                    <p className="text-sm italic leading-relaxed opacity-90">“{w.message}”</p>
                    <p className="mt-3 text-xs font-medium" style={{ color: accent }}>
                      — {w.guestName}
                    </p>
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
    <div
      className={`relative min-h-screen w-full overflow-x-clip ${bodyClass}`}
      style={{ backgroundColor: bg, color: textColor }}
    >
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
          theme={theme}
          artworkUrl={template.artworkUrl}
          embedded={mode === 'preview'}
        />
      )}

      {orderedSections.length > 0
        ? orderedSections.map((sec) => renderSection(sec.type))
        : isEnabled('hero') && renderSection('hero')}

      <footer className="border-t px-6 py-12 text-center" style={{ borderColor: `${accent}33` }}>
        <p className={`${headingClass} text-2xl`} style={{ color: accent }}>
          {content.hashtag || content.monogram}
        </p>
        {mode !== 'editor' && (
          <ShareStrip
            slug={invitationSlug}
            content={content}
            language={language}
            accent={accent}
            textColor={textColor}
          />
        )}
        <p className="mt-8 text-xs opacity-55">{t.madeWith}</p>
      </footer>

      {mode === 'live' && (
        <MusicToggle musicUrl={content.musicUrl} language={language} accent={accent} bg={bg} />
      )}
    </div>
  );
}
