import { useState } from 'react';
import { getLocaleStrings } from '../../config/i18n.ts';
import { SafeImage } from '../../components/SafeImage.tsx';
import {
  formatReadableDate,
  formatShortDate,
  getBodyFontClass,
} from '../../utils/format.ts';
import {
  CountdownBlock,
  MusicToggle,
  RsvpBlock,
  ShareStrip,
  VenueMapLink,
} from '../shared/InvitationSections.tsx';
import { OpeningExperience } from '../shared/OpeningExperience.tsx';
import { ScratchRevealCard } from '../shared/ScratchRevealCard.tsx';
import type { TemplateRenderProps } from '../shared/types.ts';

const MADRAS_BW_PHOTO = '/src/assets/images/tpl_madras_courtyard_bw_1798385193487.jpg';

export default function MadrasBroadsheetTemplate({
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
  const bodyClass = getBodyFontClass(theme.bodyFont);
  const ink = '#1A1714';
  const paper = '#F3ECE0';
  const crimson = '#8B3A2B';
  const rule = 'rgba(26,23,20,0.22)';

  const leadPhoto = content.couplePhotoUrl || MADRAS_BW_PHOTO;
  const firstGroom = content.groomName.split(' ')[0];
  const firstBride = content.brideName.split(' ')[0];

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-clip ${bodyClass}`}
      style={{
        backgroundColor: paper,
        color: ink,
        backgroundImage:
          'radial-gradient(rgba(26,23,20,0.03) 1px, transparent 0)',
        backgroundSize: '18px 18px',
      }}
    >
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
          theme={{ ...theme, backgroundColor: paper, textColor: ink, accentColor: crimson }}
          embedded={mode === 'preview'}
        />
      )}

      {/* Broadsheet Newspaper Container */}
      <article className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
        {/* Top Masthead Edition Bar */}
        <header className="border-y-2 border-[#1A1714] py-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1A1714]/30 pb-1.5 text-[10px] font-medium tracking-[0.2em] uppercase">
            <span>{language === 'ta' ? 'சென்னைச் சிறப்புப் பதிப்பு' : 'Special Wedding Edition'}</span>
            <span className="tabular-nums">{formatReadableDate(content.weddingDate)}</span>
            <span>{content.hashtag || 'Vol. I · Keepsake Issue'}</span>
          </div>

          <div className="py-5 text-center">
            <h1 className="font-playfair-script text-4xl font-bold tracking-tight sm:text-6xl">
              {language === 'ta' ? 'மதராஸ் திருமணச் செய்தி' : 'The Wedding Chronicle'}
            </h1>
            <p className="mt-1.5 text-[11px] tracking-[0.24em] uppercase" style={{ color: crimson }}>
              {content.blessingLine}
            </p>
          </div>
        </header>

        {/* Banner Headline */}
        <section className="border-b border-[#1A1714]/30 py-7 text-center">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase" style={{ color: crimson }}>
            {language === 'ta' ? 'இனிதே நிச்சயிக்கப்பட்ட திருமணம்' : 'Extra · Two Families Celebrate One Joyful Union'}
          </p>
          <h2 className="font-editorial mt-2 text-4xl font-semibold leading-[1.04] tracking-tight sm:text-6xl">
            {content.groomName} <span className="italic font-normal" style={{ color: crimson }}>weds</span> {content.brideName}
          </h2>
        </section>

        {/* 3-Column Broadsheet Front Page */}
        <section className="grid gap-8 border-b-2 border-[#1A1714] py-8 lg:grid-cols-12">
          {/* Left Column — Family Notes & Almanac */}
          <div className="space-y-6 lg:col-span-3 lg:border-r lg:pr-6" style={{ borderColor: rule }}>
            <div className="border-b pb-5" style={{ borderColor: rule }}>
              <p className="text-[10px] font-semibold tracking-[0.2em] uppercase" style={{ color: crimson }}>
                {language === 'ta' ? 'பஞ்சாங்கக் குறிப்பு' : 'Muhurtham Almanac'}
              </p>
              <p className="font-editorial mt-2 text-2xl font-semibold">{formatShortDate(content.weddingDate)}</p>
              <p className="mt-1 text-xs leading-relaxed opacity-80">{content.weddingTime}</p>
              {content.muhurthamNote && (
                <p className="mt-2 text-xs italic opacity-75">{content.muhurthamNote}</p>
              )}
            </div>

            <div className="border-b pb-5" style={{ borderColor: rule }}>
              <p className="text-[10px] font-semibold tracking-[0.2em] uppercase" style={{ color: crimson }}>
                {t.sonOf}
              </p>
              <p className="font-editorial mt-1 text-xl font-semibold">{content.groomName}</p>
              <p className="mt-1 text-xs leading-relaxed opacity-80">{content.groomParents}</p>
            </div>

            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] uppercase" style={{ color: crimson }}>
                {t.daughterOf}
              </p>
              <p className="font-editorial mt-1 text-xl font-semibold">{content.brideName}</p>
              <p className="mt-1 text-xs leading-relaxed opacity-80">{content.brideParents}</p>
            </div>

            <div className="border-t pt-5" style={{ borderColor: rule }}>
              <p className="text-[10px] font-semibold tracking-[0.2em] uppercase" style={{ color: crimson }}>
                {t.venueHeading}
              </p>
              <p className="mt-1 text-sm font-semibold">{content.venueName}</p>
              <p className="mt-1 text-xs opacity-75">{content.venueAddress}</p>
              <VenueMapLink url={content.venueMapsUrl} label={t.getDirections} accent={crimson} textColor={ink} />
            </div>
          </div>

          {/* Center Lead Feature Photo + Drop Cap Article */}
          <div className="lg:col-span-6 lg:border-r lg:pr-6" style={{ borderColor: rule }}>
            <figure className="border border-[#1A1714]/25 bg-[#EAE0D0] p-2">
              <SafeImage
                src={MADRAS_BW_PHOTO}
                alt="Traditional Madras wedding courtyard ceremony"
                className="aspect-[4/3] w-full object-cover grayscale contrast-110"
              />
              <figcaption className="mt-2 flex items-center justify-between gap-2 text-[11px] italic opacity-75">
                <span>Fig. 1 — Morning courtyard rituals & brass lamp</span>
                <span className="tabular-nums">{content.weddingDate.slice(0, 4)}</span>
              </figcaption>
            </figure>

            <h3 className="font-editorial mt-6 text-2xl font-semibold">
              {content.greetingHeading}
            </h3>
            <p className="mt-3 text-sm leading-[1.85] opacity-90 first-letter:float-left first-letter:mr-2.5 first-letter:font-serif first-letter:text-5xl first-letter:font-bold first-letter:leading-none first-letter:text-[#8B3A2B]">
              {content.invitationMessage}
            </p>

            {/* Story Columns */}
            {content.milestones.length > 0 && (
              <div className="mt-7 border-t pt-5" style={{ borderColor: rule }}>
                <p className="text-[10px] font-semibold tracking-[0.22em] uppercase" style={{ color: crimson }}>
                  {language === 'ta' ? 'காதல் செய்தி' : 'From the Archives · How They Met'}
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  {content.milestones.map((m) => (
                    <div key={m.id} className="border-t pt-2.5" style={{ borderColor: rule }}>
                      <span className="tabular-nums text-[11px] font-bold" style={{ color: crimson }}>{m.year}</span>
                      <h4 className="font-editorial mt-0.5 text-lg font-semibold leading-tight">{m.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed opacity-80">{m.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column — Classifieds-style Event Schedule */}
          <div className="space-y-5 lg:col-span-3">
            <div className="border-2 border-[#1A1714] p-4">
              <p className="border-b border-[#1A1714]/30 pb-2 text-center text-[10px] font-bold tracking-[0.22em] uppercase">
                {language === 'ta' ? 'நிகழ்ச்சி நிரல்' : 'Order of Ceremonies'}
              </p>
              <div className="mt-3 divide-y divide-[#1A1714]/20">
                {content.events.map((ev, idx) => (
                  <div key={ev.id} className="py-3.5 first:pt-1 last:pb-1">
                    <p className="tabular-nums text-[10px] font-semibold uppercase" style={{ color: crimson }}>
                      0{idx + 1} · {formatShortDate(ev.date)}
                    </p>
                    <h4 className="font-editorial mt-0.5 text-xl font-semibold leading-tight">
                      {language === 'ta' && ev.tamilTitle ? ev.tamilTitle : ev.title}
                    </h4>
                    <p className="mt-1 text-[11px] font-medium">{ev.startTime} · {ev.venue}</p>
                    <p className="mt-1 text-[11px] leading-relaxed opacity-75">{ev.description}</p>
                    <VenueMapLink url={ev.mapsUrl} label="Map" accent={crimson} textColor={ink} />
                  </div>
                ))}
              </div>
            </div>

            {leadPhoto && (
              <figure className="border border-[#1A1714]/20 p-1.5">
                <SafeImage
                  src={leadPhoto}
                  alt={`${firstGroom} and ${firstBride}`}
                  className="aspect-[4/3] w-full object-cover sepia-[0.2]"
                />
                <figcaption className="mt-1.5 text-center text-[10px] italic opacity-70">
                  {firstGroom} & {firstBride}
                </figcaption>
              </figure>
            )}
          </div>
        </section>

        {/* Scratch-to-Reveal Keepsake & Countdown Strip */}
        <section className="grid items-center gap-8 border-b border-[#1A1714]/30 py-10 md:grid-cols-2">
          <ScratchRevealCard
            groomName={content.groomName}
            brideName={content.brideName}
            weddingDate={content.weddingDate}
            weddingTime={content.weddingTime}
            accent={crimson}
            backgroundColor="#FAF5EC"
            textColor={ink}
            headingFont="playfair"
            foilStyle="copper"
            label={language === 'ta' ? 'மணமக்கள் பெயர்களைக் காண கீறவும்' : 'Press Seal · Scratch to reveal names'}
          />
          {content.showCountdown && (
            <CountdownBlock
              weddingDate={content.weddingDate}
              language={language}
              accent={crimson}
              textColor={ink}
              surfaceBorder="rgba(26,23,20,0.28)"
              headingClass="font-editorial"
            />
          )}
        </section>

        {/* Photo Press Gallery */}
        {content.photos.length > 0 && (
          <section className="border-b border-[#1A1714]/30 py-10">
            <p className="text-center text-[10px] font-semibold tracking-[0.22em] uppercase" style={{ color: crimson }}>
              {language === 'ta' ? 'புகைப்படப் பகுதி' : 'Photographic Supplement'}
            </p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {content.photos.map((p, idx) => (
                <figure key={p.id} className="border border-[#1A1714]/20 bg-[#EAE0D0]/60 p-2">
                  <SafeImage src={p.url} alt={p.altText} className="aspect-[16/10] w-full object-cover sepia-[0.15]" />
                  <figcaption className="mt-2 text-[11px] italic opacity-75">
                    Fig. {idx + 2} — {p.caption || p.altText}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Perforated Clip-Out RSVP Coupon */}
        {content.allowRsvp && (
          <section className="py-10">
            <div className="mx-auto max-w-2xl border-2 border-dashed border-[#1A1714]/55 bg-[#FAF5EC] p-6 sm:p-10">
              <p className="mb-4 text-center text-[10px] font-semibold tracking-[0.26em] uppercase" style={{ color: crimson }}>
                ✂ {language === 'ta' ? 'பதில் படிவம் · வருகையை உறுதிசெய்யவும்' : 'Clip-Out Reply Coupon · RSVP Before ' + (content.rsvpDeadline || content.weddingDate)}
              </p>
              <RsvpBlock
                content={content}
                language={language}
                theme={{ ...theme, backgroundColor: '#FAF5EC', textColor: ink, accentColor: crimson }}
                invitationSlug={invitationSlug}
                mode={mode}
                headingClass="font-editorial"
                onRsvpSubmitted={onRsvpSubmitted}
              />
            </div>
          </section>
        )}

        {/* Letters to the Editor (Wishes) */}
        {publicWishes.length > 0 && (
          <section className="border-t border-[#1A1714]/30 py-10">
            <p className="text-center text-[10px] font-semibold tracking-[0.22em] uppercase" style={{ color: crimson }}>
              {language === 'ta' ? 'வாழ்த்துக் கடிதங்கள்' : 'Letters to the Couple'}
            </p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {publicWishes.map((w) => (
                <div key={w.id} className="border-b border-[#1A1714]/20 pb-4">
                  <p className="font-editorial text-lg italic leading-snug">“{w.message}”</p>
                  <p className="mt-2 text-xs font-semibold">— {w.guestName}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="border-t-2 border-[#1A1714] pt-6 text-center">
          {mode !== 'editor' && (
            <ShareStrip slug={invitationSlug} content={content} language={language} accent={crimson} textColor={ink} />
          )}
          <p className="mt-6 text-[11px] opacity-60">{t.madeWith}</p>
        </footer>
      </article>

      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={crimson} bg={paper} />}
    </div>
  );
}
