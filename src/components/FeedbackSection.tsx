import { useState } from 'react';
import { Check, Mail, MessageSquareHeart, Send } from 'lucide-react';
import { api } from '../services/api.ts';
import type { FeedbackCategory, FeedbackRecord } from '../types/index.ts';

const CATEGORIES: FeedbackCategory[] = [
  'New Feature Idea',
  'Template Design',
  'Colour & Motion',
  'Bug Report',
  'General Feedback',
];

export function FeedbackSection() {
  const [category, setCategory] = useState<FeedbackCategory>('New Feature Idea');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pageOrTemplate, setPageOrTemplate] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<FeedbackRecord | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.submitFeedback({
        name: name.trim() || undefined,
        email: email.trim() || undefined,
        category,
        pageOrTemplate: pageOrTemplate.trim() || undefined,
        message: message.trim(),
      });
      setSubmitted(res.feedback);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(null);
    setName('');
    setEmail('');
    setPageOrTemplate('');
    setMessage('');
    setError('');
  };

  return (
    <section id="feedback" className="border-t border-[#171717]/10 bg-white py-20">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="grid gap-10 border border-[#171717]/12 bg-[#F8F4EC] p-7 sm:p-10 lg:grid-cols-12 lg:items-center">
          {/* Left Editorial Intro */}
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
              <MessageSquareHeart className="h-3.5 w-3.5" />
              Studio Feedback Desk
            </p>
            <h2 className="font-editorial mt-3 text-4xl font-medium leading-[1.08] text-[#171717]">
              Help shape what we design next
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#171717]/72">
              Have an idea for a new wedding theme, temple opening animation, colour combination,
              or improvement? Send private feedback directly to our studio—we read every note.
            </p>
            <div className="mt-6 border-t border-[#171717]/12 pt-5">
              <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#171717]/55">
                Direct Email
              </p>
              <a
                href="mailto:omtecho.tech@gmail.com?subject=Omtecho%20Wedding%20Cards%20Feedback"
                className="mt-1.5 inline-flex items-center gap-2 text-sm font-medium text-[#171717] hover:text-[#702C38]"
              >
                <Mail className="h-4 w-4 text-[#702C38]" />
                omtecho.tech@gmail.com
              </a>
            </div>
          </div>

          {/* Right Feedback Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="border border-[#D8B878] bg-white p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#702C38] text-[#F8F4EC]">
                  <Check className="h-6 w-6" />
                </div>
                <h3 className="font-editorial mt-4 text-3xl font-medium text-[#171717]">
                  Feedback sent — thank you!
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#171717]/70">
                  We saved your <strong>{submitted.category}</strong> note under reference{' '}
                  <span className="font-mono text-xs font-semibold text-[#702C38]">
                    {submitted.referenceCode}
                  </span>
                  . Our team reviews every suggestion.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-6 border border-[#171717]/25 px-6 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#171717] hover:border-[#171717]"
                >
                  Send More Feedback
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 border border-[#171717]/12 bg-white p-6 sm:p-7">
                <div>
                  <span className="mb-2 block text-xs font-medium text-[#171717]/75">
                    What is your feedback about?
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => {
                      const active = category === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`border px-3 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[#702C38] bg-[#702C38] text-[#F8F4EC]'
                              : 'border-[#171717]/15 bg-[#FCFAF6] text-[#171717]/80 hover:border-[#702C38]/50'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="fbk-name" className="mb-1 block text-xs font-medium text-[#171717]/75">
                      Name (optional)
                    </label>
                    <input
                      id="fbk-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full border border-[#171717]/20 px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="fbk-email" className="mb-1 block text-xs font-medium text-[#171717]/75">
                      Email (optional)
                    </label>
                    <input
                      id="fbk-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="If you'd like a reply"
                      className="w-full border border-[#171717]/20 px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="fbk-tpl" className="mb-1 block text-xs font-medium text-[#171717]/75">
                      Template / Page
                    </label>
                    <input
                      id="fbk-tpl"
                      value={pageOrTemplate}
                      onChange={(e) => setPageOrTemplate(e.target.value)}
                      placeholder="e.g. Madurai Gopuram"
                      className="w-full border border-[#171717]/20 px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="fbk-message" className="mb-1 block text-xs font-medium text-[#171717]/75">
                    Your Feedback or Suggestion *
                  </label>
                  <textarea
                    id="fbk-message"
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share what you liked, anything confusing, or a new idea you'd love to see..."
                    className="w-full border border-[#171717]/20 px-3 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                  />
                </div>

                {error && (
                  <p className="border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700" role="alert">
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 bg-[#702C38] px-6 py-3 text-xs font-semibold tracking-wider uppercase text-[#F8F4EC] transition-colors hover:bg-[#521E28] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {submitting ? 'Sending...' : 'Send Feedback'}
                  </button>
                  <span className="text-[11px] text-[#171717]/55">
                    Private — visible only to Omtecho Studio.
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
