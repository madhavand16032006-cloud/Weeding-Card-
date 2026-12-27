import { useMemo, useState } from 'react';
import { CalendarDays } from 'lucide-react';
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
import { TempleBlessingLamp } from '../shared/TempleBlessingLamp.tsx';
import type { TemplateRenderProps } from '../shared/types.ts';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function PanchangamCalendarTemplate({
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
  const isTa = language === 'ta';

  const paper = '#FAF4E6';
  const saffron = '#A64212';
  const teal = '#1B4D47';
  const ink = '#2A1B12';

  const parsedDate = useMemo(() => {
    const d = new Date(`${content.weddingDate}T00:00:00`);
    return Number.isNaN(d.getTime()) ? new Date(2027, 1, 14) : d;
  }, [content.weddingDate]);

  const year = parsedDate.getFullYear();
  const month = parsedDate.getMonth();
  const weddingDay = parsedDate.getDate();
  const monthName = parsedDate.toLocaleDateString(isTa ? 'ta-IN' : 'en-IN', { month: 'long', year: 'numeric' });
  const weekdayName = parsedDate.toLocaleDateString(isTa ? 'ta-IN' : 'en-IN', { weekday: 'long' });

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) cells.push(d);
    return cells;
  }, [year, month]);

  const eventDays = useMemo(() => {
    const map = new Map<number, typeof content.events>();
    content.events.forEach((ev) => {
      const ed = new Date(`${ev.date}T00:00:00`);
      if (!Number.isNaN(ed.getTime()) && ed.getMonth() === month && ed.getFullYear() === year) {
        const list = map.get(ed.getDate()) || [];
        list.push(ev);
        map.set(ed.getDate(), list);
      }
    });
    return map;
  }, [content.events, month, year]);

  const [selectedDay, setSelectedDay] = useState<number>(weddingDay);
  const selectedEvents = eventDays.get(selectedDay) || content.events;

  return (
    <div className="relative min-h-screen w-full overflow-x-clip font-tamil-script" style={{ backgroundColor: paper, color: ink }}>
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
          theme={{ ...theme, backgroundColor: '#4E1D0C', textColor: paper, accentColor: '#E5BC74' }}
          embedded={mode === 'preview'}
        />
      )}

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8 sm:py-14">
        {/* Daily Tear-Off Panchangam Sheet Header */}
        <section className="overflow-hidden border-2 bg-white shadow-sm" style={{ borderColor: saffron }}>
          <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-3 text-xs font-medium text-white" style={{ backgroundColor: saffron }}>
            <span>{isTa ? 'சுப முகூர்த்த தினசரி நாட்காட்டி' : 'Auspicious Muhurtham Almanac Sheet'}</span>
            <span className="tabular-nums">{content.weddingDate}</span>
          </div>

          <div className="grid md:grid-cols-12">
            {/* Big Tear-Off Date Block */}
            <div className="flex flex-col items-center justify-center border-b p-8 text-center md:col-span-5 md:border-b-0 md:border-r" style={{ borderColor: `${saffron}35`, backgroundColor: '#FFF9EE' }}>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase" style={{ color: teal }}>
                {monthName}
              </p>
              <p className="font-editorial tabular-nums my-2 text-8xl font-bold leading-none sm:text-9xl" style={{ color: saffron }}>
                {String(weddingDay).padStart(2, '0')}
              </p>
              <p className="text-base font-semibold" style={{ color: teal }}>{weekdayName}</p>
              <p className="mt-3 text-xs font-medium opacity-75">{content.weddingTime}</p>
              {content.muhurthamNote && (
                <p className="mt-2 max-w-xs text-[11px] italic" style={{ color: saffron }}>
                  {content.muhurthamNote}
                </p>
              )}
            </div>

            {/* Right Interactive Couple Summary + Calendar Grid */}
            <div className="p-6 sm:p-8 md:col-span-7">
              <div className="border-b pb-5 text-center md:text-left" style={{ borderColor: `${saffron}25` }}>
                <p className="text-[11px] font-medium tracking-[0.18em] uppercase" style={{ color: teal }}>
                  {content.blessingLine}
                </p>
                <h1 className="font-editorial mt-2 text-4xl font-semibold sm:text-5xl" style={{ color: ink }}>
                  {content.groomName} <span style={{ color: saffron }}>&</span> {content.brideName}
                </h1>
                <p className="mt-2 text-xs opacity-75">{content.venueName} · {content.venueAddress}</p>
              </div>

              {/* Real Interactive Month Calendar Grid */}
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5" style={{ color: teal }}>
                    <CalendarDays className="h-4 w-4" />
                    {isTa ? 'நாளைத் தேர்வு செய்க' : 'Tap an auspicious date'}
                  </span>
                  <span className="text-[11px] opacity-60">{monthName}</span>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase opacity-55">
                  {WEEKDAYS.map((wd) => (
                    <div key={wd} className="py-1">{wd}</div>
                  ))}
                </div>
                <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
                  {calendarCells.map((day, idx) => {
                    if (day === null) return <div key={`empty-${idx}`} />;
                    const hasEvents = eventDays.has(day);
                    const isWedding = day === weddingDay;
                    const isSelected = day === selectedDay;
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setSelectedDay(day)}
                        className={`tabular-nums flex h-9 cursor-pointer flex-col items-center justify-center rounded-sm border text-xs font-medium transition-colors ${
                          isSelected
                            ? 'border-[#A64212] bg-[#A64212] text-white'
                            : isWedding
                            ? 'border-[#A64212] bg-[#FCEBD8] text-[#A64212]'
                            : hasEvents
                            ? 'border-[#1B4D47]/40 bg-[#E6F1EE] text-[#1B4D47]'
                            : 'border-transparent hover:bg-[#FAF4E6]'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Events for Selected Date */}
        <section className="mt-10 border border-[#1B4D47]/20 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1B4D47]/15 pb-4">
            <h2 className="font-editorial text-3xl font-semibold" style={{ color: teal }}>
              {eventDays.has(selectedDay)
                ? `${formatShortDate(`${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`)} — ${isTa ? 'நிகழ்ச்சிகள்' : 'Scheduled Ceremonies'}`
                : t.scheduleHeading}
            </h2>
            <span className="text-xs opacity-60">{formatReadableDate(content.weddingDate)}</span>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {selectedEvents.map((ev) => (
              <div key={ev.id} className="border bg-[#FAF4E6]/65 p-5" style={{ borderColor: `${saffron}30` }}>
                <p className="tabular-nums text-xs font-semibold" style={{ color: saffron }}>
                  {formatShortDate(ev.date)} · {ev.startTime}
                </p>
                <h3 className="font-editorial mt-1.5 text-2xl font-semibold">
                  {isTa && ev.tamilTitle ? ev.tamilTitle : ev.title}
                </h3>
                <p className="mt-1.5 text-xs font-medium">{ev.venue}</p>
                <p className="mt-1.5 text-xs leading-relaxed opacity-75">{ev.description}</p>
                <VenueMapLink url={ev.mapsUrl} label={t.getDirections} accent={teal} textColor={ink} />
              </div>
            ))}
          </div>
        </section>

        {/* Family Credits + Temple Lamp + Scratch Reveal */}
        <section className="mt-12 grid items-center gap-10 md:grid-cols-2">
          <ScratchRevealCard
            groomName={content.groomName}
            brideName={content.brideName}
            weddingDate={content.weddingDate}
            weddingTime={content.weddingTime}
            accent={saffron}
            backgroundColor="#FFFFFF"
            textColor={ink}
            headingFont="cormorant"
            foilStyle="copper"
            label={isTa ? 'மணமக்கள் பெயர்களைக் காண கீறவும்' : 'Scratch to reveal the auspicious names'}
          />
          <TempleBlessingLamp
            coupleLabel={`${content.groomName.split(' ')[0]} & ${content.brideName.split(' ')[0]}`}
            accent={saffron}
            textColor={ink}
            tamil={isTa}
          />
        </section>

        {content.showCountdown && (
          <section className="mt-12">
            <CountdownBlock
              weddingDate={content.weddingDate}
              language={language}
              accent={teal}
              textColor={ink}
              surfaceBorder="rgba(27,77,71,0.28)"
              headingClass="font-editorial"
            />
          </section>
        )}

        {/* Tear-Off Almanac RSVP Slip */}
        {content.allowRsvp && (
          <section className="mt-12 border-2 border-dashed bg-white p-6 sm:p-10" style={{ borderColor: `${teal}66` }}>
            <p className="mb-3 text-center text-xs font-semibold tracking-[0.2em] uppercase" style={{ color: teal }}>
              {isTa ? 'பதில் சீட்டு · வருகையை உறுதிப்படுத்தவும்' : 'Tear-Off Almanac Reply Slip · RSVP'}
            </p>
            <RsvpBlock
              content={content}
              language={language}
              theme={{ ...theme, backgroundColor: '#FFFFFF', textColor: ink, accentColor: teal }}
              invitationSlug={invitationSlug}
              mode={mode}
              headingClass="font-editorial"
              onRsvpSubmitted={onRsvpSubmitted}
            />
          </section>
        )}

        {publicWishes.length > 0 && (
          <section className="mt-12 grid gap-4 sm:grid-cols-2">
            {publicWishes.map((w) => (
              <div key={w.id} className="border bg-white p-5" style={{ borderColor: `${saffron}30` }}>
                <p className="text-sm italic">“{w.message}”</p>
                <p className="mt-2 text-xs font-semibold" style={{ color: saffron }}>— {w.guestName}</p>
              </div>
            ))}
          </section>
        )}

        <footer className="mt-12 border-t pt-8 text-center" style={{ borderColor: `${saffron}30` }}>
          {mode !== 'editor' && (
            <ShareStrip slug={invitationSlug} content={content} language={language} accent={teal} textColor={ink} />
          )}
          <p className="mt-6 text-xs opacity-60">{t.madeWith}</p>
        </footer>
      </main>

      {mode === 'live' && <MusicToggle musicUrl={content.musicUrl} language={language} accent={saffron} bg={paper} />}
    </div>
  );
}
