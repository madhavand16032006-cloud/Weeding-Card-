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
import { GaneshaEmblem, KolamDivider } from '../shared/SvgMotifs.tsx';
import { TempleBlessingLamp } from '../shared/TempleBlessingLamp.tsx';
import type { TemplateRenderProps } from '../shared/types.ts';

export default function DivineBlessingsTemplate({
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
  const primary = '#9A3F12';
  const bg = theme.backgroundColor;
  const textColor = theme.textColor;

  const ordered = [...content.sections]
    .filter((s) => s.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const renderSection = (type: string) => {
    switch (type) {
      case 'hero':
        return (
          <section key="hero" className="px-4 py-10 sm:px-8 sm:py-14">
            <div className="mx-auto flex min-h-[84vh] max-w-3xl flex-col items-center justify-center border-2 p-8 text-center sm:p-16" style={{ borderColor: accent }}>
              <GaneshaEmblem color={primary} accent={accent} className="h-24 w-24" />
              <p className="mt-4 text-xs font-medium tracking-[0.26em] uppercase" style={{ color: primary }}>
                {language === 'ta' ? 'ஓம் ஸ்ரீ கணேசாய நமஹ' : 'Om Sri Ganeshaya Namaha'}
              </p>
              <KolamDivider color={accent} className="my-5" />
              <p className="max-w-md text-xs opacity-80">{content.blessingLine}</p>
              <h1 className={`${headingClass} mt-6 text-4xl font-semibold sm:text-6xl`} style={{ color: textColor }}>
                {content.groomName}
              </h1>
              <span className={`${headingClass} my-2 text-2xl`} style={{ color: primary }}>&</span>
              <h1 className={`${headingClass} text-4xl font-semibold sm:text-6xl`} style={{ color: textColor }}>
                {content.brideName}
              </h1>
              <div className="mt-8 border-y px-8 py-4" style={{ borderColor: `${accent}88` }}>
                <p className="text-sm font-semibold" style={{ color: primary }}>{formatReadableDate(content.weddingDate)}</p>
                <p className="mt-1 text-xs opacity-80">{content.weddingTime}</p>
              </div>
              <p className="mt-5 text-sm">{content.venueName}</p>
            </div>
          </section>
        );
      case 'message':
        return (
          <SafeReveal key="message" className="px-6 py-14 text-center">
            <div className="mx-auto max-w-2xl">
              <h2 className={`${headingClass} text-3xl`} style={{ color: primary }}>{content.greetingHeading}</h2>
              <p className="mt-4 text-base leading-relaxed opacity-85">{content.invitationMessage}</p>
              {content.muhurthamNote && <p className="mt-4 text-sm font-medium" style={{ color: primary }}>{content.muhurthamNote}</p>}
              <div className="mt-10 grid gap-10 border-t pt-10" style={{ borderColor: `${accent}55` }}>
                <ScratchRevealCard
                  groomName={content.groomName}
                  brideName={content.brideName}
                  weddingDate={content.weddingDate}
                  weddingTime={content.weddingTime}
                  accent={primary}
                  backgroundColor="#FFFDF9"
                  textColor={textColor}
                  headingFont={theme.headingFont}
                  foilStyle="copper"
                  label={language === 'ta' ? 'மணமக்கள் பெயர்களைக் காண கீறவும்' : 'Scratch the copper foil to reveal the names'}
                />
                <TempleBlessingLamp
                  coupleLabel={`${content.groomName.split(' ')[0]} & ${content.brideName.split(' ')[0]}`}
                  accent={primary}
                  textColor={textColor}
                  tamil={language === 'ta'}
                />
              </div>
            </div>
          </SafeReveal>
        );
      case 'couple':
        return (
          <SafeReveal key="couple" className="px-6 py-14">
            <div className="mx-auto max-w-3xl bg-[#FCECD2]/70 p-8 sm:p-12 border" style={{ borderColor: `${accent}66` }}>
              <div className="grid gap-8 text-center sm:grid-cols-2">
                <div>
                  <p className="text-xs tracking-[0.2em] uppercase" style={{ color: primary }}>{t.sonOf}</p>
                  <h3 className={`${headingClass} mt-1 text-2xl font-semibold`}>{content.groomName}</h3>
                  <p className="mt-2 text-sm opacity-80">{content.groomParents}</p>
                </div>
                <div>
                  <p className="text-xs tracking-[0.2em] uppercase" style={{ color: primary }}>{t.daughterOf}</p>
                  <h3 className={`${headingClass} mt-1 text-2xl font-semibold`}>{content.brideName}</h3>
                  <p className="mt-2 text-sm opacity-80">{content.brideParents}</p>
                </div>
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
              accent={primary}
              textColor={textColor}
              surfaceBorder={`${accent}88`}
              headingClass={headingClass}
            />
          </SafeReveal>
        ) : null;
      case 'story':
        return content.milestones.length > 0 ? (
          <SafeReveal key="story" className="px-6 py-14">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className={`${headingClass} text-3xl`} style={{ color: primary }}>{t.ourStoryHeading}</h2>
              <KolamDivider color={accent} className="my-4" />
              <div className="mt-6 space-y-5">
                {content.milestones.map((m) => (
                  <div key={m.id} className="border-b pb-4" style={{ borderColor: `${accent}55` }}>
                    <span className="tabular-nums text-xs font-semibold" style={{ color: primary }}>{m.year}</span>
                    <h4 className={`${headingClass} text-xl font-semibold`}>{m.title}</h4>
                    <p className="mt-1 text-sm opacity-80">{m.description}</p>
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
              <h2 className={`${headingClass} text-center text-3xl`} style={{ color: primary }}>{t.scheduleHeading}</h2>
              <KolamDivider color={accent} className="my-5" />
              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {content.events.map((ev) => (
                  <div key={ev.id} className="border bg-white/75 p-6 text-center" style={{ borderColor: `${accent}77` }}>
                    <p className="tabular-nums text-xs font-semibold" style={{ color: primary }}>{formatShortDate(ev.date)} · {ev.startTime}</p>
                    <h3 className={`${headingClass} mt-2 text-2xl font-semibold`}>{ev.title}</h3>
                    <p className="mt-2 text-sm font-medium">{ev.venue}</p>
                    <p className="mt-2 text-xs opacity-75">{ev.description}</p>
                    <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent={primary} textColor={textColor} />
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        );
      case 'gallery':
        return content.photos.length > 0 ? (
          <SafeReveal key="gallery" className="px-6 py-14">
            <div className="mx-auto max-w-4xl grid gap-5 sm:grid-cols-2">
              {content.photos.map((p) => (
                <SafeImage key={p.id} src={p.url} alt={p.altText} className="aspect-[4/3] w-full border object-cover" />
              ))}
            </div>
          </SafeReveal>
        ) : null;
      case 'venue':
        return (
          <SafeReveal key="venue" className="px-6 py-14 text-center">
            <h2 className={`${headingClass} text-3xl`} style={{ color: primary }}>{t.venueHeading}</h2>
            <p className={`${headingClass} mt-3 text-2xl`}>{content.venueName}</p>
            <p className="mt-1 text-sm opacity-80">{content.venueAddress}</p>
            <VenueMapLink url={content.venueMapsUrl} label={t.getDirections} accent={primary} textColor={textColor} />
          </SafeReveal>
        );
      case 'rsvp':
        return content.allowRsvp ? (
          <SafeReveal key="rsvp" className="px-6 py-16">
            <div className="mx-auto max-w-2xl border bg-white/80 p-8 sm:p-12" style={{ borderColor: accent }}>
              <RsvpBlock
                content={content}
                language={language}
                theme={{ ...theme, accentColor: primary }}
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
            <h2 className={`${headingClass} text-3xl`} style={{ color: primary }}>{t.wishesHeading}</h2>
            <div className="mx-auto mt-6 max-w-3xl grid gap-4 sm:grid-cols-2">
              {publicWishes.map((w) => (
                <div key={w.id} className="border bg-white/70 p-5 text-left" style={{ borderColor: `${accent}66` }}>
                  <p className="text-sm italic">“{w.message}”</p>
                  <p className="mt-2 text-xs font-medium" style={{ color: primary }}>— {w.guestName}</p>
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
      <AmbientMotionLayer variant="gold-dust" active={opened} />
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
          theme={{ ...theme, accentColor: primary }}
          embedded={mode === 'preview'}
        />
      )}
      {ordered.map((s) => renderSection(s.type))}
      <footer className="border-t px-6 py-12 text-center" style={{ borderColor: `${accent}55` }}>
        <p className={`${headingClass} text-xl`} style={{ color: primary }}>{content.hashtag || content.monogram}</p>
        {mode !== 'editor' && <ShareStrip slug={invitationSlug} content={content} language={language} accent={primary} textColor={textColor} />}
        <p className="mt-8 text-xs opacity-55">{t.madeWith}</p>
      </footer>
      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={primary} bg={bg} />}
    </div>
  );
}
