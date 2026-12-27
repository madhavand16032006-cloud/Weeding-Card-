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

export default function FloralRomanceTemplate({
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
          <section key="hero" className="relative flex min-h-[92vh] items-center justify-center overflow-hidden px-6 py-20">
            {template.artworkUrl && (
              <SafeImage
                src={template.artworkUrl}
                alt="Watercolor botanical roses background"
                eager
                className="animate-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover"
                fallbackBg={bg}
                fallbackAccent={accent}
              />
            )}
            {/* Subtle drifting rose petals */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {[12, 28, 62, 78, 88].map((left, idx) => (
                <span
                  key={left}
                  className="animate-petal absolute top-0 h-3 w-4 rounded-full bg-[#D9BFC0]/60"
                  style={{
                    left: `${left}%`,
                    animationDuration: `${11 + idx * 2}s`,
                    animationDelay: `${idx * 1.4}s`,
                  }}
                />
              ))}
            </div>
            <div className="relative z-10 max-w-lg text-center">
              <p className="text-xs tracking-[0.26em] uppercase text-[#A86E74]">
                {t.weddingOf}
              </p>
              <h1 className={`${headingClass} mt-6 text-5xl font-normal italic leading-tight sm:text-7xl`}>
                {content.groomName}
              </h1>
              <p className={`${headingClass} my-2 text-2xl`} style={{ color: accent }}>
                &
              </p>
              <h1 className={`${headingClass} text-5xl font-normal italic leading-tight sm:text-7xl`}>
                {content.brideName}
              </h1>
              <div className="mx-auto my-7 h-px w-20" style={{ backgroundColor: accent }} />
              <p className="text-sm font-medium tracking-wide">{formatReadableDate(content.weddingDate)}</p>
              <p className="mt-1 text-sm opacity-70">{content.venueName}</p>
            </div>
          </section>
        );
      case 'message':
        return (
          <SafeReveal key="message" className="px-6 py-20 text-center">
            <div className="mx-auto max-w-xl">
              <p className={`${headingClass} text-3xl italic`} style={{ color: '#A86E74' }}>
                {content.greetingHeading}
              </p>
              <p className="mt-5 text-base leading-relaxed opacity-80">{content.invitationMessage}</p>
              <div className="mt-10">
                <ScratchRevealCard
                  groomName={content.groomName}
                  brideName={content.brideName}
                  weddingDate={content.weddingDate}
                  weddingTime={content.weddingTime}
                  accent="#A86E74"
                  backgroundColor="#FFFFFF"
                  textColor={textColor}
                  headingFont={theme.headingFont}
                  foilStyle="rose"
                />
              </div>
            </div>
          </SafeReveal>
        );
      case 'couple':
        return (
          <SafeReveal key="couple" className="px-6 py-16">
            <div className="mx-auto max-w-4xl">
              {content.couplePhotoUrl && (
                <div className="mx-auto max-w-md overflow-hidden rounded-t-full bg-white p-3 shadow-sm">
                  <SafeImage
                    src={content.couplePhotoUrl}
                    alt={`${content.groomName} and ${content.brideName}`}
                    className="aspect-[4/5] w-full rounded-t-full object-cover"
                    fallbackBg="#F4EAE4"
                    fallbackAccent="#A86E74"
                  />
                </div>
              )}
              <div className="mx-auto mt-10 grid max-w-2xl gap-8 text-center sm:grid-cols-2">
                <div>
                  <p className="text-xs tracking-[0.2em] uppercase text-[#A86E74]">{t.sonOf}</p>
                  <h3 className={`${headingClass} mt-1 text-3xl`}>{content.groomName}</h3>
                  <p className="mt-1 text-sm opacity-70">{content.groomParents}</p>
                </div>
                <div>
                  <p className="text-xs tracking-[0.2em] uppercase text-[#A86E74]">{t.daughterOf}</p>
                  <h3 className={`${headingClass} mt-1 text-3xl`}>{content.brideName}</h3>
                  <p className="mt-1 text-sm opacity-70">{content.brideParents}</p>
                </div>
              </div>
            </div>
          </SafeReveal>
        );
      case 'countdown':
        return content.showCountdown ? (
          <SafeReveal key="countdown" className="bg-[#F4EAE4]/70 px-6 py-16">
            <CountdownBlock
              weddingDate={content.weddingDate}
              language={language}
              accent="#A86E74"
              textColor={textColor}
              surfaceBorder="#D9BFC0"
              headingClass={headingClass}
            />
          </SafeReveal>
        ) : null;
      case 'story':
        return content.milestones.length > 0 ? (
          <SafeReveal key="story" className="px-6 py-20">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className={`${headingClass} text-4xl italic text-[#A86E74]`}>{t.ourStoryHeading}</h2>
              <div className="mt-10 space-y-8">
                {content.milestones.map((m) => (
                  <div key={m.id} className="border-b border-[#D9BFC0]/60 pb-6">
                    <span className="tabular-nums text-xs tracking-[0.22em] text-[#A86E74]">{m.year}</span>
                    <h4 className={`${headingClass} mt-1 text-2xl`}>{m.title}</h4>
                    <p className="mt-2 text-sm opacity-75">{m.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        ) : null;
      case 'events':
        return (
          <SafeReveal key="events" className="px-6 py-16">
            <div className="mx-auto max-w-4xl">
              <h2 className={`${headingClass} text-center text-4xl italic text-[#A86E74]`}>{t.scheduleHeading}</h2>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {content.events.map((ev) => (
                  <div key={ev.id} className="bg-white/85 p-7 text-center border border-[#D9BFC0]/60">
                    <p className="tabular-nums text-xs tracking-[0.18em] uppercase text-[#A86E74]">
                      {formatShortDate(ev.date)}
                    </p>
                    <h3 className={`${headingClass} mt-2 text-2xl`}>{ev.title}</h3>
                    <p className="mt-2 text-xs font-medium">{ev.startTime}</p>
                    <p className="mt-3 text-sm font-medium">{ev.venue}</p>
                    <p className="mt-2 text-xs leading-relaxed opacity-70">{ev.description}</p>
                    <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent="#A86E74" textColor={textColor} />
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        );
      case 'gallery':
        return content.photos.length > 0 ? (
          <SafeReveal key="gallery" className="px-6 py-16">
            <div className="mx-auto max-w-4xl grid gap-5 sm:grid-cols-2">
              {content.photos.map((p) => (
                <div key={p.id} className="bg-white p-2.5 border border-[#D9BFC0]/50">
                  <SafeImage src={p.url} alt={p.altText} className="aspect-[4/3] w-full object-cover" />
                </div>
              ))}
            </div>
          </SafeReveal>
        ) : null;
      case 'venue':
        return (
          <SafeReveal key="venue" className="px-6 py-16 text-center">
            <h2 className={`${headingClass} text-4xl italic text-[#A86E74]`}>{t.venueHeading}</h2>
            <p className={`${headingClass} mt-4 text-2xl`}>{content.venueName}</p>
            <p className="mt-2 text-sm opacity-75">{content.venueAddress}</p>
            <VenueMapLink url={content.venueMapsUrl} label={t.getDirections} accent="#A86E74" textColor={textColor} />
          </SafeReveal>
        );
      case 'rsvp':
        return content.allowRsvp ? (
          <SafeReveal key="rsvp" className="bg-[#F4EAE4]/60 px-6 py-20">
            <div className="mx-auto max-w-2xl bg-white p-8 sm:p-12 border border-[#D9BFC0]/60">
              <RsvpBlock
                content={content}
                language={language}
                theme={{ ...theme, accentColor: '#A86E74' }}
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
              <h2 className={`${headingClass} text-4xl italic text-[#A86E74]`}>{t.wishesHeading}</h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {publicWishes.map((w) => (
                  <div key={w.id} className="bg-white p-5 text-left border border-[#D9BFC0]/50">
                    <p className="text-sm italic opacity-85">“{w.message}”</p>
                    <p className="mt-3 text-xs font-medium text-[#A86E74]">— {w.guestName}</p>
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
          style="bloom"
          monogram={content.monogram}
          brideName={content.brideName}
          groomName={content.groomName}
          weddingDate={content.weddingDate}
          language={language}
          theme={{ ...theme, accentColor: '#A86E74' }}
          artworkUrl={template.artworkUrl}
          embedded={mode === 'preview'}
        />
      )}
      {ordered.map((s) => renderSection(s.type))}
      <footer className="px-6 py-12 text-center">
        <p className={`${headingClass} text-2xl italic text-[#A86E74]`}>{content.hashtag || content.monogram}</p>
        {mode !== 'editor' && <ShareStrip slug={invitationSlug} content={content} language={language} accent="#A86E74" textColor={textColor} />}
        <p className="mt-8 text-xs opacity-50">{t.madeWith}</p>
      </footer>
      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent="#A86E74" bg="#FCF8F4" />}
    </div>
  );
}
