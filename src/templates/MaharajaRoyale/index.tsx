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
import { TempleBlessingLamp } from '../shared/TempleBlessingLamp.tsx';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function MaharajaRoyaleTemplate({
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

  const ordered = [...content.sections]
    .filter((s) => s.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const renderSection = (type: string) => {
    switch (type) {
      case 'hero':
        return (
          <section key="hero" className="relative flex min-h-[96vh] items-center justify-center overflow-hidden px-6 py-16">
            <AmbientMotionLayer variant="gold-dust" active={opened} />
            {template.artworkUrl && (
              <>
                <SafeImage
                  src={template.artworkUrl}
                  alt="Royal palace arch"
                  eager
                  className="animate-ken-burns absolute inset-0 h-full w-full object-cover"
                  fallbackBg={bg}
                  fallbackAccent={accent}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `radial-gradient(ellipse at center, ${bg}d4 0%, ${bg}78 52%, rgba(20,6,10,0.28) 100%)`,
                  }}
                />
              </>
            )}
            <div className="relative z-10 max-w-2xl border-y py-14 text-center" style={{ borderColor: `${accent}88` }}>
              <p className="text-[11px] tracking-[0.34em] uppercase" style={{ color: accent }}>
                {content.blessingLine}
              </p>
              <h1 className={`${headingClass} mt-6 text-4xl font-semibold tracking-[0.06em] uppercase sm:text-6xl`}>
                {content.groomName}
              </h1>
              <div className="my-4 flex items-center justify-center gap-4">
                <span className="h-px w-14" style={{ backgroundColor: accent }} />
                <span className={`${headingClass} text-xl italic`} style={{ color: accent }}>
                  weds
                </span>
                <span className="h-px w-14" style={{ backgroundColor: accent }} />
              </div>
              <h1 className={`${headingClass} text-4xl font-semibold tracking-[0.06em] uppercase sm:text-6xl`}>
                {content.brideName}
              </h1>
              <p className="mt-8 text-sm tracking-[0.18em] uppercase" style={{ color: accent }}>
                {formatReadableDate(content.weddingDate)}
              </p>
              <p className="mt-2 text-sm opacity-80">{content.venueName}</p>
            </div>
          </section>
        );
      case 'message':
        return (
          <SafeReveal key="message" className="px-6 py-20 text-center">
            <div className="mx-auto max-w-2xl">
              <p className="text-xs tracking-[0.26em] uppercase" style={{ color: accent }}>
                Royal Proclamation
              </p>
              <h2 className={`${headingClass} mt-3 text-3xl tracking-wide sm:text-4xl`}>
                {content.greetingHeading}
              </h2>
              <p className="mt-6 text-base leading-relaxed opacity-85">{content.invitationMessage}</p>
              <div className="mt-10">
                <ScratchRevealCard
                  groomName={content.groomName}
                  brideName={content.brideName}
                  weddingDate={content.weddingDate}
                  weddingTime={content.weddingTime}
                  accent={accent}
                  backgroundColor="#3B131E"
                  textColor={textColor}
                  headingFont={theme.headingFont}
                  foilStyle="gold"
                />
              </div>
              <div className="mt-10">
                <TempleBlessingLamp
                  coupleLabel={`${content.groomName.split(' ')[0]} & ${content.brideName.split(' ')[0]}`}
                  accent={accent}
                  textColor={textColor}
                />
              </div>
            </div>
          </SafeReveal>
        );
      case 'couple':
        return (
          <SafeReveal key="couple" className="px-6 py-16">
            <div className="mx-auto max-w-4xl border p-8 sm:p-12" style={{ borderColor: `${accent}55`, backgroundColor: '#3B131E' }}>
              <div className="grid items-center gap-10 md:grid-cols-[1fr_auto_1fr]">
                <div className="text-center">
                  <p className="text-[11px] tracking-[0.24em] uppercase" style={{ color: accent }}>{t.sonOf}</p>
                  <h3 className={`${headingClass} mt-2 text-3xl`}>{content.groomName}</h3>
                  <p className="mt-2 text-sm opacity-80">{content.groomParents}</p>
                </div>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border" style={{ borderColor: accent }}>
                  <span className={`${headingClass} text-lg`} style={{ color: accent }}>{content.monogram}</span>
                </div>
                <div className="text-center">
                  <p className="text-[11px] tracking-[0.24em] uppercase" style={{ color: accent }}>{t.daughterOf}</p>
                  <h3 className={`${headingClass} mt-2 text-3xl`}>{content.brideName}</h3>
                  <p className="mt-2 text-sm opacity-80">{content.brideParents}</p>
                </div>
              </div>
              {content.couplePhotoUrl && (
                <div className="mx-auto mt-10 max-w-md rounded-t-full overflow-hidden border p-1.5" style={{ borderColor: accent }}>
                  <SafeImage
                    src={content.couplePhotoUrl}
                    alt={`${content.groomName} and ${content.brideName}`}
                    className="aspect-[4/5] w-full rounded-t-full object-cover"
                    fallbackBg={bg}
                    fallbackAccent={accent}
                  />
                </div>
              )}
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
      case 'story':
        return content.milestones.length > 0 ? (
          <SafeReveal key="story" className="px-6 py-16">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className={`${headingClass} text-3xl tracking-[0.08em] uppercase sm:text-4xl`} style={{ color: accent }}>
                {t.ourStoryHeading}
              </h2>
              <div className="mt-10 space-y-8">
                {content.milestones.map((m) => (
                  <div key={m.id}>
                    <p className="tabular-nums text-xs tracking-[0.28em]" style={{ color: accent }}>{m.year}</p>
                    <h4 className={`${headingClass} mt-1 text-2xl`}>{m.title}</h4>
                    <p className="mt-2 text-sm opacity-80">{m.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        ) : null;
      case 'events':
        return (
          <SafeReveal key="events" className="px-6 py-16">
            <div className="mx-auto max-w-3xl">
              <h2 className={`${headingClass} text-center text-3xl tracking-[0.08em] uppercase sm:text-4xl`} style={{ color: accent }}>
                {t.scheduleHeading}
              </h2>
              <div className="mt-10 divide-y" style={{ borderColor: `${accent}33` }}>
                {content.events.map((ev) => (
                  <div key={ev.id} className="grid gap-4 py-8 sm:grid-cols-[150px_1fr]">
                    <div>
                      <p className="tabular-nums text-sm font-medium" style={{ color: accent }}>{formatShortDate(ev.date)}</p>
                      <p className="mt-1 text-xs opacity-75">{ev.startTime}</p>
                    </div>
                    <div>
                      <h3 className={`${headingClass} text-2xl`}>{ev.title}</h3>
                      <p className="mt-1 text-sm font-medium opacity-90">{ev.venue}</p>
                      <p className="mt-2 text-sm opacity-75">{ev.description}</p>
                      {ev.dressCode && (
                        <p className="mt-2 text-xs italic" style={{ color: accent }}>{t.dressCode}: {ev.dressCode}</p>
                      )}
                      <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent={accent} textColor={textColor} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        );
      case 'gallery':
        return content.photos.length > 0 ? (
          <SafeReveal key="gallery" className="px-6 py-16">
            <div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
              {content.photos.map((p) => (
                <div key={p.id} className="border p-2" style={{ borderColor: `${accent}55` }}>
                  <SafeImage src={p.url} alt={p.altText} className="aspect-[4/3] w-full object-cover" fallbackBg={bg} fallbackAccent={accent} />
                </div>
              ))}
            </div>
          </SafeReveal>
        ) : null;
      case 'venue':
        return (
          <SafeReveal key="venue" className="px-6 py-16 text-center">
            <h2 className={`${headingClass} text-3xl tracking-[0.08em] uppercase`} style={{ color: accent }}>{t.venueHeading}</h2>
            <p className={`${headingClass} mt-4 text-2xl`}>{content.venueName}</p>
            <p className="mt-2 text-sm opacity-80">{content.venueAddress}</p>
            <VenueMapLink url={content.venueMapsUrl} label={t.getDirections} accent={accent} textColor={textColor} />
          </SafeReveal>
        );
      case 'rsvp':
        return content.allowRsvp ? (
          <SafeReveal key="rsvp" className="px-6 py-20">
            <div className="mx-auto max-w-2xl border p-8 sm:p-12" style={{ borderColor: `${accent}66`, backgroundColor: '#3B131E' }}>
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
          artworkUrl={template.artworkUrl}
          embedded={mode === 'preview'}
        />
      )}
      {ordered.map((s) => renderSection(s.type))}
      <footer className="border-t px-6 py-12 text-center" style={{ borderColor: `${accent}33` }}>
        <p className={`${headingClass} text-2xl`} style={{ color: accent }}>{content.hashtag || content.monogram}</p>
        {mode !== 'editor' && <ShareStrip slug={invitationSlug} content={content} language={language} accent={accent} textColor={textColor} />}
        <p className="mt-8 text-xs opacity-50">{t.madeWith}</p>
      </footer>
      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={accent} bg={bg} />}
    </div>
  );
}
