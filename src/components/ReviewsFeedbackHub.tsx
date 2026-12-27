import { useEffect, useState } from 'react';
import { Check, Mail, MessageSquareHeart, Send, Star } from 'lucide-react';
import { api } from '../services/api.ts';
import type {
  FeedbackCategory,
  FeedbackRecord,
  RatingRecord,
  RatingSummary,
  SiteContentConfig,
} from '../types/index.ts';
import { formatShortDate } from '../utils/format.ts';

type HubTab = 'ratings' | 'feedback' | 'stories';

const STAR_LABELS: Record<number, string> = {
  1: 'Needs Work',
  2: 'Fair',
  3: 'Good',
  4: 'Loved It',
  5: 'Timeless',
};

const EVENT_OPTIONS = [
  'Tamil Wedding',
  'Reception',
  'Engagement',
  'Multi-Faith Wedding',
  'Custom Card & Website',
];

const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  'New Feature Idea',
  'Template Design',
  'Colour & Motion',
  'Bug Report',
  'General Feedback',
];

const EMPTY_DIST: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

export function ReviewsFeedbackHub({
  testimonials,
}: {
  testimonials: SiteContentConfig['testimonials'];
}) {
  const [tab, setTab] = useState<HubTab>('ratings');
  const [ratings, setRatings] = useState<RatingRecord[]>([]);
  const [summary, setSummary] = useState<RatingSummary>({
    average: 0,
    total: 0,
    distribution: { ...EMPTY_DIST },
  });
  const [showRateForm, setShowRateForm] = useState(false);

  // Rating form state
  const [selectedRating, setSelectedRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [ratName, setRatName] = useState('');
  const [ratCity, setRatCity] = useState('');
  const [ratEvent, setRatEvent] = useState(EVENT_OPTIONS[0]);
  const [ratComment, setRatComment] = useState('');
  const [ratSubmitting, setRatSubmitting] = useState(false);
  const [ratError, setRatError] = useState('');
  const [ratSuccess, setRatSuccess] = useState(false);

  // Feedback form state
  const [fbCategory, setFbCategory] = useState<FeedbackCategory>('New Feature Idea');
  const [fbName, setFbName] = useState('');
  const [fbEmail, setFbEmail] = useState('');
  const [fbTemplate, setFbTemplate] = useState('');
  const [fbMessage, setFbMessage] = useState('');
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbError, setFbError] = useState('');
  const [fbSubmitted, setFbSubmitted] = useState<FeedbackRecord | null>(null);

  useEffect(() => {
    api
      .getRatings()
      .then((res) => {
        setRatings(res.ratings);
        setSummary(res.summary);
      })
      .catch(() => {
        setSummary({
          average: 0,
          total: 0,
          distribution: { ...EMPTY_DIST },
        });
      });
  }, []);

  const handleRatingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRatError('');
    setRatSuccess(false);
    setRatSubmitting(true);
    try {
      const res = await api.submitRating({
        name: ratName.trim(),
        city: ratCity.trim() || undefined,
        eventType: ratEvent,
        rating: selectedRating,
        comment: ratComment.trim(),
      });
      setRatings((prev) => [res.rating, ...prev]);
      setSummary(res.summary);
      setRatName('');
      setRatCity('');
      setRatComment('');
      setSelectedRating(5);
      setRatSuccess(true);
      setShowRateForm(false);
    } catch (err) {
      setRatError(err instanceof Error ? err.message : 'Unable to submit your rating.');
    } finally {
      setRatSubmitting(false);
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFbError('');
    setFbSubmitting(true);
    try {
      const res = await api.submitFeedback({
        name: fbName.trim() || undefined,
        email: fbEmail.trim() || undefined,
        category: fbCategory,
        pageOrTemplate: fbTemplate.trim() || undefined,
        message: fbMessage.trim(),
      });
      setFbSubmitted(res.feedback);
    } catch (err) {
      setFbError(err instanceof Error ? err.message : 'Unable to send feedback.');
    } finally {
      setFbSubmitting(false);
    }
  };

  const activeStars = hoverRating || selectedRating;

  return (
    <section id="ratings" className="border-t border-[#171717]/10 bg-white py-14">
      <div id="feedback" className="mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Compact Header + Tab Switcher */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#171717]/12 pb-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
              Trust &amp; Community
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-medium text-[#171717] sm:text-4xl">
              Ratings, reviews &amp; studio feedback
            </h2>
          </div>

          <div className="inline-flex w-fit border border-[#171717]/15 bg-[#F8F4EC] p-0.5">
            {([
              { id: 'ratings', label: `Ratings (${summary.total})` },
              { id: 'stories', label: 'Family Stories' },
              { id: 'feedback', label: 'Send Feedback' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`whitespace-nowrap px-3.5 py-2 text-xs font-medium transition-colors ${
                  tab === item.id
                    ? 'bg-[#702C38] text-[#F8F4EC]'
                    : 'text-[#171717]/70 hover:text-[#702C38]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: Ratings & Reviews (compact summary + collapsible form) */}
        {tab === 'ratings' && (
          <div className="mt-6 space-y-5">
            <div className="grid gap-5 border border-[#171717]/12 bg-[#F8F4EC] p-5 md:grid-cols-12 md:items-center">
              <div className="flex items-center gap-4 md:col-span-4">
                <span className="font-editorial tabular-nums text-5xl font-semibold leading-none text-[#171717]">
                  {summary.total > 0 ? summary.average.toFixed(1) : '—'}
                </span>
                <div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          summary.total > 0 && star <= Math.round(summary.average)
                            ? 'fill-[#C89B43] text-[#C89B43]'
                            : 'text-[#171717]/20'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-[#171717]/65">
                    {summary.total === 0
                      ? 'Be the first to rate Omtecho'
                      : `${summary.total} verified ${summary.total === 1 ? 'review' : 'reviews'}`}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2 md:col-span-5">
                {([5, 4, 3, 2, 1] as const).map((star) => {
                  const count = summary.distribution[star] || 0;
                  const pct = summary.total > 0 ? Math.round((count / summary.total) * 100) : 0;
                  return (
                    <div key={star} className="space-y-1 text-center">
                      <div className="mx-auto h-10 w-2 overflow-hidden bg-[#E5DDD0] flex items-end">
                        <div
                          className="w-full bg-[#702C38] transition-all duration-300"
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <p className="text-[10px] font-medium text-[#171717]/70 tabular-nums">
                        {star}★ ({count})
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2 md:col-span-3 md:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowRateForm((v) => !v);
                    setRatSuccess(false);
                  }}
                  className="bg-[#702C38] px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#F8F4EC] transition-colors hover:bg-[#521E28]"
                >
                  {showRateForm ? 'Close Form' : 'Write a Rating'}
                </button>
              </div>
            </div>

            {ratSuccess && (
              <p className="inline-flex items-center gap-2 border border-[#D8B878] bg-[#FCFAF6] px-4 py-2 text-xs font-medium text-[#171717]">
                <Check className="h-3.5 w-3.5 text-[#702C38]" />
                Thank you! Your rating is now live.
              </p>
            )}

            {showRateForm && (
              <form
                onSubmit={handleRatingSubmit}
                className="space-y-3 border border-[#171717]/15 bg-[#FCFAF6] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onClick={() => setSelectedRating(star)}
                        aria-label={`Rate ${star} out of 5 stars`}
                        className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= activeStars
                              ? 'fill-[#C89B43] text-[#C89B43]'
                              : 'text-[#171717]/25'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-medium text-[#702C38]">
                      {STAR_LABELS[activeStars]} ({selectedRating}/5)
                    </span>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    required
                    value={ratName}
                    onChange={(e) => setRatName(e.target.value)}
                    placeholder="Your Name *"
                    aria-label="Your Name"
                    className="w-full border border-[#171717]/20 bg-white px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                  />
                  <input
                    value={ratCity}
                    onChange={(e) => setRatCity(e.target.value)}
                    placeholder="City (optional)"
                    aria-label="City"
                    className="w-full border border-[#171717]/20 bg-white px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                  />
                  <select
                    value={ratEvent}
                    onChange={(e) => setRatEvent(e.target.value)}
                    aria-label="Occasion"
                    className="w-full border border-[#171717]/20 bg-white px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                  >
                    {EVENT_OPTIONS.map((ev) => (
                      <option key={ev} value={ev}>
                        {ev}
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  required
                  rows={2}
                  value={ratComment}
                  onChange={(e) => setRatComment(e.target.value)}
                  placeholder="Share what you loved about the templates, colours, or animations..."
                  aria-label="Your Review"
                  className="w-full border border-[#171717]/20 bg-white px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                />

                {ratError && (
                  <p className="border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-700" role="alert">
                    {ratError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={ratSubmitting}
                  className="bg-[#702C38] px-6 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#F8F4EC] hover:bg-[#521E28] disabled:opacity-50"
                >
                  {ratSubmitting ? 'Submitting...' : 'Submit Rating'}
                </button>
              </form>
            )}

            {ratings.length > 0 && (
              <div className="grid gap-4 md:grid-cols-3">
                {ratings.slice(0, 6).map((item) => (
                  <article key={item.id} className="border border-[#171717]/12 bg-white p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-3.5 w-3.5 ${
                              star <= item.rating
                                ? 'fill-[#C89B43] text-[#C89B43]'
                                : 'text-[#171717]/15'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-[#171717]/50">
                        {formatShortDate(item.createdAt)}
                      </span>
                    </div>
                    <p className="font-editorial mt-3 text-lg leading-snug text-[#171717]">
                      “{item.comment}”
                    </p>
                    <p className="mt-3 text-xs font-semibold text-[#171717]">
                      {item.name}
                      <span className="font-normal text-[#171717]/60">
                        {[item.city, item.eventType].filter(Boolean).length > 0
                          ? ` · ${[item.city, item.eventType].filter(Boolean).join(', ')}`
                          : ''}
                      </span>
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Family Stories */}
        {tab === 'stories' && (
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <blockquote
                key={item.id}
                className="flex flex-col justify-between border border-[#171717]/10 border-t-2 border-t-[#D8B878] bg-[#FCFAF6] p-6"
              >
                <p className="font-editorial text-lg italic leading-relaxed text-[#171717]">
                  “{item.quote}”
                </p>
                <footer className="mt-4">
                  <p className="text-sm font-semibold text-[#171717]">{item.name}</p>
                  <p className="text-xs text-[#171717]/60">
                    {item.city} · {item.event}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        )}

        {/* Tab 3: Private Studio Feedback */}
        {tab === 'feedback' && (
          <div className="mt-6 grid gap-6 border border-[#171717]/12 bg-[#F8F4EC] p-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.18em] uppercase text-[#702C38]">
                <MessageSquareHeart className="h-3.5 w-3.5" />
                Private Desk
              </p>
              <h3 className="font-editorial mt-2 text-3xl font-medium text-[#171717]">
                Help shape our next wedding suite
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#171717]/70">
                Suggest a new template, animation, colour option, or report an issue directly to our
                studio.
              </p>
              <a
                href="mailto:omtecho.tech@gmail.com?subject=Omtecho%20Wedding%20Cards%20Feedback"
                className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#171717] hover:text-[#702C38]"
              >
                <Mail className="h-3.5 w-3.5 text-[#702C38]" />
                omtecho.tech@gmail.com
              </a>
            </div>

            <div className="lg:col-span-8">
              {fbSubmitted ? (
                <div className="border border-[#D8B878] bg-white p-6 text-center">
                  <p className="font-editorial text-2xl font-medium text-[#171717]">
                    Feedback received — thank you!
                  </p>
                  <p className="mt-1.5 text-xs text-[#171717]/70">
                    Reference: <span className="font-mono font-semibold text-[#702C38]">{fbSubmitted.referenceCode}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFbSubmitted(null);
                      setFbName('');
                      setFbEmail('');
                      setFbTemplate('');
                      setFbMessage('');
                    }}
                    className="mt-4 border border-[#171717]/25 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#171717]"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFeedbackSubmit} className="space-y-3 border border-[#171717]/12 bg-white p-5">
                  <div className="flex flex-wrap gap-1.5">
                    {FEEDBACK_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFbCategory(cat)}
                        className={`border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          fbCategory === cat
                            ? 'border-[#702C38] bg-[#702C38] text-[#F8F4EC]'
                            : 'border-[#171717]/15 bg-[#FCFAF6] text-[#171717]/80 hover:border-[#702C38]/50'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      value={fbName}
                      onChange={(e) => setFbName(e.target.value)}
                      placeholder="Name (optional)"
                      aria-label="Feedback name"
                      className="w-full border border-[#171717]/20 px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                    />
                    <input
                      type="email"
                      value={fbEmail}
                      onChange={(e) => setFbEmail(e.target.value)}
                      placeholder="Email (optional)"
                      aria-label="Feedback email"
                      className="w-full border border-[#171717]/20 px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                    />
                    <input
                      value={fbTemplate}
                      onChange={(e) => setFbTemplate(e.target.value)}
                      placeholder="Template / Page"
                      aria-label="Template or page"
                      className="w-full border border-[#171717]/20 px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                    />
                  </div>

                  <textarea
                    required
                    rows={2}
                    value={fbMessage}
                    onChange={(e) => setFbMessage(e.target.value)}
                    placeholder="Share your idea, suggestion, or feedback..."
                    aria-label="Feedback message"
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                  />

                  {fbError && (
                    <p className="border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-700" role="alert">
                      {fbError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={fbSubmitting}
                    className="inline-flex items-center gap-2 bg-[#702C38] px-6 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#F8F4EC] hover:bg-[#521E28] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {fbSubmitting ? 'Sending...' : 'Send Feedback'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
