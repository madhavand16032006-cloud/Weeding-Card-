import { useState } from 'react';
import { Check, CloudRain, ExternalLink, MapPin, Share2, Sun, Sunset } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

type LightingMode = 'morning' | 'dusk' | 'mist';
type WingTab = 'overview' | 'events' | 'story' | 'gallery';

const LIGHT_CONFIG: Record<LightingMode, { label: string; bg: string; panel: string; text: string; muted: string; accent: string; overlay: string }> = {
  morning: {
    label: 'Morning Sun',
    bg: '#F3F6F1',
    panel: '#FFFFFF',
    text: '#1D2B22',
    muted: '#586A5E',
    accent: '#2D5A3D',
    overlay: 'bg-[#FFFDF5]/10',
  },
  dusk: {
    label: 'Dusk Glow',
    bg: '#F6EFE6',
    panel: '#FFFBF5',
    text: '#2B221B',
    muted: '#705D4E',
    accent: '#7E4A2D',
    overlay: 'bg-[#D99B52]/18',
  },
  mist: {
    label: 'Monsoon Mist',
    bg: '#EBF0F0',
    panel: '#F8FAFA',
    text: '#1D292C',
    muted: '#566A6F',
    accent: '#2A5861',
    overlay: 'bg-[#365D66]/18',
  },
};

export default function GlasshouseConservatoryTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [light, setLight] = useState<LightingMode>('morning');
  const [wing, setWing] = useState<WingTab>('overview');
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const c = LIGHT_CONFIG[light];
  const heroArt = template.artworkUrl || '/src/assets/images/tpl_glasshouse_conservatory_1798386310930.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div
      className="min-h-screen transition-colors duration-300 font-sans"
      style={{ backgroundColor: c.bg, color: c.text }}
    >
      {/* Split-Screen Desktop Conservatory Layout */}
      <div className="lg:grid lg:grid-cols-12 lg:min-h-screen">
        {/* Left Sticky Arched Glasshouse Plate */}
        <aside className="relative lg:sticky lg:top-0 lg:col-span-5 lg:h-screen overflow-hidden">
          <div className="relative h-[440px] lg:h-full w-full">
            <SafeImage
              src={heroArt}
              alt="Sun-drenched Victorian botanical conservatory"
              className="h-full w-full object-cover"
              fallbackTitle={`${content.groomName} & ${content.brideName}`}
            />
            <div className={`absolute inset-0 transition-colors duration-300 ${c.overlay}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/15" />

            {/* Atmosphere Toggle */}
            <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-2">
              <span className="text-xs font-medium tracking-[0.18em] uppercase text-white/90">
                {content.monogram}
              </span>
              <div className="flex items-center gap-1 bg-black/45 p-1 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => setLight('morning')}
                  className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    light === 'morning' ? 'bg-white text-[#1D2B22]' : 'text-white/80 hover:text-white'
                  }`}
                >
                  <Sun className="h-3 w-3" />
                  Morning
                </button>
                <button
                  type="button"
                  onClick={() => setLight('dusk')}
                  className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    light === 'dusk' ? 'bg-white text-[#2B221B]' : 'text-white/80 hover:text-white'
                  }`}
                >
                  <Sunset className="h-3 w-3" />
                  Dusk
                </button>
                <button
                  type="button"
                  onClick={() => setLight('mist')}
                  className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    light === 'mist' ? 'bg-white text-[#1D292C]' : 'text-white/80 hover:text-white'
                  }`}
                >
                  <CloudRain className="h-3 w-3" />
                  Mist
                </button>
              </div>
            </div>

            <div className="absolute inset-x-6 bottom-7 text-white">
              <p className="text-xs tracking-[0.18em] uppercase text-white/80">{template.tamilName}</p>
              <h1 className="font-editorial mt-2 text-[clamp(2.2rem,3.6vw,3.4rem)] font-medium leading-[1.08] text-balance">
                {content.groomName} &amp; {content.brideName}
              </h1>
              <p className="mt-2 text-sm text-white/85">
                {formatReadableDate(content.weddingDate)} · {content.venueName}
              </p>

              <div className="mt-5 grid grid-cols-4 gap-2 max-w-sm border-t border-white/25 pt-4">
                {[
                  { label: 'Days', value: countdown.days },
                  { label: 'Hrs', value: countdown.hours },
                  { label: 'Min', value: countdown.minutes },
                  { label: 'Sec', value: countdown.seconds },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="font-editorial text-2xl font-medium tabular-nums">
                      {String(item.value).padStart(2, '0')}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-white/70">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Scrolling Greenhouse Wings */}
        <main className="lg:col-span-7 px-6 py-10 sm:px-10 lg:px-14 lg:py-14 space-y-12">
          {/* Clean Conservatory Wing Tabs */}
          <nav className="flex flex-wrap items-center gap-6 border-b border-current/12 pb-4">
            {([
              { id: 'overview', label: 'The Glasshouse' },
              { id: 'events', label: 'Celebrations' },
              { id: 'story', label: 'How We Grew' },
              { id: 'gallery', label: 'Plates & Wishes' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setWing(tab.id)}
                className={`whitespace-nowrap text-sm font-medium pb-1 transition-colors ${
                  wing === tab.id ? 'border-b-2 font-semibold' : 'opacity-65 hover:opacity-100'
                }`}
                style={{ borderColor: wing === tab.id ? c.accent : 'transparent' }}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {wing === 'overview' && (
            <section className="space-y-8">
              <div>
                <p className="text-xs font-medium tracking-[0.2em] uppercase" style={{ color: c.accent }}>
                  {content.blessingLine}
                </p>
                <h2 className="font-editorial mt-3 text-4xl font-medium leading-tight">
                  {content.greetingHeading}
                </h2>
                <p className="mt-4 max-w-2xl text-[15px] leading-relaxed" style={{ color: c.muted }}>
                  {content.invitationMessage}
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 border-t border-current/10 pt-8">
                <div className="p-6 border border-current/10" style={{ backgroundColor: c.panel }}>
                  <p className="text-xs uppercase tracking-[0.16em]" style={{ color: c.accent }}>
                    Bride’s Family
                  </p>
                  <p className="font-editorial mt-2 text-2xl font-medium">{content.brideName}</p>
                  <p className="mt-1.5 text-sm" style={{ color: c.muted }}>
                    {content.brideParents}
                  </p>
                </div>
                <div className="p-6 border border-current/10" style={{ backgroundColor: c.panel }}>
                  <p className="text-xs uppercase tracking-[0.16em]" style={{ color: c.accent }}>
                    Groom’s Family
                  </p>
                  <p className="font-editorial mt-2 text-2xl font-medium">{content.groomName}</p>
                  <p className="mt-1.5 text-sm" style={{ color: c.muted }}>
                    {content.groomParents}
                  </p>
                </div>
              </div>

              <div className="border border-current/10 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" style={{ backgroundColor: c.panel }}>
                <div>
                  <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider" style={{ color: c.accent }}>
                    <MapPin className="h-3.5 w-3.5" />
                    Conservatory Venue
                  </p>
                  <p className="font-editorial mt-1 text-2xl font-medium">{content.venueName}</p>
                  <p className="text-sm" style={{ color: c.muted }}>
                    {content.venueAddress} · {content.weddingTime}
                  </p>
                </div>
                {safeExternalHref(content.venueMapsUrl) && (
                  <a
                    href={safeExternalHref(content.venueMapsUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="whitespace-nowrap inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: c.accent }}
                  >
                    Directions
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </section>
          )}

          {wing === 'events' && (
            <section className="space-y-6">
              <h2 className="font-editorial text-4xl font-medium">Three Gatherings Under Glass</h2>
              <div className="divide-y divide-current/12 border-y border-current/12">
                {content.events.map((ev, idx) => (
                  <div key={ev.id} className="py-7 grid gap-4 sm:grid-cols-12">
                    <div className="sm:col-span-3">
                      <p className="font-editorial text-xl font-medium" style={{ color: c.accent }}>
                        Wing 0{idx + 1}
                      </p>
                      <p className="mt-1 text-xs tabular-nums" style={{ color: c.muted }}>
                        {formatShortDate(ev.date)}
                      </p>
                      <p className="text-xs tabular-nums" style={{ color: c.muted }}>
                        {ev.startTime}
                      </p>
                    </div>
                    <div className="sm:col-span-9">
                      <h3 className="font-editorial text-3xl font-medium">{ev.title}</h3>
                      {ev.tamilTitle && <p className="font-tamil-script text-sm mt-1" style={{ color: c.accent }}>{ev.tamilTitle}</p>}
                      <p className="mt-3 text-sm leading-relaxed" style={{ color: c.muted }}>
                        {ev.description}
                      </p>
                      <p className="mt-3 text-xs font-medium">
                        {ev.venue} · {ev.address}
                      </p>
                      {ev.dressCode && (
                        <p className="mt-1 text-xs" style={{ color: c.muted }}>
                          Attire: {ev.dressCode}
                        </p>
                      )}
                      {safeExternalHref(ev.mapsUrl) && (
                        <a
                          href={safeExternalHref(ev.mapsUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1 text-xs font-medium underline underline-offset-4"
                          style={{ color: c.accent }}
                        >
                          View Location
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {wing === 'story' && (
            <section className="space-y-6">
              <h2 className="font-editorial text-4xl font-medium">Seasons of Our Story</h2>
              <div className="space-y-6">
                {content.milestones.map((ms) => (
                  <article key={ms.id} className="border border-current/10 p-7" style={{ backgroundColor: c.panel }}>
                    <p className="text-xs font-medium tracking-[0.2em] uppercase tabular-nums" style={{ color: c.accent }}>
                      Season {ms.year}
                    </p>
                    <h3 className="font-editorial mt-2 text-2xl font-medium">{ms.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed" style={{ color: c.muted }}>
                      {ms.description}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {wing === 'gallery' && (
            <section className="space-y-8">
              <h2 className="font-editorial text-4xl font-medium">Botanical Plates &amp; Blessings</h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {content.photos.map((photo) => (
                  <figure key={photo.id} className="border border-current/12 p-3" style={{ backgroundColor: c.panel }}>
                    <div className="aspect-[4/3] overflow-hidden">
                      <SafeImage
                        src={photo.url}
                        alt={photo.altText}
                        className="h-full w-full object-cover"
                        fallbackTitle={photo.caption || content.monogram}
                      />
                    </div>
                    {photo.caption && (
                      <figcaption className="pt-3 text-xs text-center" style={{ color: c.muted }}>
                        {photo.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>

              {publicWishes.length > 0 && (
                <div className="space-y-4 border-t border-current/12 pt-8">
                  <h3 className="font-editorial text-2xl font-medium">Pressed Notes From Guests</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {publicWishes.map((w) => (
                      <blockquote key={w.id} className="border border-current/10 p-5" style={{ backgroundColor: c.panel }}>
                        <p className="font-editorial text-lg italic">“{w.message}”</p>
                        <footer className="mt-2 text-xs font-medium" style={{ color: c.accent }}>
                          — {w.guestName}
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Always-Accessible Seed Packet RSVP Envelope */}
          <section id="rsvp" className="border-t border-current/15 pt-12">
            <div className="border border-current/15 p-8 sm:p-10" style={{ backgroundColor: c.panel }}>
              <p className="text-xs font-medium tracking-[0.2em] uppercase" style={{ color: c.accent }}>
                Seed Packet Reply Card
              </p>
              <h2 className="font-editorial mt-2 text-3xl sm:text-4xl font-medium">
                Kindly Respond by {content.rsvpDeadline ? formatShortDate(content.rsvpDeadline) : 'Soon'}
              </h2>

              {rsvp.submitted ? (
                <div className="mt-6 flex items-center gap-3 p-5 border border-current/15" style={{ backgroundColor: c.bg }}>
                  <Check className="h-5 w-5 shrink-0" style={{ color: c.accent }} />
                  <p className="text-sm">
                    Your reply is tucked inside our conservatory book, {rsvp.guestName}. We cannot wait to celebrate with you.
                  </p>
                </div>
              ) : (
                <form onSubmit={rsvp.submit} className="mt-6 space-y-5">
                  {rsvp.error && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2" role="alert">
                      {rsvp.error}
                    </p>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={rsvp.guestName}
                      onChange={(e) => rsvp.setGuestName(e.target.value)}
                      placeholder="Your full name *"
                      className="w-full border border-current/20 bg-transparent px-4 py-3 text-sm focus:outline-none"
                    />
                    <input
                      type="tel"
                      value={rsvp.phone}
                      onChange={(e) => rsvp.setPhone(e.target.value)}
                      placeholder="Phone number (optional)"
                      className="w-full border border-current/20 bg-transparent px-4 py-3 text-sm focus:outline-none"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <select
                      value={rsvp.status}
                      onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                      className="w-full border border-current/20 bg-transparent px-4 py-3 text-sm focus:outline-none"
                    >
                      <option value="attending">Joyfully Attending</option>
                      <option value="declined">Regretfully Declining</option>
                    </select>
                    {rsvp.status === 'attending' && (
                      <select
                        value={rsvp.guestCount}
                        onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                        className="w-full border border-current/20 bg-transparent px-4 py-3 text-sm tabular-nums focus:outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  {content.askDietary && rsvp.status === 'attending' && (
                    <input
                      type="text"
                      value={rsvp.dietary}
                      onChange={(e) => rsvp.setDietary(e.target.value)}
                      placeholder="Dietary notes (e.g., Vegetarian, Jain, Allergies)"
                      className="w-full border border-current/20 bg-transparent px-4 py-3 text-sm focus:outline-none"
                    />
                  )}
                  <textarea
                    rows={3}
                    value={rsvp.message}
                    onChange={(e) => rsvp.setMessage(e.target.value)}
                    placeholder="Leave a blessing or garden wish..."
                    className="w-full border border-current/20 bg-transparent px-4 py-3 text-sm focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={rsvp.submitting}
                      className="px-8 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                      style={{ backgroundColor: c.accent }}
                    >
                      {rsvp.submitting ? 'Saving...' : 'Send Reply Card'}
                    </button>
                    <a
                      href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4"
                      style={{ color: c.accent }}
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      Share on WhatsApp
                    </a>
                  </div>
                </form>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
