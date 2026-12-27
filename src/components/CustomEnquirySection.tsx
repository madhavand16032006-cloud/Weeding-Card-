import { useState } from 'react';
import { Check, Copy, Mail, Send, Sparkles } from 'lucide-react';
import { api } from '../services/api.ts';
import type {
  CustomEnquiryRecord,
  CustomEnquiryService,
  InvitationLanguage,
} from '../types/index.ts';

const SERVICE_OPTIONS: Array<{
  id: CustomEnquiryService;
  label: string;
  note: string;
}> = [
  {
    id: 'Custom Wedding Card',
    label: 'Custom Card',
    note: 'Unique digital card, custom colours & opening motion',
  },
  {
    id: 'Full Wedding Website',
    label: 'Wedding Website',
    note: 'Multi-event website, gallery, RSVP & unique link',
  },
  {
    id: 'Card + Website Suite',
    label: 'Full Suite',
    note: 'One-of-a-kind animated card + dedicated wedding website',
  },
];

const COLOUR_DIRECTIONS = [
  { id: 'Royal Maroon & Gold', bg: '#702C38', accent: '#D8B878' },
  { id: 'Temple Sandal & Bronze', bg: '#8B4A1E', accent: '#E6C27A' },
  { id: 'Peacock Emerald & Zari', bg: '#0F5E53', accent: '#D8B878' },
  { id: 'Kanchi Crimson & Silk', bg: '#A61C3C', accent: '#F2CA7A' },
  { id: 'Lotus Rose & Ivory', bg: '#B55374', accent: '#F8D8DC' },
  { id: 'Midnight Sapphire', bg: '#13243E', accent: '#DFBE7E' },
];

const BUDGET_OPTIONS = [
  '₹1,500 – ₹3,000',
  '₹3,000 – ₹6,000',
  '₹6,000 – ₹12,000',
  'Discuss with Studio',
];

const STUDIO_EMAIL = 'omtecho.tech@gmail.com';

export function CustomEnquirySection() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [serviceType, setServiceType] = useState<CustomEnquiryService>('Card + Website Suite');
  const [language, setLanguage] = useState<InvitationLanguage>('ta');
  const [preferredTheme, setPreferredTheme] = useState(COLOUR_DIRECTIONS[0].id);
  const [budgetRange, setBudgetRange] = useState(BUDGET_OPTIONS[1]);
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<CustomEnquiryRecord | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.submitEnquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        weddingDate: weddingDate || undefined,
        serviceType,
        language,
        preferredTheme,
        budgetRange,
        message: message.trim(),
      });
      setSubmitted(res.enquiry);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(null);
    setName('');
    setPhone('');
    setEmail('');
    setWeddingDate('');
    setMessage('');
    setError('');
    setCopiedRef(false);
  };

  const buildMailtoHref = (record: CustomEnquiryRecord) => {
    const subject = encodeURIComponent(
      `Custom Wedding Enquiry (${record.referenceCode}) — ${record.serviceType}`
    );
    const body = encodeURIComponent(
      [
        `Reference: ${record.referenceCode}`,
        `Name: ${record.name}`,
        `Phone / WhatsApp: ${record.phone || '-'}`,
        `Email: ${record.email || '-'}`,
        `Wedding Date: ${record.weddingDate || 'To be decided'}`,
        `Requirement: ${record.serviceType}`,
        `Preferred Language: ${record.language.toUpperCase()}`,
        `Colour Direction: ${record.preferredTheme || 'Open to suggestions'}`,
        `Budget Range: ${record.budgetRange || '-'}`,
        '',
        'Details:',
        record.message,
      ].join('\n')
    );
    return `mailto:${STUDIO_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <section
      id="custom-enquiry"
      className="relative overflow-hidden border-t border-[#D8B878]/30 bg-[#171514] py-24 text-[#F8F4EC]"
    >
      {/* Subtle architectural hairline accents */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D8B878]/60 to-transparent" />
      <div className="pointer-events-none absolute -right-24 top-16 h-80 w-80 rounded-full bg-[#702C38]/20 blur-3xl" />

      <div className="relative mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Editorial Pitch Column */}
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.22em] uppercase text-[#D8B878]">
              <Sparkles className="h-3.5 w-3.5" />
              Bespoke Commission Studio
            </p>
            <h2 className="font-editorial mt-4 text-[clamp(2.3rem,3.8vw,3.4rem)] font-medium leading-[1.08] text-[#FCFAF6]">
              Want a fully customised wedding card &amp; website?
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-[#F8F4EC]/75">
              Beyond our 50 ready suites, Omtecho Studio designs one-of-a-kind wedding invitations
              and complete wedding websites built exclusively around your story, temple or venue,
              family traditions, and colour palette.
            </p>

            {/* What's crafted uniquely */}
            <div className="mt-8 space-y-4 border-t border-[#D8B878]/25 pt-7">
              {[
                {
                  num: '01',
                  title: 'Exclusive artwork & custom colours',
                  desc: 'Original temple doors, family crest monograms, and sarees/decor-matched colour themes made only for your wedding.',
                },
                {
                  num: '02',
                  title: 'Full interactive wedding website',
                  desc: 'Opening reveal animation, love story timeline, multi-event schedule, maps, photo gallery, countdown, and live guest RSVP.',
                },
                {
                  num: '03',
                  title: 'Direct remote design collaboration',
                  desc: 'Fast previews, Tamil, English & 4 more Indian scripts, unlimited small text tweaks before your launch date.',
                },
              ].map((item) => (
                <div key={item.num} className="flex gap-4">
                  <span className="font-editorial text-xl font-medium text-[#D8B878] tabular-nums">
                    {item.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#FCFAF6]">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#F8F4EC]/65">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct studio contact card */}
            <div className="mt-9 border border-[#D8B878]/30 bg-white/[0.04] p-5">
              <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#D8B878]">
                Direct Studio Desk · Remote
              </p>
              <a
                href={`mailto:${STUDIO_EMAIL}`}
                className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-[#FCFAF6] hover:text-[#D8B878] transition-colors"
              >
                <Mail className="h-4 w-4 text-[#D8B878]" />
                {STUDIO_EMAIL}
              </a>
              <p className="mt-1.5 text-xs text-[#F8F4EC]/60">
                Send your enquiry here and our studio will reply with design ideas, a custom quote,
                and timeline.
              </p>
            </div>
          </div>

          {/* Right Interactive Enquiry Sheet */}
          <div className="lg:col-span-7">
            <div className="border border-[#D8B878]/40 bg-[#F8F4EC] p-6 text-[#171717] shadow-2xl sm:p-9">
              {submitted ? (
                <div className="py-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#702C38] text-[#F8F4EC]">
                    <Check className="h-7 w-7" />
                  </div>
                  <p className="mt-5 text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
                    Enquiry Received
                  </p>
                  <h3 className="font-editorial mt-2 text-3xl font-medium text-[#171717] sm:text-4xl">
                    Thank you, {submitted.name}
                  </h3>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#171717]/72">
                    Your bespoke request for a <strong>{submitted.serviceType}</strong> has been
                    saved with our studio. We will reach out shortly with custom concepts and
                    pricing.
                  </p>

                  <div className="mx-auto mt-6 inline-flex items-center gap-3 border border-[#171717]/15 bg-white px-4 py-2.5">
                    <span className="text-[11px] uppercase tracking-wider text-[#171717]/55">
                      Ref ID
                    </span>
                    <span className="font-mono text-sm font-semibold text-[#171717]">
                      {submitted.referenceCode}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard?.writeText(submitted.referenceCode).catch(() => {});
                        setCopiedRef(true);
                        setTimeout(() => setCopiedRef(false), 2000);
                      }}
                      className="text-[#702C38] hover:text-[#521E28]"
                      aria-label="Copy reference ID"
                    >
                      {copiedRef ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={buildMailtoHref(submitted)}
                      className="inline-flex items-center gap-2 bg-[#171717] px-6 py-3 text-xs font-semibold tracking-wider uppercase text-[#F8F4EC] transition-colors hover:bg-[#702C38]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Also Send via Email
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="border border-[#171717]/25 bg-white px-6 py-3 text-xs font-semibold tracking-wider uppercase text-[#171717] transition-colors hover:border-[#171717]"
                    >
                      Send Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="border-b border-[#171717]/12 pb-4">
                    <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#702C38]">
                      Custom Design Request
                    </p>
                    <h3 className="font-editorial mt-1 text-3xl font-medium text-[#171717]">
                      Tell us about your dream invitation
                    </h3>
                  </div>

                  {/* Service Type Picker */}
                  <div>
                    <span className="mb-2 block text-xs font-medium text-[#171717]/75">
                      What would you like us to create?
                    </span>
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {SERVICE_OPTIONS.map((opt) => {
                        const active = serviceType === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setServiceType(opt.id)}
                            className={`border px-3.5 py-3 text-left transition-colors ${
                              active
                                ? 'border-[#702C38] bg-[#702C38] text-[#F8F4EC]'
                                : 'border-[#171717]/15 bg-white text-[#171717] hover:border-[#702C38]/50'
                            }`}
                          >
                            <p className="text-xs font-semibold">{opt.label}</p>
                            <p
                              className={`mt-1 text-[11px] leading-snug ${
                                active ? 'text-[#F8F4EC]/80' : 'text-[#171717]/55'
                              }`}
                            >
                              {opt.note}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Name & Phone */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="enq-name" className="mb-1 block text-xs font-medium text-[#171717]/75">
                        Your Name / Couple Names *
                      </label>
                      <input
                        id="enq-name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Karthik & Ananya"
                        className="w-full border border-[#171717]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="enq-phone" className="mb-1 block text-xs font-medium text-[#171717]/75">
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        id="enq-phone"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full border border-[#171717]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Email, Date & Language */}
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="enq-email" className="mb-1 block text-xs font-medium text-[#171717]/75">
                        Email Address
                      </label>
                      <input
                        id="enq-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full border border-[#171717]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="enq-date" className="mb-1 block text-xs font-medium text-[#171717]/75">
                        Wedding Date
                      </label>
                      <input
                        id="enq-date"
                        type="date"
                        value={weddingDate}
                        onChange={(e) => setWeddingDate(e.target.value)}
                        className="w-full border border-[#171717]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="enq-lang" className="mb-1 block text-xs font-medium text-[#171717]/75">
                        Preferred Language
                      </label>
                      <select
                        id="enq-lang"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as InvitationLanguage)}
                        className="w-full border border-[#171717]/20 bg-white px-3 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                      >
                        <option value="ta">தமிழ் (Tamil + English)</option>
                        <option value="en">English</option>
                        <option value="hi">हिन्दी (Hindi)</option>
                        <option value="te">తెలుగు (Telugu)</option>
                        <option value="kn">ಕನ್ನಡ (Kannada)</option>
                        <option value="ml">മലയാളം (Malayalam)</option>
                      </select>
                    </div>
                  </div>

                  {/* Colour Direction Swatches */}
                  <div>
                    <span className="mb-2 block text-xs font-medium text-[#171717]/75">
                      Preferred Colour Direction
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {COLOUR_DIRECTIONS.map((dir) => {
                        const active = preferredTheme === dir.id;
                        return (
                          <button
                            key={dir.id}
                            type="button"
                            onClick={() => setPreferredTheme(dir.id)}
                            className={`inline-flex items-center gap-2 border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                              active
                                ? 'border-[#702C38] bg-[#171717] text-[#F8F4EC]'
                                : 'border-[#171717]/15 bg-white text-[#171717]/80 hover:border-[#171717]/40'
                            }`}
                          >
                            <span className="flex -space-x-1">
                              <span
                                className="h-3 w-3 rounded-full border border-white/40"
                                style={{ backgroundColor: dir.bg }}
                              />
                              <span
                                className="h-3 w-3 rounded-full border border-black/15"
                                style={{ backgroundColor: dir.accent }}
                              />
                            </span>
                            {dir.id}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Budget & Message */}
                  <div>
                    <label htmlFor="enq-budget" className="mb-1 block text-xs font-medium text-[#171717]/75">
                      Estimated Budget
                    </label>
                    <select
                      id="enq-budget"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="w-full border border-[#171717]/20 bg-white px-3 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                    >
                      {BUDGET_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="enq-message" className="mb-1 block text-xs font-medium text-[#171717]/75">
                      Share your vision, venue, events &amp; ideas *
                    </label>
                    <textarea
                      id="enq-message"
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="e.g. We want a Madurai temple-door opening with our wedding colours, 3 events, couple story timeline, and RSVP tracking."
                      className="w-full border border-[#171717]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p className="border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700" role="alert">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 bg-[#702C38] px-7 py-3.5 text-xs font-semibold tracking-wider uppercase text-[#F8F4EC] transition-colors hover:bg-[#521E28] disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {submitting ? 'Sending Enquiry...' : 'Send Custom Enquiry'}
                    </button>
                    <p className="text-[11px] text-[#171717]/55">
                      Saved directly to Omtecho Studio · No payment required to enquire.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
