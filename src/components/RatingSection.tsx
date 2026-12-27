import { useEffect, useState } from 'react';
import { Check, Star } from 'lucide-react';
import { api } from '../services/api.ts';
import type { RatingRecord, RatingSummary } from '../types/index.ts';
import { formatShortDate } from '../utils/format.ts';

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

const EMPTY_SUMMARY: RatingSummary = {
  average: 0,
  total: 0,
  distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
};

export function RatingSection() {
  const [ratings, setRatings] = useState<RatingRecord[]>([]);
  const [summary, setSummary] = useState<RatingSummary>(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);

  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [eventType, setEventType] = useState(EVENT_OPTIONS[0]);
  const [comment, setComment] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    api
      .getRatings()
      .then((res) => {
        setRatings(res.ratings);
        setSummary(res.summary);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmittedNotice(false);
    setSubmitting(true);
    try {
      const res = await api.submitRating({
        name: name.trim(),
        city: city.trim() || undefined,
        eventType,
        rating: selectedRating,
        comment: comment.trim(),
      });
      setRatings((prev) => [res.rating, ...prev]);
      setSummary(res.summary);
      setName('');
      setCity('');
      setComment('');
      setSelectedRating(5);
      setSubmittedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit your rating.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeStars = hoverRating || selectedRating;

  return (
    <section id="ratings" className="border-t border-[#171717]/10 bg-[#FCFAF6] py-24">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
              Couple Ratings &amp; Reviews
            </p>
            <h2 className="font-editorial mt-2 text-4xl font-medium text-[#171717]">
              Rate your Omtecho experience
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#171717]/65">
            Honest star ratings shared directly by couples and families using our digital wedding
            cards and websites.
          </p>
        </div>

        {/* Summary + Interactive Rating Form */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left: Live Rating Summary */}
          <div className="flex flex-col justify-between border border-[#171717]/12 bg-white p-8 lg:col-span-5">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#702C38]">
                Verified Guest Score
              </p>
              <div className="mt-5 flex items-end gap-4">
                <span className="font-editorial tabular-nums text-6xl font-semibold leading-none text-[#171717]">
                  {summary.total > 0 ? summary.average.toFixed(1) : '—'}
                </span>
                <div className="pb-1">
                  <div className="flex items-center gap-0.5" aria-label={`Average rating ${summary.average} out of 5`}>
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
                  <p className="mt-1 text-xs text-[#171717]/60">
                    {summary.total === 0
                      ? 'No ratings yet — be the first!'
                      : `Based on ${summary.total} ${summary.total === 1 ? 'review' : 'reviews'}`}
                  </p>
                </div>
              </div>

              {/* Distribution Bars */}
              <div className="mt-8 space-y-2.5 border-t border-[#171717]/10 pt-6">
                {([5, 4, 3, 2, 1] as const).map((star) => {
                  const count = summary.distribution[star] || 0;
                  const pct = summary.total > 0 ? Math.round((count / summary.total) * 100) : 0;
                  return (
                    <div key={star} className="flex items-center gap-3 text-xs">
                      <span className="flex w-9 items-center gap-1 font-medium text-[#171717]/80 tabular-nums">
                        {star}
                        <Star className="h-3 w-3 fill-[#C89B43] text-[#C89B43]" />
                      </span>
                      <div className="h-2 flex-1 overflow-hidden bg-[#F0EAE0]">
                        <div
                          className="h-full bg-[#702C38] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-[11px] text-[#171717]/55 tabular-nums">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="mt-8 border-t border-[#171717]/10 pt-4 text-xs text-[#171717]/55">
              Every rating is saved live and helps future families pick their wedding suite with
              confidence.
            </p>
          </div>

          {/* Right: Interactive Submit Rating Form */}
          <form
            onSubmit={handleSubmit}
            className="border border-[#171717]/12 bg-[#F8F4EC] p-7 sm:p-8 lg:col-span-7 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#171717]/12 pb-4">
              <h3 className="font-editorial text-3xl font-medium text-[#171717]">
                Leave a rating
              </h3>
              <span className="text-xs font-medium text-[#702C38]">
                {STAR_LABELS[activeStars]}
              </span>
            </div>

            {/* Interactive Star Row */}
            <div>
              <span className="mb-2 block text-xs font-medium text-[#171717]/75">
                Tap to rate *
              </span>
              <div
                className="inline-flex items-center gap-1.5"
                onMouseLeave={() => setHoverRating(0)}
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const filled = star <= activeStars;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onClick={() => setSelectedRating(star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      className="cursor-pointer p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-7 w-7 transition-colors ${
                          filled
                            ? 'fill-[#C89B43] text-[#C89B43]'
                            : 'text-[#171717]/25 hover:text-[#C89B43]/70'
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-xs font-medium text-[#171717]/65 tabular-nums">
                  {selectedRating}.0 / 5
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="rat-name" className="mb-1 block text-xs font-medium text-[#171717]/75">
                  Your Name *
                </label>
                <input
                  id="rat-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Priya & Arun"
                  className="w-full border border-[#171717]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="rat-city" className="mb-1 block text-xs font-medium text-[#171717]/75">
                  City
                </label>
                <input
                  id="rat-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Chennai"
                  className="w-full border border-[#171717]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="rat-event" className="mb-1 block text-xs font-medium text-[#171717]/75">
                  Occasion
                </label>
                <select
                  id="rat-event"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full border border-[#171717]/20 bg-white px-3 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                >
                  {EVENT_OPTIONS.map((ev) => (
                    <option key={ev} value={ev}>
                      {ev}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="rat-comment" className="mb-1 block text-xs font-medium text-[#171717]/75">
                Your Review *
              </label>
              <textarea
                id="rat-comment"
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell others what you loved about the designs, animations, colour options, or support..."
                className="w-full border border-[#171717]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
              />
            </div>

            {error && (
              <p className="border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700" role="alert">
                {error}
              </p>
            )}

            {submittedNotice && (
              <p className="inline-flex items-center gap-2 border border-[#D8B878] bg-white px-3.5 py-2 text-xs font-medium text-[#171717]">
                <Check className="h-3.5 w-3.5 text-[#702C38]" />
                Thank you! Your rating has been published.
              </p>
            )}

            <div className="pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 bg-[#171717] px-7 py-3 text-xs font-semibold tracking-wider uppercase text-[#F8F4EC] transition-colors hover:bg-[#702C38] disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Rating'}
              </button>
            </div>
          </form>
        </div>

        {/* Submitted Reviews Grid */}
        {!loading && ratings.length > 0 && (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {ratings.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between border border-[#171717]/12 bg-white p-6"
              >
                <div>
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
                  <p className="font-editorial mt-4 text-xl leading-snug text-[#171717]">
                    “{item.comment}”
                  </p>
                </div>
                <footer className="mt-5 border-t border-[#171717]/10 pt-3">
                  <p className="text-sm font-semibold text-[#171717]">{item.name}</p>
                  <p className="text-xs text-[#171717]/60">
                    {[item.city, item.eventType].filter(Boolean).join(' · ') || 'Verified Reviewer'}
                  </p>
                </footer>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
