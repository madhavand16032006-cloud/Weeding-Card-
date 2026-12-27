import { useState } from 'react';
import { Check, MapPin } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { formatReadableDate, formatShortDate } from '../../utils/format.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const SILK_PHOTO = '/src/assets/images/karaikudi_kandaangi_silk_1798385758863.jpg';

const LOOM_SWATCHES = [
  { id: 'kumkum', name: 'Kumkum', bg: '#7A1F2B', deep: '#4E1119' },
  { id: 'peacock', name: 'Peacock', bg: '#124E57', deep: '#0B3036' },
  { id: 'turmeric', name: 'Turmeric', bg: '#8C5B12', deep: '#5A3A09' },
] as const;

export default function KooraiPattuTemplate({
  content,
  language,
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [swatchIdx, setSwatchIdx] = useState(0);
  const swatch = LOOM_SWATCHES[swatchIdx];
  const isTa = language === 'ta';
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const zari = '#DEB55A';
  const cream = '#FBF4E4';

  return (
    <div className="min-h-screen w-full overflow-x-clip font-tamil-script" style={{ backgroundColor: cream, color: '#2B1618' }}>
      {/* Live Handloom Silk Swatch Selector Strip */}
      <div className="border-b px-4 py-3 text-center text-xs" style={{ backgroundColor: swatch.deep, borderColor: zari, color: cream }}>
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-3">
          <span className="tracking-[0.2em] uppercase text-[10px]" style={{ color: zari }}>
            {isTa ? 'பட்டு நிறத்தை மாற்றவும்' : 'Change Kandaangi Border Weave'}
          </span>
          {LOOM_SWATCHES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSwatchIdx(idx)}
              className="inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1 text-[11px]"
              style={{
                borderColor: swatchIdx === idx ? zari : 'rgba(222,181,90,0.35)',
                backgroundColor: s.bg,
                color: cream,
              }}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Unrolling Silk Saree Pallu Hero */}
      <section className="grid lg:grid-cols-12" style={{ backgroundColor: swatch.bg, color: cream }}>
        <div className="flex flex-col justify-center p-8 sm:p-14 lg:col-span-6">
          <div className="h-1 w-20" style={{ backgroundColor: zari }} />
          <p className="mt-5 text-[11px] font-medium tracking-[0.26em] uppercase" style={{ color: zari }}>
            {isTa ? 'காரைக்குடி கண்டாங்கிப் பட்டு' : 'Handloom Kandaangi & Zari · Karaikudi'}
          </p>
          <h1 className="font-editorial mt-4 text-5xl font-medium leading-[1.02] sm:text-6xl">
            {content.groomName}
            <span className="block italic font-normal" style={{ color: zari }}>& {content.brideName}</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed opacity-85">{content.invitationMessage}</p>
          <div className="mt-8 border-t pt-5 text-xs" style={{ borderColor: `${zari}55` }}>
            <p className="font-semibold" style={{ color: zari }}>{formatReadableDate(content.weddingDate)} · {content.weddingTime}</p>
            <p className="mt-1 opacity-80">{content.venueName}</p>
          </div>
        </div>
        <div className="relative overflow-hidden border-t-4 lg:col-span-6 lg:border-l-4 lg:border-t-0" style={{ borderColor: zari }}>
          <SafeImage src={SILK_PHOTO} alt="Chettinad Kandaangi handloom silk sarees with mullai jasmine" className="h-full min-h-[380px] w-full object-cover" />
        </div>
      </section>

      {/* Woven Gold Zari Band Divider */}
      <div
        className="h-5 w-full"
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, ${zari} 0px, ${zari} 8px, ${swatch.deep} 8px, ${swatch.deep} 16px)`,
        }}
      />

      {/* Horizontal Silk Weave Bands — Alternating Warp & Weft */}
      <section className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
        <div className="grid gap-8 border-b pb-12 sm:grid-cols-2" style={{ borderColor: `${swatch.bg}25` }}>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase" style={{ color: swatch.bg }}>
              {isTa ? 'மணமகன்' : 'Warp · Groom'}
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-semibold">{content.groomName}</h2>
            <p className="mt-2 text-sm opacity-75">{content.groomParents}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase" style={{ color: swatch.bg }}>
              {isTa ? 'மணமகள்' : 'Weft · Bride'}
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-semibold">{content.brideName}</h2>
            <p className="mt-2 text-sm opacity-75">{content.brideParents}</p>
          </div>
        </div>

        {/* Saree Pleat Event Rows */}
        <div className="py-12">
          <p className="text-center text-xs font-semibold tracking-[0.24em] uppercase" style={{ color: swatch.bg }}>
            {isTa ? 'நிகழ்ச்சி மடிப்புகள்' : 'Woven Schedule of Ceremonies'}
          </p>
          <div className="mt-8 space-y-3">
            {content.events.map((ev, idx) => (
              <div
                key={ev.id}
                className="grid gap-4 p-6 text-[#FBF4E4] sm:grid-cols-[120px_1fr_auto] sm:items-center"
                style={{
                  backgroundColor: idx % 2 === 0 ? swatch.bg : swatch.deep,
                  borderTop: `2px solid ${zari}`,
                  borderBottom: `2px solid ${zari}`,
                }}
              >
                <div>
                  <p className="tabular-nums text-xs font-bold" style={{ color: zari }}>{formatShortDate(ev.date)}</p>
                  <p className="text-[11px] opacity-80">{ev.startTime}</p>
                </div>
                <div>
                  <h3 className="font-editorial text-2xl">{isTa && ev.tamilTitle ? ev.tamilTitle : ev.title}</h3>
                  <p className="mt-1 text-xs opacity-80">{ev.venue} — {ev.description}</p>
                </div>
                {ev.mapsUrl && (
                  <a href={ev.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 border px-3 py-1.5 text-xs" style={{ borderColor: zari, color: zari }}>
                    <MapPin className="h-3.5 w-3.5" /> Map
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Gold-Thread Stitched RSVP Card */}
        <div className="mx-auto mt-4 max-w-2xl border-2 border-dashed bg-white p-7 sm:p-10" style={{ borderColor: swatch.bg }}>
          {rsvp.submitted ? (
            <div className="py-6 text-center">
              <Check className="mx-auto h-8 w-8" style={{ color: swatch.bg }} />
              <h3 className="font-editorial mt-3 text-3xl" style={{ color: swatch.bg }}>Stitched into our celebration!</h3>
            </div>
          ) : (
            <form onSubmit={rsvp.submit} className="space-y-4">
              <h3 className="font-editorial text-center text-3xl font-semibold" style={{ color: swatch.bg }}>
                {isTa ? 'பட்டுப் பதிவேட்டில் வருகையை உறுதி செய்க' : 'Confirm Your Attendance'}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <input value={rsvp.guestName} onChange={(e) => rsvp.setGuestName(e.target.value)} placeholder="Full Name *" className="border bg-[#FBF4E4]/60 px-3.5 py-2.5 text-sm focus:outline-none" style={{ borderColor: `${swatch.bg}40` }} />
                <input type="number" min={1} max={15} value={rsvp.guestCount} onChange={(e) => rsvp.setGuestCount(Number(e.target.value) || 1)} placeholder="Guests" className="border bg-[#FBF4E4]/60 px-3.5 py-2.5 text-sm" style={{ borderColor: `${swatch.bg}40` }} />
              </div>
              <textarea rows={2} value={rsvp.message} onChange={(e) => rsvp.setMessage(e.target.value)} placeholder="Blessings & wishes..." className="w-full border bg-[#FBF4E4]/60 px-3.5 py-2.5 text-sm" style={{ borderColor: `${swatch.bg}40` }} />
              {rsvp.error && <p className="text-xs text-red-700">{rsvp.error}</p>}
              <button type="submit" disabled={rsvp.submitting} className="w-full cursor-pointer py-3 text-xs font-semibold uppercase tracking-[0.2em]" style={{ backgroundColor: swatch.bg, color: zari }}>
                {rsvp.submitting ? 'Saving...' : 'Send Confirmation'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
