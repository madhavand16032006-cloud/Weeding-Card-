import { useState } from 'react';
import { BookMarked, Check, ChevronLeft, ChevronRight, ExternalLink, Share2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage.tsx';
import { buildWhatsappShareUrl, formatReadableDate, formatShortDate, safeExternalHref } from '../../utils/format.ts';
import { useCountdown } from '../shared/useCountdown.ts';
import { useWeddingRsvp } from '../shared/useWeddingRsvp.ts';
import type { TemplateRenderProps } from '../shared/types.ts';

const CHAPTERS = [
  { id: 0, title: 'Prologue', subtitle: 'The Invitation' },
  { id: 1, title: 'Chapter I', subtitle: 'How We Met' },
  { id: 2, title: 'Chapter II', subtitle: 'The Celebrations' },
  { id: 3, title: 'Chapter III', subtitle: 'Plates & Wishes' },
  { id: 4, title: 'Epilogue', subtitle: 'Sign & RSVP' },
];

export default function StorybookAtlasTemplate({
  template,
  content,
  publicWishes = [],
  invitationSlug,
  mode,
  onRsvpSubmitted,
}: TemplateRenderProps) {
  const [chapter, setChapter] = useState(0);
  const countdown = useCountdown(content.weddingDate);
  const rsvp = useWeddingRsvp({
    invitationSlug,
    mode,
    defaultEventIds: content.events.map((e) => e.id),
    onRsvpSubmitted,
  });

  const heroArt = template.artworkUrl || '/src/assets/images/tpl_storybook_heirloom_desk_1798386309225.jpg';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const progress = Math.round(((chapter + 1) / CHAPTERS.length) * 100);

  return (
    <div className="min-h-screen bg-[#F4EFE5] text-[#2B2118] font-sans lg:flex">
      {/* Persistent Left Cloth-Bound Bookmark Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:w-[290px] lg:shrink-0 lg:flex-col lg:justify-between bg-[#2D2219] text-[#F5EDE0] p-8 lg:sticky lg:top-0 lg:h-screen">
        <div>
          <div className="flex items-center gap-2 text-[#D9B773]">
            <BookMarked className="h-4 w-4" />
            <span className="text-xs tracking-[0.2em] uppercase">Table of Contents</span>
          </div>
          <h2 className="font-editorial mt-4 text-3xl font-medium leading-tight">
            {content.groomName} &amp; {content.brideName}
          </h2>
          <p className="mt-1 text-xs text-[#F5EDE0]/65">{formatShortDate(content.weddingDate)}</p>

          <nav className="mt-10 space-y-1">
            {CHAPTERS.map((ch) => {
              const active = chapter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChapter(ch.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 text-left transition-colors ${
                    active
                      ? 'bg-[#7A2F33] text-[#F5EDE0]'
                      : 'text-[#F5EDE0]/70 hover:bg-[#3B2D22] hover:text-[#F5EDE0]'
                  }`}
                >
                  <span>
                    <span className="block font-editorial text-lg font-medium">{ch.title}</span>
                    <span className="block text-[11px] opacity-80">{ch.subtitle}</span>
                  </span>
                  <span className="font-mono text-[11px] opacity-70 tabular-nums">0{ch.id + 1}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-[11px] text-[#F5EDE0]/65 mb-1.5 tabular-nums">
              <span>Reading Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1 bg-[#F5EDE0]/15 overflow-hidden">
              <div className="h-full bg-[#D9B773] transition-transform origin-left" style={{ transform: `scaleX(${progress / 100})` }} />
            </div>
          </div>
          <a
            href={buildWhatsappShareUrl(shareUrl, content.brideName, content.groomName, content.weddingDate)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-[#D9B773] hover:underline underline-offset-4"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share Storybook
          </a>
        </div>
      </aside>

      {/* Mobile Chapter Selector */}
      <div className="lg:hidden sticky top-0 z-30 bg-[#2D2219] text-[#F5EDE0] px-4 py-3">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-editorial text-lg">{content.monogram} Storybook</span>
          <span className="font-mono text-xs text-[#D9B773] tabular-nums">{progress}%</span>
        </div>
        <div className="flex overflow-x-auto gap-2 pb-1">
          {CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setChapter(ch.id)}
              className={`whitespace-nowrap shrink-0 px-3 py-1.5 text-xs border ${
                chapter === ch.id
                  ? 'border-[#D9B773] bg-[#7A2F33] text-white'
                  : 'border-[#F5EDE0]/20 text-[#F5EDE0]/75'
              }`}
            >
              {ch.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Book Page Spread */}
      <main className="flex-1 flex flex-col justify-between px-6 py-10 sm:px-12 lg:px-16 lg:py-16">
        <div className="mx-auto w-full max-w-[820px]">
          {chapter === 0 && (
            <article className="space-y-8">
              <div className="aspect-[16/10] overflow-hidden border border-[#2B2118]/12 bg-white p-2.5">
                <SafeImage
                  src={heroArt}
                  alt="Cloth-bound wedding storybook flat lay"
                  className="h-full w-full object-cover"
                  fallbackTitle={content.monogram}
                />
              </div>

              <div className="space-y-4">
                <p className="text-xs tracking-[0.22em] uppercase text-[#7A2F33]">
                  Prologue · {template.tamilName}
                </p>
                <h1 className="font-editorial text-[clamp(2.6rem,4.5vw,4.2rem)] font-medium leading-[1.08] text-balance">
                  The Story of {content.groomName} &amp; {content.brideName}
                </h1>
                <p className="text-base leading-[1.85] text-[#2B2118]/80 first-letter:float-left first-letter:mr-3 first-letter:font-editorial first-letter:text-6xl first-letter:font-semibold first-letter:leading-[0.8] first-letter:text-[#7A2F33]">
                  {content.invitationMessage}
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 border-y border-[#2B2118]/15 py-6 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#7A2F33]">Bride’s Family</p>
                  <p className="font-editorial text-2xl mt-1">{content.brideName}</p>
                  <p className="text-xs text-[#2B2118]/70 mt-0.5">{content.brideParents}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#7A2F33]">Groom’s Family</p>
                  <p className="font-editorial text-2xl mt-1">{content.groomName}</p>
                  <p className="text-xs text-[#2B2118]/70 mt-0.5">{content.groomParents}</p>
                </div>
              </div>

              <p className="text-sm text-[#2B2118]/70 tabular-nums">
                {formatReadableDate(content.weddingDate)} · {content.venueName} ·{' '}
                {countdown.days} days to go
              </p>
            </article>
          )}

          {chapter === 1 && (
            <article className="space-y-8">
              <p className="text-xs tracking-[0.22em] uppercase text-[#7A2F33]">Chapter I</p>
              <h2 className="font-editorial text-5xl font-medium">How We Met &amp; Grew</h2>
              <div className="space-y-8 border-t border-[#2B2118]/15 pt-8">
                {content.milestones.map((ms, idx) => (
                  <section key={ms.id} className="grid gap-4 sm:grid-cols-12 border-b border-[#2B2118]/10 pb-8 last:border-b-0">
                    <div className="sm:col-span-3">
                      <p className="font-mono text-xs text-[#7A2F33] tabular-nums">
                        Section 1.{idx + 1} · {ms.year}
                      </p>
                    </div>
                    <div className="sm:col-span-9">
                      <h3 className="font-editorial text-3xl font-medium">{ms.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#2B2118]/80">{ms.description}</p>
                    </div>
                  </section>
                ))}
              </div>
            </article>
          )}

          {chapter === 2 && (
            <article className="space-y-8">
              <p className="text-xs tracking-[0.22em] uppercase text-[#7A2F33]">Chapter II</p>
              <h2 className="font-editorial text-5xl font-medium">The Celebrations</h2>
              <div className="space-y-6">
                {content.events.map((ev, idx) => (
                  <div key={ev.id} className="bg-white border border-[#2B2118]/12 p-7 sm:p-8 space-y-2">
                    <p className="font-mono text-xs text-[#7A2F33] tabular-nums">
                      Gathering 0{idx + 1} · {formatReadableDate(ev.date)} · {ev.startTime}
                    </p>
                    <h3 className="font-editorial text-3xl font-medium">{ev.title}</h3>
                    {ev.tamilTitle && <p className="font-tamil-script text-xs text-[#7A2F33]">{ev.tamilTitle}</p>}
                    <p className="text-sm leading-relaxed text-[#2B2118]/78 pt-1">{ev.description}</p>
                    <p className="text-xs font-medium pt-2">{ev.venue} — {ev.address}</p>
                    {safeExternalHref(ev.mapsUrl) && (
                      <a
                        href={safeExternalHref(ev.mapsUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 pt-2 text-xs font-medium text-[#7A2F33] underline underline-offset-4"
                      >
                        Directions on Maps
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </article>
          )}

          {chapter === 3 && (
            <article className="space-y-10">
              <p className="text-xs tracking-[0.22em] uppercase text-[#7A2F33]">Chapter III</p>
              <h2 className="font-editorial text-5xl font-medium">Plates &amp; Family Wishes</h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {content.photos.map((photo) => (
                  <figure key={photo.id} className="bg-white border border-[#2B2118]/12 p-3">
                    <div className="aspect-[4/3] overflow-hidden">
                      <SafeImage
                        src={photo.url}
                        alt={photo.altText}
                        className="h-full w-full object-cover"
                        fallbackTitle={photo.caption || content.monogram}
                      />
                    </div>
                    {photo.caption && (
                      <figcaption className="pt-2.5 text-xs italic text-[#2B2118]/70">{photo.caption}</figcaption>
                    )}
                  </figure>
                ))}
              </div>
              {publicWishes.length > 0 && (
                <div className="space-y-4 border-t border-[#2B2118]/15 pt-8">
                  <h3 className="font-editorial text-3xl font-medium">Marginalia &amp; Blessings</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {publicWishes.map((w) => (
                      <blockquote key={w.id} className="bg-white border border-[#2B2118]/12 p-5">
                        <p className="font-editorial text-lg italic">“{w.message}”</p>
                        <footer className="mt-2 text-xs text-[#7A2F33]">— {w.guestName}</footer>
                      </blockquote>
                    ))}
                  </div>
                </div>
              )}
            </article>
          )}

          {chapter === 4 && (
            <article className="space-y-8">
              <p className="text-xs tracking-[0.22em] uppercase text-[#7A2F33]">Epilogue</p>
              <h2 className="font-editorial text-5xl font-medium">Write Your Name in Our Story</h2>

              {rsvp.submitted ? (
                <div className="bg-white border border-[#2B2118]/15 p-10 text-center space-y-2">
                  <Check className="mx-auto h-7 w-7 text-[#7A2F33]" />
                  <p className="font-editorial text-3xl font-medium">Signed with Gratitude</p>
                  <p className="text-sm text-[#2B2118]/75">
                    Thank you, {rsvp.guestName}. We cannot wait to write this next chapter with you.
                  </p>
                </div>
              ) : (
                <form onSubmit={rsvp.submit} className="bg-white border border-[#2B2118]/15 p-8 space-y-5">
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
                      className="w-full border border-[#2B2118]/20 px-4 py-3 text-sm focus:border-[#7A2F33] focus:outline-none"
                    />
                    <input
                      type="tel"
                      value={rsvp.phone}
                      onChange={(e) => rsvp.setPhone(e.target.value)}
                      placeholder="Phone / WhatsApp"
                      className="w-full border border-[#2B2118]/20 px-4 py-3 text-sm focus:border-[#7A2F33] focus:outline-none"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <select
                      value={rsvp.status}
                      onChange={(e) => rsvp.setStatus(e.target.value as 'attending' | 'declined')}
                      className="w-full border border-[#2B2118]/20 px-4 py-3 text-sm focus:outline-none"
                    >
                      <option value="attending">Will Be There</option>
                      <option value="declined">Sending Love From Afar</option>
                    </select>
                    {rsvp.status === 'attending' && (
                      <select
                        value={rsvp.guestCount}
                        onChange={(e) => rsvp.setGuestCount(Number(e.target.value))}
                        className="w-full border border-[#2B2118]/20 px-4 py-3 text-sm tabular-nums focus:outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={rsvp.message}
                    onChange={(e) => rsvp.setMessage(e.target.value)}
                    placeholder="Inscribe a blessing for the couple..."
                    className="w-full border border-[#2B2118]/20 px-4 py-3 text-sm focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={rsvp.submitting}
                    className="w-full bg-[#7A2F33] py-3.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#5c2024] transition-colors disabled:opacity-60"
                  >
                    {rsvp.submitting ? 'Saving...' : 'Sign & Confirm RSVP'}
                  </button>
                </form>
              )}
            </article>
          )}
        </div>

        {/* Bottom Chapter Pager */}
        <footer className="mx-auto mt-14 flex w-full max-w-[820px] items-center justify-between border-t border-[#2B2118]/15 pt-6">
          <button
            type="button"
            disabled={chapter === 0}
            onClick={() => setChapter((c) => Math.max(0, c - 1))}
            className="inline-flex items-center gap-1.5 text-xs font-medium disabled:opacity-35 hover:text-[#7A2F33]"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous Chapter
          </button>
          <span className="font-mono text-xs text-[#2B2118]/50 tabular-nums">
            Page {chapter + 1} / {CHAPTERS.length}
          </span>
          <button
            type="button"
            disabled={chapter === CHAPTERS.length - 1}
            onClick={() => setChapter((c) => Math.min(CHAPTERS.length - 1, c + 1))}
            className="inline-flex items-center gap-1.5 text-xs font-medium disabled:opacity-35 hover:text-[#7A2F33]"
          >
            Next Chapter
            <ChevronRight className="h-4 w-4" />
          </button>
        </footer>
      </main>
    </div>
  );
}
