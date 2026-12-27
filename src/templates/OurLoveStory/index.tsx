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
import type { TemplateRenderProps } from '../shared/types.ts';

export default function OurLoveStoryTemplate({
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
  const primary = '#7D4245';
  const bg = theme.backgroundColor;
  const textColor = theme.textColor;

  const ordered = [...content.sections]
    .filter((s) => s.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const renderSection = (type: string) => {
    switch (type) {
      case 'hero':
        return (
          <section key="hero" className="mx-auto max-w-5xl px-6 py-16">
            <div className="text-center">
              <p className="text-xs tracking-[0.26em] uppercase" style={{ color: primary }}>
                A Keepsake Chronicle
              </p>
              <h1 className={`${headingClass} mt-4 text-5xl font-normal italic sm:text-7xl`}>
                {content.groomName.split(' ')[0]} & {content.brideName.split(' ')[0]}
              </h1>
              <p className="mt-3 text-sm opacity-75">{formatReadableDate(content.weddingDate)} · {content.venueName}</p>
            </div>
            {content.couplePhotoUrl && (
              <div className="mx-auto mt-10 max-w-3xl bg-white p-3 shadow-sm border border-[#C49A6C]/35">
                <SafeImage
                  src={content.couplePhotoUrl}
                  alt={`${content.groomName} and ${content.brideName}`}
                  className="aspect-[16/10] w-full object-cover"
                />
                <p className="pt-3 text-center text-xs italic opacity-70">{content.blessingLine}</p>
              </div>
            )}
          </section>
        );
      case 'story':
        return content.milestones.length > 0 ? (
          <SafeReveal key="story" className="bg-[#F2E7DF]/70 px-6 py-20">
            <div className="mx-auto max-w-3xl">
              <h2 className={`${headingClass} text-center text-4xl italic`} style={{ color: primary }}>
                {t.ourStoryHeading}
              </h2>
              <div className="mt-12 space-y-10">
                {content.milestones.map((m, idx) => (
                  <div key={m.id} className="grid gap-4 sm:grid-cols-[120px_1fr] items-start border-b border-[#C49A6C]/35 pb-8">
                    <div>
                      <span className="text-xs uppercase tracking-[0.2em] opacity-60">Chapter {idx + 1}</span>
                      <p className={`${headingClass} tabular-nums text-3xl`} style={{ color: primary }}>{m.year}</p>
                    </div>
                    <div>
                      <h3 className={`${headingClass} text-2xl`}>{m.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed opacity-80">{m.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SafeReveal>
        ) : null;
      case 'message':
        return (
          <SafeReveal key="message" className="px-6 py-16 text-center">
            <div className="mx-auto max-w-xl">
              <h2 className={`${headingClass} text-3xl`} style={{ color: primary }}>{content.greetingHeading}</h2>
              <p className="mt-4 text-base leading-relaxed opacity-80">{content.invitationMessage}</p>
              <div className="mt-10">
                <ScratchRevealCard
                  groomName={content.groomName}
                  brideName={content.brideName}
                  weddingDate={content.weddingDate}
                  weddingTime={content.weddingTime}
                  accent={primary}
                  backgroundColor="#FFFFFF"
                  textColor={textColor}
                  headingFont={theme.headingFont}
                  foilStyle="rose"
                  label={language === 'ta' ? 'மணமக்கள் பெயர்களைக் காண கீறவும்' : 'Scratch the rose foil to reveal our date'}
                />
              </div>
            </div>
          </SafeReveal>
        );
      case 'couple':
        return (
          <SafeReveal key="couple" className="px-6 py-14">
            <div className="mx-auto max-w-3xl grid gap-8 text-center sm:grid-cols-2">
              <div className="bg-white p-7 border border-[#C49A6C]/30">
                <p className="text-xs tracking-[0.2em] uppercase" style={{ color: primary }}>{t.sonOf}</p>
                <h3 className={`${headingClass} mt-2 text-2xl`}>{content.groomName}</h3>
                <p className="mt-2 text-sm opacity-75">{content.groomParents}</p>
              </div>
              <div className="bg-white p-7 border border-[#C49A6C]/30">
                <p className="text-xs tracking-[0.2em] uppercase" style={{ color: primary }}>{t.daughterOf}</p>
                <h3 className={`${headingClass} mt-2 text-2xl`}>{content.brideName}</h3>
                <p className="mt-2 text-sm opacity-75">{content.brideParents}</p>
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
              surfaceBorder={`${accent}66`}
              headingClass={headingClass}
            />
          </SafeReveal>
        ) : null;
      case 'events':
        return (
          <SafeReveal key="events" className="px-6 py-18">
            <div className="mx-auto max-w-4xl">
              <h2 className={`${headingClass} text-center text-4xl italic`} style={{ color: primary }}>{t.scheduleHeading}</h2>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {content.events.map((ev) => (
                  <div key={ev.id} className="bg-white p-6 border border-[#C49A6C]/35">
                    <p className="tabular-nums text-xs font-medium" style={{ color: primary }}>{formatShortDate(ev.date)} · {ev.startTime}</p>
                    <h3 className={`${headingClass} mt-2 text-2xl`}>{ev.title}</h3>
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
          <SafeReveal key="gallery" className="bg-[#F2E7DF]/60 px-6 py-18">
            <div className="mx-auto max-w-4xl">
              <h2 className={`${headingClass} text-center text-4xl italic`} style={{ color: primary }}>{t.galleryHeading}</h2>
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                {content.photos.map((p) => (
                  <figure key={p.id} className="bg-white p-3 border border-[#C49A6C]/30">
                    <SafeImage src={p.url} alt={p.altText} className="aspect-[4/3] w-full object-cover" />
                    {p.caption && <figcaption className="pt-3 text-center text-xs italic opacity-70">{p.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          </SafeReveal>
        ) : null;
      case 'venue':
        return (
          <SafeReveal key="venue" className="px-6 py-16 text-center">
            <h2 className={`${headingClass} text-3xl`}>{content.venueName}</h2>
            <p className="mt-2 text-sm opacity-75">{content.venueAddress}</p>
            <VenueMapLink url={content.venueMapsUrl} label={t.getDirections} accent={primary} textColor={textColor} />
          </SafeReveal>
        );
      case 'rsvp':
        return content.allowRsvp ? (
          <SafeReveal key="rsvp" className="px-6 py-20">
            <div className="mx-auto max-w-2xl bg-white p-8 sm:p-12 border border-[#C49A6C]/40">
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
          <SafeReveal key="wishes" className="px-6 py-14">
            <div className="mx-auto max-w-3xl grid gap-4 sm:grid-cols-2">
              {publicWishes.map((w) => (
                <div key={w.id} className="bg-white border border-[#C49A6C]/30 p-5">
                  <p className="text-sm italic opacity-85">“{w.message}”</p>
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
      <AmbientMotionLayer variant="petals" active={opened} />
      {mode !== 'editor' && (
        <OpeningExperience
          isOpen={opened}
          onOpen={() => setOpened(true)}
          style="editorial"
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
      <footer className="border-t border-[#C49A6C]/30 px-6 py-12 text-center">
        <p className={`${headingClass} text-2xl italic`} style={{ color: primary }}>{content.hashtag || content.monogram}</p>
        {mode !== 'editor' && <ShareStrip slug={invitationSlug} content={content} language={language} accent={primary} textColor={textColor} />}
        <p className="mt-8 text-xs opacity-50">{t.madeWith}</p>
      </footer>
      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={primary} bg={bg} />}
    </div>
  );
}
