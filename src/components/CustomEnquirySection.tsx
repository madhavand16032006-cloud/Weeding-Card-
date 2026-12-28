import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, Mail, Send } from 'lucide-react';
import { api } from '../services/api.ts';
import type {
  CustomEnquiryRecord,
  CustomEnquiryService,
  InvitationLanguage,
} from '../types/index.ts';

const SERVICE_OPTIONS: Array<{
  id: CustomEnquiryService;
  label: string;
}> = [
  { id: 'Custom Wedding Card', label: 'Custom Card' },
  { id: 'Full Wedding Website', label: 'Wedding Website' },
  { id: 'Card + Website Suite', label: 'Both' },
];

const STUDIO_EMAIL = 'omtecho.tech@gmail.com';

export function CustomEnquirySection() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState<CustomEnquiryService>('Custom Wedding Card');
  const [message, setMessage] = useState('');

  // Optional fields collapsed by default to keep enquiry quick and simple
  const [showMore, setShowMore] = useState(false);
  const [weddingDate, setWeddingDate] = useState('');
  const [email, setEmail] = useState('');
  const [language, setLanguage] = useState<InvitationLanguage>('ta');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<CustomEnquiryRecord | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (cleanPhone.length < 7) {
      setError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (cleanMessage.length < 5) {
      setError('Please write a short message about what you need.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitEnquiry({
        name: cleanName,
        phone: cleanPhone,
        email: email.trim() || undefined,
        weddingDate: weddingDate || undefined,
        serviceType,
        language,
        message: cleanMessage,
      });
      setSubmitted(res.enquiry);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(null);
    setName('');
    setPhone('');
    setMessage('');
    setWeddingDate('');
    setEmail('');
    setLanguage('ta');
    setShowMore(false);
    setError('');
    setCopiedRef(false);
  };

  const buildMailtoHref = (record: CustomEnquiryRecord) => {
    const subject = encodeURIComponent(
      `Custom Enquiry (${record.referenceCode}) — ${record.serviceType}`
    );
    const body = encodeURIComponent(
      [
        `Ref: ${record.referenceCode}`,
        `Name: ${record.name}`,
        `Phone / WhatsApp: ${record.phone || '-'}`,
        record.email ? `Email: ${record.email}` : '',
        record.weddingDate ? `Wedding Date: ${record.weddingDate}` : '',
        `Need: ${record.serviceType}`,
        '',
        record.message,
      ]
        .filter(Boolean)
        .join('\n')
    );
    return `mailto:${STUDIO_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <section
      id="custom-enquiry"
      className="relative overflow-hidden border-t border-[#D8B878]/45 bg-[#5E1F2B] py-12 text-[#F8F4EC]"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D8B878]/80 to-transparent" />

      <div className="relative mx-auto max-w-[1160px] px-6 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          {/* Short, welcoming intro */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#D8B878]">
              Custom Design
            </p>
            <h2 className="font-editorial mt-2 text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.08] text-[#FCFAF6]">
              Need a custom wedding card?
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#F8F4EC]/78">
              Send us your name, number, and a short note. Our team will get back to you quickly
              with ideas and pricing.
            </p>

            <a
              href={`mailto:${STUDIO_EMAIL}`}
              className="mt-5 inline-flex items-center gap-2 border border-[#D8B878]/35 bg-white/[0.05] px-4 py-2.5 text-xs font-medium text-[#FCFAF6] transition-colors hover:border-[#D8B878] hover:text-[#D8B878]"
            >
              <Mail className="h-3.5 w-3.5 text-[#D8B878]" />
              {STUDIO_EMAIL}
            </a>
          </div>

          {/* Simple 4-field enquiry form */}
          <div className="lg:col-span-7">
            <div className="border border-[#D8B878]/40 bg-[#F8F4EC] p-5 text-[#171717] shadow-xl sm:p-6">
              {submitted ? (
                <div className="py-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#702C38] text-[#F8F4EC]">
                    <Check className="h-6 w-6" />
                  </div>
                  <h3 className="font-editorial mt-4 text-3xl font-medium text-[#171717]">
                    Thank you, {submitted.name}!
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-[#171717]/72">
                    Your enquiry has been sent. We will contact you soon on{' '}
                    <strong>{submitted.phone}</strong>.
                  </p>

                  <div className="mx-auto mt-5 inline-flex items-center gap-2.5 border border-[#171717]/15 bg-white px-4 py-2">
                    <span className="text-[11px] uppercase tracking-wider text-[#171717]/55">
                      Ref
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

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={buildMailtoHref(submitted)}
                      className="inline-flex items-center gap-2 border border-[#171717]/20 bg-white px-5 py-2.5 text-xs font-semibold text-[#171717] transition-colors hover:border-[#702C38]"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#702C38]" />
                      Email Copy
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="bg-[#702C38] px-5 py-2.5 text-xs font-semibold text-[#F8F4EC] transition-colors hover:bg-[#521E28]"
                    >
                      Send Another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-editorial text-2xl font-medium text-[#171717] sm:text-3xl">
                      Send Enquiry
                    </h3>
                    <span className="text-[11px] text-[#171717]/55">Free · No payment</span>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="enq-name" className="mb-1 block text-xs font-medium text-[#171717]/80">
                        Your Name *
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
                      <label htmlFor="enq-phone" className="mb-1 block text-xs font-medium text-[#171717]/80">
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="enq-phone"
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full border border-[#171717]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-[#171717]/80">
                      What do you need?
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {SERVICE_OPTIONS.map((opt) => {
                        const active = serviceType === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setServiceType(opt.id)}
                            className={`border px-3 py-2 text-center text-xs font-medium transition-colors ${
                              active
                                ? 'border-[#702C38] bg-[#702C38] text-[#F8F4EC]'
                                : 'border-[#171717]/15 bg-white text-[#171717] hover:border-[#702C38]/50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enq-message" className="mb-1 block text-xs font-medium text-[#171717]/80">
                      Your Message *
                    </label>
                    <textarea
                      id="enq-message"
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us your wedding theme, colours, or any idea..."
                      className="w-full border border-[#171717]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                    />
                  </div>

                  {/* Collapsible optional extras */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowMore((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#702C38] hover:text-[#521E28]"
                    >
                      {showMore ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      {showMore ? 'Hide optional details' : 'Add wedding date, email or language (optional)'}
                    </button>

                    {showMore && (
                      <div className="mt-3 grid gap-3 sm:grid-cols-3 border-t border-[#171717]/10 pt-3">
                        <div>
                          <label htmlFor="enq-date" className="mb-1 block text-xs font-medium text-[#171717]/75">
                            Wedding Date
                          </label>
                          <input
                            id="enq-date"
                            type="date"
                            value={weddingDate}
                            onChange={(e) => setWeddingDate(e.target.value)}
                            className="w-full border border-[#171717]/20 bg-white px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="enq-email" className="mb-1 block text-xs font-medium text-[#171717]/75">
                            Email
                          </label>
                          <input
                            id="enq-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="w-full border border-[#171717]/20 bg-white px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="enq-lang" className="mb-1 block text-xs font-medium text-[#171717]/75">
                            Language
                          </label>
                          <select
                            id="enq-lang"
                            value={language}
                            onChange={(e) => setLanguage(e.target.value as InvitationLanguage)}
                            className="w-full border border-[#171717]/20 bg-white px-2.5 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                          >
                            <option value="ta">Tamil</option>
                            <option value="en">English</option>
                            <option value="hi">Hindi</option>
                            <option value="te">Telugu</option>
                            <option value="kn">Kannada</option>
                            <option value="ml">Malayalam</option>
                          </select>
                        </div>
                      </div>
                    )}
                  </div>

                  {error && (
                    <p
                      className="border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700"
                      role="alert"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 bg-[#702C38] px-6 py-3 text-xs font-semibold tracking-wider uppercase text-[#F8F4EC] transition-colors hover:bg-[#521E28] disabled:opacity-50 sm:w-auto"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {submitting ? 'Sending...' : 'Send Enquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
