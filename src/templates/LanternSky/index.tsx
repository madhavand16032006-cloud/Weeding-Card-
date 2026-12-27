import { useState, type FormEvent } from 'react';
import { Flame, Send } from 'lucide-react';
import { getLocaleStrings } from '../../config/i18n.ts';
import { formatReadableDate, formatShortDate } from '../../utils/format.ts';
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

interface SkyLantern {
  id: string;
  sender: string;
  wish: string;
  left: string;
  delay: string;
  duration: string;
}

const DEFAULT_LANTERNS: SkyLantern[] = [
  { id: 'l-1', sender: 'Amma & Appa', wish: 'Endless joy & grace', left: '12%', delay: '0s', duration: '18s' },
  { id: 'l-2', sender: 'Aravind & Meera', wish: 'Warmest wishes always', left: '34%', delay: '3.2s', duration: '21s' },
  { id: 'l-3', sender: 'Priya Friends', wish: 'Cheers to forever', left: '62%', delay: '1.6s', duration: '19s' },
  { id: 'l-4', sender: 'Thatha & Paati', wish: 'May you prosper', left: '84%', delay: '4.5s', duration: '23s' },
];

export default function LanternSkyTemplate({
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
  const [lanterns, setLanterns] = useState<SkyLantern[]>(() => {
    const fromWishes = publicWishes.slice(0, 4).map((w, idx) => ({
      id: w.id,
      sender: w.guestName,
      wish: w.message.slice(0, 32),
      left: `${16 + idx * 21}%`,
      delay: `${idx * 1.8}s`,
      duration: `${18 + idx * 2}s`,
    }));
    return fromWishes.length > 0 ? [...fromWishes, ...DEFAULT_LANTERNS.slice(0, 2)] : DEFAULT_LANTERNS;
  });
  const [senderInput, setSenderInput] = useState('');
  const [wishInput, setWishInput] = useState('');
  const [releasedNotice, setReleasedNotice] = useState('');
  const t = getLocaleStrings(language);

  const sky = '#0F1A2E';
  const amber = '#F4B860';
  const moon = '#EEF1F7';

  const handleRelease = (e: FormEvent) => {
    e.preventDefault();
    const sender = senderInput.trim() || 'Well Wisher';
    const wish = wishInput.trim() || 'Blessings for a luminous life';
    const next: SkyLantern = {
      id: `user-${Date.now()}`,
      sender,
      wish,
      left: `${14 + Math.floor(Math.random() * 72)}%`,
      delay: '0s',
      duration: '17s',
    };
    setLanterns((prev) => [next, ...prev.slice(0, 9)]);
    setSenderInput('');
    setWishInput('');
    setReleasedNotice(`Your lantern from ${sender} is rising into the night sky.`);
    window.setTimeout(() => setReleasedNotice(''), 5000);
  };

  return (
    <div
      className="relative min-h-screen w-full overflow-x-clip"
      style={{
        background: 'linear-gradient(180deg, #091120 0%, #0F1A2E 45%, #1A2438 100%)',
        color: moon,
      }}
    >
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
          theme={{ ...theme, backgroundColor: sky, textColor: moon, accentColor: amber }}
          embedded={mode === 'preview'}
        />
      )}

      {/* Interactive Floating Sky Lantern Hero */}
      <section className="relative min-h-[82vh] overflow-hidden px-5 py-16">
        {/* Subtle starfield dots */}
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              'radial-gradient(1px 1px at 14% 22%, #fff 100%, transparent), radial-gradient(1.5px 1.5px at 38% 12%, #fff 100%, transparent), radial-gradient(1px 1px at 72% 18%, #F4B860 100%, transparent), radial-gradient(1px 1px at 88% 36%, #fff 100%, transparent), radial-gradient(1.5px 1.5px at 26% 64%, #fff 100%, transparent), radial-gradient(1px 1px at 64% 58%, #F4B860 100%, transparent)',
          }}
        />

        {/* Rising Paper Lanterns */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {opened &&
            lanterns.map((lantern) => (
              <div
                key={lantern.id}
                className="animate-lantern-rise absolute bottom-4 flex w-28 flex-col items-center text-center"
                style={{
                  left: lantern.left,
                  animationDelay: lantern.delay,
                  animationDuration: lantern.duration,
                }}
              >
                <div
                  className="flex h-16 w-12 flex-col items-center justify-center rounded-t-xl rounded-b-md border border-[#FFE1A6]/70 px-1"
                  style={{
                    background: 'radial-gradient(circle at 50% 65%, #FFF4D2 0%, #F4B860 60%, #C76E28 100%)',
                    boxShadow: '0 0 28px rgba(244,184,96,0.55)',
                    color: '#2B1606',
                  }}
                >
                  <Flame className="h-3.5 w-3.5 opacity-80" />
                </div>
                <span className="mt-1.5 text-[9px] font-medium text-[#FBE1B2]/85 drop-shadow">
                  {lantern.sender}
                </span>
              </div>
            ))}
        </div>

        {/* Center Hero Text + Interactive Lantern Release Form */}
        <div className="relative z-10 mx-auto flex min-h-[68vh] max-w-2xl flex-col items-center justify-center text-center">
          <p className="text-[11px] tracking-[0.3em] uppercase" style={{ color: amber }}>
            {language === 'ta' ? 'விளக்குத் திருவிழா அழைப்பிதழ்' : 'Release A Blessing Into The Sky'}
          </p>
          <h1 className="font-editorial mt-4 text-5xl font-medium leading-[1.06] sm:text-7xl">
            {content.groomName.split(' ')[0]} <span className="italic font-normal" style={{ color: amber }}>&</span> {content.brideName.split(' ')[0]}
          </h1>
          <p className="mt-3 text-sm opacity-85">{formatReadableDate(content.weddingDate)} · {content.venueName}</p>
          <p className="mt-4 max-w-lg text-sm leading-relaxed opacity-75">{content.invitationMessage}</p>

          <form
            onSubmit={handleRelease}
            className="mt-8 w-full max-w-md border border-[#F4B860]/35 bg-[#0B1322]/75 p-5 text-left backdrop-blur-sm"
          >
            <p className="text-center text-xs font-medium" style={{ color: amber }}>
              Light & Release Your Sky Lantern
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={senderInput}
                onChange={(e) => setSenderInput(e.target.value)}
                placeholder="Your name"
                className="border border-[#F4B860]/25 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-white/45 focus:border-[#F4B860] focus:outline-none"
              />
              <input
                type="text"
                value={wishInput}
                onChange={(e) => setWishInput(e.target.value)}
                placeholder="Short blessing"
                className="border border-[#F4B860]/25 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-white/45 focus:border-[#F4B860] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F1A2E] transition-opacity hover:opacity-90"
              style={{ backgroundColor: amber }}
            >
              <Send className="h-3.5 w-3.5" />
              Release Lantern
            </button>
            {releasedNotice && (
              <p className="mt-2.5 text-center text-[11px]" style={{ color: amber }}>
                {releasedNotice}
              </p>
            )}
          </form>
        </div>
      </section>

      <main className="mx-auto max-w-4xl px-5 pb-16 sm:px-8">
        <section className="grid items-center gap-10 border-t border-[#F4B860]/20 py-14 md:grid-cols-2">
          <div className="space-y-4">
            <h2 className="font-editorial text-3xl" style={{ color: amber }}>
              {content.greetingHeading}
            </h2>
            <p className="text-sm opacity-80">{content.blessingLine}</p>
            <div className="grid gap-4 border-t border-[#F4B860]/15 pt-4 text-xs sm:grid-cols-2">
              <div>
                <p className="opacity-55">{t.sonOf}</p>
                <p className="mt-1 font-medium">{content.groomName}</p>
                <p className="opacity-70">{content.groomParents}</p>
              </div>
              <div>
                <p className="opacity-55">{t.daughterOf}</p>
                <p className="mt-1 font-medium">{content.brideName}</p>
                <p className="opacity-70">{content.brideParents}</p>
              </div>
            </div>
          </div>
          <ScratchRevealCard
            groomName={content.groomName}
            brideName={content.brideName}
            weddingDate={content.weddingDate}
            weddingTime={content.weddingTime}
            accent={amber}
            backgroundColor="#162238"
            textColor={moon}
            headingFont="cormorant"
            foilStyle="gold"
            label="Scratch the starlight foil to reveal"
          />
        </section>

        {content.showCountdown && (
          <section className="py-10">
            <CountdownBlock
              weddingDate={content.weddingDate}
              language={language}
              accent={amber}
              textColor={moon}
              surfaceBorder="rgba(244,184,96,0.3)"
              headingClass="font-editorial"
            />
          </section>
        )}

        <section className="py-12">
          <h2 className="font-editorial text-center text-4xl" style={{ color: amber }}>
            {t.scheduleHeading}
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {content.events.map((ev) => (
              <div key={ev.id} className="border border-[#F4B860]/25 bg-white/5 p-6 text-center">
                <p className="tabular-nums text-xs" style={{ color: amber }}>
                  {formatShortDate(ev.date)} · {ev.startTime}
                </p>
                <h3 className="font-editorial mt-2 text-2xl">{ev.title}</h3>
                <p className="mt-2 text-xs font-medium">{ev.venue}</p>
                <p className="mt-2 text-xs opacity-70">{ev.description}</p>
                <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent={amber} textColor={moon} />
              </div>
            ))}
          </div>
        </section>

        {content.allowRsvp && (
          <section className="mt-8 border border-[#F4B860]/30 bg-[#0B1322]/75 p-6 sm:p-10">
            <RsvpBlock
              content={content}
              language={language}
              theme={{ ...theme, backgroundColor: '#0B1322', textColor: moon, accentColor: amber }}
              invitationSlug={invitationSlug}
              mode={mode}
              headingClass="font-editorial"
              onRsvpSubmitted={onRsvpSubmitted}
            />
          </section>
        )}

        <footer className="mt-14 border-t border-[#F4B860]/20 pt-8 text-center">
          {mode !== 'editor' && (
            <ShareStrip slug={invitationSlug} content={content} language={language} accent={amber} textColor={moon} />
          )}
          <p className="mt-6 text-xs opacity-45">{t.madeWith}</p>
        </footer>
      </main>

      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={amber} bg={sky} />}
    </div>
  );
}
