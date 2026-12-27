import { useState } from 'react';
import { Check, MapPin } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { formatReadableDate, formatShortDate } from '../../utils/format.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const LEAF_PHOTO = '/src/assets/images/karaikudi_banana_leaf_1798385754700.jpg';

const COURSE_ITEMS = [
  { id: 'sweet', label: '01. Payasam', ta: 'பாயாசம்', role: 'Wedding Blessing' },
  { id: 'vadai', label: '02. Vadai & Pazham', ta: 'வடை & பழம்', role: 'Couple & Parents' },
  { id: 'rice', label: '03. Kalyana Sadham', ta: 'கல்யாண சாதம்', role: 'Muhurtham Schedule' },
  { id: 'vethalai', label: '04. Vethalai Paaku', ta: 'வெற்றிலை பாக்கு', role: 'Feast RSVP' },
] as const;

type LeafTab = (typeof COURSE_ITEMS)[number]['id'];

export default function KalyanaVirundhuTemplate({
  content,
  language,
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [course, setCourse] = useState<LeafTab>('sweet');
  const isTa = language === 'ta';
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  return (
    <div
      className="min-h-screen w-full overflow-x-clip px-4 py-8 font-tamil-script sm:px-8 sm:py-12"
      style={{
        backgroundColor: '#193520',
        color: '#FAF7EE',
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 2px, transparent 2px, transparent 28px)',
      }}
    >
      <div className="mx-auto max-w-5xl">
        {/* Overhead Banana Leaf Feast Banner */}
        <header className="overflow-hidden border border-[#E5B53A]/40">
          <div className="relative h-64 sm:h-80">
            <SafeImage src={LEAF_PHOTO} alt="Traditional Chettinad banana leaf wedding feast" className="h-full w-full object-cover" />
            <div
              className="absolute inset-0 flex flex-col items-center justify-end px-6 pb-8 text-center"
              style={{ background: 'linear-gradient(180deg, rgba(25,53,32,0.18) 0%, rgba(25,53,32,0.9) 100%)' }}
            >
              <p className="text-[11px] font-semibold tracking-[0.26em] uppercase text-[#E5B53A]">
                {isTa ? 'செட்டிநாடு கல்யாண விருந்து அழைப்பு' : 'Karaikudi Banana-Leaf Feast Invitation'}
              </p>
              <h1 className="font-editorial mt-2 text-4xl font-semibold sm:text-6xl">
                {content.groomName} <span className="text-[#E5B53A]">&</span> {content.brideName}
              </h1>
              <p className="mt-1.5 text-xs text-[#FAF7EE]/85">{formatReadableDate(content.weddingDate)} · {content.venueName}</p>
            </div>
          </div>
        </header>

        {/* Interactive Overhead Vazhai Ilai (Banana Leaf) Serving Selector */}
        <nav className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Feast courses">
          {COURSE_ITEMS.map((item) => {
            const active = course === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCourse(item.id)}
                className="flex cursor-pointer flex-col items-center justify-center rounded-full border-2 px-4 py-4 text-center transition-colors"
                style={{
                  borderColor: active ? '#E5B53A' : 'rgba(229,181,58,0.3)',
                  backgroundColor: active ? '#E5B53A' : 'rgba(36,79,46,0.85)',
                  color: active ? '#193520' : '#FAF7EE',
                }}
              >
                <span className="text-xs font-bold">{isTa ? item.ta : item.label}</span>
                <span className="mt-0.5 text-[10px] opacity-80">{item.role}</span>
              </button>
            );
          })}
        </nav>

        {/* Serving Leaf Surface */}
        <main
          className="relative mt-6 rounded-[40px] border-2 p-8 sm:p-12"
          style={{
            backgroundColor: '#244F2E',
            borderColor: 'rgba(229,181,58,0.5)',
            backgroundImage: 'linear-gradient(180deg, transparent 49.5%, rgba(255,255,255,0.14) 50%, transparent 50.5%)',
          }}
        >
          {course === 'sweet' && (
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs tracking-[0.22em] uppercase text-[#E5B53A]">{content.blessingLine}</p>
              <h2 className="font-editorial mt-3 text-4xl font-semibold">{content.greetingHeading}</h2>
              <p className="mt-4 text-sm leading-[1.9] text-[#FAF7EE]/90">{content.invitationMessage}</p>
              <p className="mt-6 text-xs text-[#E5B53A]">
                {isTa ? 'இனிப்புப் பாயாசத்துடன் தொடங்கும் மங்கள விருந்து' : 'Served traditionally with warm paal payasam, crisp vadai, and filter coffee.'}
              </p>
            </div>
          )}

          {course === 'vadai' && (
            <div className="grid gap-8 text-center sm:grid-cols-2">
              <div className="rounded-3xl bg-[#193520]/60 p-7">
                <p className="text-xs uppercase text-[#E5B53A]">{isTa ? 'மணமகன் வீட்டார்' : 'Groom’s Family'}</p>
                <h3 className="font-editorial mt-2 text-3xl">{content.groomName}</h3>
                <p className="mt-2 text-xs text-[#FAF7EE]/80">{content.groomParents}</p>
              </div>
              <div className="rounded-3xl bg-[#193520]/60 p-7">
                <p className="text-xs uppercase text-[#E5B53A]">{isTa ? 'மணமகள் வீட்டார்' : 'Bride’s Family'}</p>
                <h3 className="font-editorial mt-2 text-3xl">{content.brideName}</h3>
                <p className="mt-2 text-xs text-[#FAF7EE]/80">{content.brideParents}</p>
              </div>
            </div>
          )}

          {course === 'rice' && (
            <div className="grid gap-5 md:grid-cols-3">
              {content.events.map((ev) => (
                <div key={ev.id} className="rounded-2xl border border-[#E5B53A]/35 bg-[#193520]/70 p-5 text-center">
                  <p className="tabular-nums text-xs font-semibold text-[#E5B53A]">{formatShortDate(ev.date)} · {ev.startTime}</p>
                  <h3 className="font-editorial mt-2 text-2xl">{isTa && ev.tamilTitle ? ev.tamilTitle : ev.title}</h3>
                  <p className="mt-2 text-xs font-medium">{ev.venue}</p>
                  <p className="mt-1.5 text-xs text-[#FAF7EE]/75">{ev.description}</p>
                  {ev.mapsUrl && (
                    <a href={ev.mapsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs text-[#E5B53A] underline">
                      <MapPin className="h-3.5 w-3.5" /> Directions
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          {course === 'vethalai' && (
            rsvp.submitted ? (
              <div className="py-8 text-center">
                <Check className="mx-auto h-10 w-10 text-[#E5B53A]" />
                <h3 className="font-editorial mt-3 text-3xl">Your leaf is reserved at the Virundhu!</h3>
              </div>
            ) : (
              <form onSubmit={rsvp.submit} className="mx-auto max-w-xl space-y-4">
                <h3 className="font-editorial text-center text-3xl text-[#E5B53A]">
                  {isTa ? 'இலை போட்டுக் காத்திருக்கிறோம் · வருகை உறுதி' : 'Reserve Your Banana Leaf Seat'}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Your Name *" className="rounded-full border border-[#E5B53A]/40 bg-[#193520]/75 px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:outline-none" />
                  <input type="number" min={1} max={15} value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value) || 1)} placeholder="Leaf Count" className="rounded-full border border-[#E5B53A]/40 bg-[#193520]/75 px-4 py-2.5 text-sm text-white focus:outline-none" />
                </div>
                <input value={rsvp.dietary} onChange={(e) => rsvp.setDietary(e.target.value)} placeholder="Feast preference (Vegetarian / Jain / Spice level)" className="w-full rounded-full border border-[#E5B53A]/40 bg-[#193520]/75 px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:outline-none" />
                <textarea rows={2} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Blessings for the newlyweds..." className="w-full rounded-2xl border border-[#E5B53A]/40 bg-[#193520]/75 px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:outline-none" />
                {rsvp.error && <p className="text-xs text-amber-200">{rsvp.error}</p>}
                <button type="submit" disabled={rsvp.submitting} className="w-full cursor-pointer rounded-full bg-[#E5B53A] py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#193520]">
                  {rsvp.submitting ? 'Reserving...' : 'Confirm Feast RSVP'}
                </button>
              </form>
            )
          )}
        </main>
      </div>
    </div>
  );
}
