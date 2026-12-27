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

export default function ChettinadHeritageTemplate({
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
          <section key="hero" className="relative flex min-h-[94vh] items-center justify-center overflow-hidden px-6 py-16">
            <AmbientMotionLayer variant="jasmine" active={opened} />
            {template.artworkUrl && (
              <>
                <SafeImage
                  src={template.artworkUrl}
                  alt="Chettinad teak arch and hanging brass lamp"
                  eager
                  className="animate-ken-burns absolute inset-0 h-full w-full object-cover"
                  fallbackBg={bg}
                  fallbackAccent={accent}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 54%, rgba(22,48,41,0.86) 0%, rgba(22,48,41,0.52) 48%, rgba(16,35,30,0.18) 100%)',
                  }}
                />
              </>
            )}
            <div className="relative z-10 max-w-xl text-center">
              <p className="font-tamil-script text-sm tracking-[0.18em]" style={{ color: accent }}>
                {language === 'ta' ? 'செட்டிநாடு பாரம்பரிய திருமணம்' : 'Chettinad Heritage Wedding'}
              </p>
              <KolamDivider color={accent} className="my-5" />
              <h1 className={`${headingClass} text-5xl font-medium leading-[1.06] sm:text-6xl`}>
                {content.groomName}
                <span className="my-2 block text-3xl italic" style={{ color: accent }}>&</span>
                {content.brideName}
              </h1>
              <p className="mt-6 text-sm tracking-[0.16em] uppercase" style={{ color: accent }}>
                {formatReadableDate(content.weddingDate)}
              </p>
              <p className="mt-2 text-sm opacity-80">{content.venueName}</p>
            </div>
          </section>
        );
      case 'message':
        return (
          <SafeReveal key="message" className="px-6 py-18 text-center">
            <div className="mx-auto max-w-2xl border-y py-12" style={{ borderColor: `${accent}44` }}>
              <h2 className={`${headingClass} text-3xl sm:text-4xl`} style={{ color: accent }}>{content.greetingHeading}</h2>
              <p className="mt-5 text-base leading-relaxed opacity-85">{content.invitationMessage}</p>
              <div className="mt-9">
                <ScratchRevealCard
                  groomName={content.groomName}
                  brideName={content.brideName}
                  weddingDate={content.weddingDate}
                  weddingTime={content.weddingTime}
                  accent={accent}
                  backgroundColor="#163029"
                  textColor={textColor}
                  headingFont={theme.headingFont}
                  foilStyle="gold"
                />
              </div>
              <div className="mt-9">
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
              {content.couplePhotoUrl && (
                <div className="border p-2" style={{ borderColor: `${accent}66` }}>
                  <SafeImage src={content.couplePhotoUrl} alt={`${content.groomName} and ${content.brideName}`} className="aspect-[4/3] w-full object-cover" />
                </div>
              )}
              <div className="space-y-8 text-center md:text-left">
                <div>
                  <p className="text-xs tracking-[0.2em] uppercase" style={{ color: accent }}>{t.sonOf}</p>
                  <h3 className={`${headingClass} mt-1 text-3xl`}>{content.groomName}</h3>
                  <p className="mt-1 text-sm opacity-80">{content.groomParents}</p>
                </div>
                <div className="h-px w-16 mx-auto md:mx-0" style={{ backgroundColor: `${accent}55` }} />
                <div>
                  <p className="text-xs tracking-[0.2em] uppercase" style={{ color: accent }}>{t.daughterOf}</p>
                  <h3 className={`${headingClass} mt-1 text-3xl`}>{content.brideName}</h3>
                  <p className="mt-1 text-sm opacity-80">{content.brideParents}</p>
                </div>
              </div>
            </div>
          </SafeReveal>
        );
      case 'countdown':
        return content.showCountdown ? (
          <SafeReveal key="countdown" className="px-6 py-16" >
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
              <h2 className={`${headingClass} text-center text-4xl`} style={{ color: accent }}>{t.ourStoryHeading}</h2>
              <div className="mt-8 space-y-6">
                {content.milestones.map((m) => (
                  <div key={m.id} className="grid gap-2 border-b pb-5 sm:grid-cols-[80px_1fr]" style={{ borderColor: `${accent}33` }}>
                    <span className="tabular-nums text-sm font-medium" style={{ color: accent }}>{m.year}</span>
                    <div>
                      <h4 className={`${headingClass} text-2xl`}>{m.title}</h4>
                      <p className="mt-1 text-sm opacity-80">{m.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        ) : null;
      case 'events':
        return (
          <SafeReveal key="events" className="px-6 py-18">
            <div className="mx-auto max-w-4xl">
              <h2 className={`${headingClass} text-center text-4xl`} style={{ color: accent }}>{t.scheduleHeading}</h2>
              <KolamDivider color={accent} className="my-5" />
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {content.events.map((ev) => (
                  <div key={ev.id} className="border p-6 text-center" style={{ borderColor: `${accent}55`, backgroundColor: '#1F4239' }}>
                    <p className="tabular-nums text-xs tracking-[0.18em] uppercase" style={{ color: accent }}>{formatShortDate(ev.date)}</p>
                    <h3 className={`${headingClass} mt-3 text-2xl`}>{ev.title}</h3>
                    <p className="mt-2 text-xs font-medium" style={{ color: accent }}>{ev.startTime}</p>
                    <p className="mt-3 text-sm">{ev.venue}</p>
                    <p className="mt-2 text-xs opacity-75">{ev.description}</p>
                    <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent={accent} textColor={textColor} />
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
            <h2 className={`${headingClass} text-4xl`} style={{ color: accent }}>{t.venueHeading}</h2>
            <p className={`${headingClass} mt-3 text-2xl`}>{content.venueName}</p>
            <p className="mt-2 text-sm opacity-80">{content.venueAddress}</p>
            <VenueMapLink url={content.venueMapsUrl} label={t.getDirections} accent={accent} textColor={textColor} />
          </SafeReveal>
        );
      case 'rsvp':
        return content.allowRsvp ? (
          <SafeReveal key="rsvp" className="px-6 py-20">
            <div className="mx-auto max-w-2xl border p-8 sm:p-12" style={{ borderColor: `${accent}66`, backgroundColor: '#1F4239' }}>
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
          <SafeReveal key="wishes" className="px-6 py-16 text-center">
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
      {ordered.map((s) => renderSection(s.type))}
      <footer className="border-t px-6 py-12 text-center" style={{ borderColor: `${accent}33` }}>
        <p className={`${headingClass} text-2xl`} style={{ color: accent }}>{content.hashtag || content.monogram}</p>
        {mode !== 'editor' && <ShareStrip slug={invitationSlug} content={content} language={language} accent={accent} textColor={textColor} />}
        <p className="mt-8 text-xs opacity-55">{t.madeWith}</p>
      </footer>
      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={accent} bg={bg} />}
    </div>
  );
}
