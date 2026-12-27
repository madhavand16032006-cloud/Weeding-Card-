import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react';
import { CustomEnquirySection } from '../components/CustomEnquirySection.tsx';
import { FeedbackSection } from '../components/FeedbackSection.tsx';
import { Footer } from '../components/Footer.tsx';
import { Navbar } from '../components/Navbar.tsx';
import { RatingSection } from '../components/RatingSection.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { TemplateCardThumbnail } from '../components/TemplateCardThumbnail.tsx';
import {
  HERO_IMAGE_URL,
  INITIAL_SITE_CONTENT,
  PACKAGE_PLANS,
  TEMPLATES_SEED,
} from '../config/templates.ts';
import { api } from '../services/api.ts';
import type { SiteContentConfig, TemplateConfig } from '../types/index.ts';
import { formatINR } from '../utils/format.ts';

export function HomePage() {
  const [templates, setTemplates] = useState<TemplateConfig[]>(TEMPLATES_SEED);
  const [siteContent, setSiteContent] = useState<SiteContentConfig>(INITIAL_SITE_CONTENT);
  const [openFaq, setOpenFaq] = useState<string | null>(INITIAL_SITE_CONTENT.faqs[0]?.id || null);
  const [sealBroken, setSealBroken] = useState(false);

  useEffect(() => {
    api
      .getTemplates()
      .then((res) => {
        if (res.templates.length > 0) setTemplates(res.templates);
      })
      .catch(() => {});
    api
      .getSiteContent()
      .then((res) => {
        if (res.content) setSiteContent(res.content);
      })
      .catch(() => {});
  }, []);

  const templeArchitecture = templates.filter((t) => Number(t.number) >= 41 && t.isFeatured).slice(0, 4);
  const featured = templeArchitecture.length === 4 ? templeArchitecture : templates.filter((t) => t.isFeatured).slice(0, 4);

  return (
    <div className="min-h-screen bg-[#F8F4EC] text-[#171717]">
      <Navbar />

      {/* 1. Editorial Hero */}
      <section className="mx-auto max-w-[1280px] px-6 pb-20 pt-10 lg:px-10 lg:pb-28 lg:pt-14">
        <div className="grid items-stretch gap-12 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
              {siteContent.heroAnnouncement}
            </p>
            <h1 className="font-editorial mt-5 text-[clamp(2.6rem,4.4vw,4.1rem)] font-medium leading-[1.06] tracking-tight text-[#171717]">
              {siteContent.heroTitle}
            </h1>
            <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-[#171717]/75">
              {siteContent.heroSubtitle}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/templates"
                className="inline-flex items-center gap-2 bg-[#171717] px-7 py-3.5 text-sm font-medium text-[#F8F4EC] transition-colors hover:bg-[#702C38]"
              >
                Explore 50 Templates
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/invite/madhavan-priya"
                className="inline-flex items-center gap-2 border border-[#171717]/25 px-7 py-3.5 text-sm font-medium text-[#171717] transition-colors hover:border-[#171717]"
              >
                Open Live Sample
              </Link>
              <a
                href="#custom-enquiry"
                className="text-sm font-medium text-[#702C38] underline decoration-[#D8B878] decoration-2 underline-offset-4 hover:text-[#171717]"
              >
                Request Custom Card
              </a>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-[#171717]/12 pt-6">
              <div>
                <p className="font-editorial tabular-nums text-3xl font-semibold text-[#171717]">50</p>
                <p className="mt-0.5 text-xs text-[#171717]/60">Unique suites</p>
              </div>
              <div>
                <p className="font-editorial tabular-nums text-3xl font-semibold text-[#171717]">6</p>
                <p className="mt-0.5 text-xs text-[#171717]/60">Indian scripts ready</p>
              </div>
              <div>
                <p className="font-editorial tabular-nums text-3xl font-semibold text-[#171717]">1</p>
                <p className="mt-0.5 text-xs text-[#171717]/60">Shareable link</p>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="relative h-full min-h-[380px] overflow-hidden border border-[#171717]/10">
              <SafeImage
                src={HERO_IMAGE_URL}
                alt="Luxury wax sealed wedding invitation suite on ivory travertine"
                className="h-full w-full object-cover"
                fallbackTitle="Omtecho Wedding Cards"
              />
              {/* Interactive wax seal demonstration overlay */}
              <div className="absolute inset-x-6 bottom-6 border border-[#D8B878]/60 bg-[#171717]/86 p-5 text-[#F8F4EC] backdrop-blur-sm">
                {!sealBroken ? (
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] tracking-[0.2em] uppercase text-[#D8B878]">
                        Interactive Envelope Demo
                      </p>
                      <p className="font-editorial mt-1 text-xl">
                        Madhavan & Priya · 14 Feb 2027
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSealBroken(true)}
                      className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#D8B878] text-[#171717] transition-transform hover:scale-105"
                      aria-label="Open interactive invitation preview"
                    >
                      <span className="font-editorial text-xs font-semibold">M&P</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="flex items-center gap-1.5 text-[11px] tracking-[0.18em] uppercase text-[#D8B878]">
                        <Sparkles className="h-3 w-3" />
                        Seal Opened
                      </p>
                      <p className="font-editorial mt-1 text-lg">
                        Sri Kapaleeshwarar Heritage Mandapam, Chennai
                      </p>
                    </div>
                    <Link
                      to="/invite/madhavan-priya"
                      className="whitespace-nowrap shrink-0 border border-[#D8B878] px-4 py-2 text-xs font-medium text-[#D8B878] transition-colors hover:bg-[#D8B878] hover:text-[#171717]"
                    >
                      View Full Invite
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Templates Showcase */}
      <section className="border-t border-[#171717]/10 bg-white py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
                Signature Collection
              </p>
              <h2 className="font-editorial mt-2 text-4xl font-medium tracking-tight text-[#171717]">
                Crafted from scratch, never recycled.
              </h2>
            </div>
            <Link
              to="/templates"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#171717] underline decoration-[#D8B878] decoration-2 underline-offset-4 hover:text-[#702C38]"
            >
              View all 50 templates
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((tpl) => (
              <div key={tpl.id} className="group flex flex-col">
                <Link
                  to={`/templates/${tpl.slug}`}
                  className="overflow-hidden border border-[#171717]/10 bg-[#F8F4EC]"
                >
                  <TemplateCardThumbnail template={tpl} />
                </Link>
                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <Link
                    to={`/templates/${tpl.slug}`}
                    className="font-editorial text-2xl font-medium text-[#171717] group-hover:text-[#702C38]"
                  >
                    {tpl.name}
                  </Link>
                  <span className="tabular-nums text-sm font-medium text-[#171717]/75">
                    {formatINR(tpl.price)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#171717]/60">
                  {tpl.category} · {tpl.tamilName}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Bespoke Custom Wedding Card & Website Enquiry Studio */}
      <CustomEnquirySection />

      {/* 4. How It Works (Editorial Numbering) */}
      <section id="how-it-works" className="border-t border-[#171717]/10 bg-[#F8F4EC] py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
              How It Works
            </p>
            <h2 className="font-editorial mt-2 text-4xl font-medium text-[#171717]">
              From template selection to guest RSVPs in minutes.
            </h2>
          </div>

          <div className="mt-14 grid gap-10 border-t border-[#171717]/12 pt-10 md:grid-cols-3">
            <div>
              <h3 className="font-editorial text-2xl font-medium text-[#171717]">
                01. Choose your wedding suite
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#171717]/70">
                Browse ten original templates spanning Dravidian Tamil temples, Chettinad heritage, royal palaces, Christian cathedral arches, Nikah geometry, and modern minimalism.
              </p>
            </div>
            <div>
              <h3 className="font-editorial text-2xl font-medium text-[#171717]">
                02. Personalise live in three panels
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#171717]/70">
                Edit names, family details, Tamil or English copy, multiple wedding events, Google Maps links, gallery photos, colours, and section order with instant preview and autosave.
              </p>
            </div>
            <div>
              <h3 className="font-editorial text-2xl font-medium text-[#171717]">
                03. Publish a unique link & manage RSVPs
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#171717]/70">
                Unlock your custom shareable URL, download printable QR keepsake cards, share directly on WhatsApp, and track guest responses with CSV export.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Asymmetric Feature Grid */}
      <section className="border-t border-[#171717]/10 bg-white py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="border border-[#171717]/10 bg-[#F8F4EC] p-8 md:col-span-2">
              <p className="text-xs tracking-[0.18em] uppercase text-[#702C38]">
                Built for Bilingual Families
              </p>
              <h3 className="font-editorial mt-3 text-3xl font-medium text-[#171717]">
                True Tamil & English typography, paired with multi-event schedules.
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#171717]/72">
                Every invitation renders Noto Serif Tamil seamlessly alongside Cormorant Garamond so auspicious verses, muhurtham notes, and reception timings read effortlessly on Android, iPhone, and desktop.
              </p>
            </div>

            <div className="border border-[#171717]/10 bg-[#171717] p-8 text-[#F8F4EC]">
              <p className="text-xs tracking-[0.18em] uppercase text-[#D8B878]">
                Zero App Required
              </p>
              <h3 className="font-editorial mt-3 text-3xl font-medium">
                One URL for every guest.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#F8F4EC]/70">
                Edit venue changes even after sending links—guests always see the latest schedule without re-downloading PDFs.
              </p>
            </div>

            <div className="border border-[#171717]/10 bg-white p-8">
              <p className="text-xs tracking-[0.18em] uppercase text-[#702C38]">
                Interactive Keepsakes
              </p>
              <h3 className="font-editorial mt-3 text-2xl font-medium text-[#171717]">
                Scratch-to-reveal names & temple lamp blessings.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#171717]/70">
                Guests scratch metallic foil to uncover the couple’s names and date, watch floating motion reels, and tap a brass Kuthuvilakku lamp to offer a blessing.
              </p>
            </div>

            <div className="border border-[#171717]/10 bg-white p-8 md:col-span-2">
              <p className="text-xs tracking-[0.18em] uppercase text-[#702C38]">
                WhatsApp, RSVP & Zero Copyright Risk
              </p>
              <h3 className="font-editorial mt-3 text-2xl font-medium text-[#171717]">
                Instant WhatsApp sharing, printable QR cards & 100% original art.
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#171717]/70">
                Track event-wise RSVPs with CSV export and print QR keepsake cards on envelopes. Every motif, illustration, font pairing, and animation is original to Omtecho Studio—safe to publish and share everywhere.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Pricing Preview */}
      <section className="border-t border-[#171717]/10 bg-[#F8F4EC] py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
                Transparent Packages
              </p>
              <h2 className="font-editorial mt-2 text-4xl font-medium text-[#171717]">
                Draft free. Pay only when you publish.
              </h2>
            </div>
            <Link
              to="/pricing"
              className="text-sm font-medium text-[#171717] underline decoration-[#D8B878] decoration-2 underline-offset-4"
            >
              Compare all features
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {PACKAGE_PLANS.slice(0, 3).map((plan) => (
              <div
                key={plan.id}
                className={`flex flex-col border p-8 ${
                  plan.highlighted
                    ? 'border-[#702C38] bg-[#171717] text-[#F8F4EC]'
                    : 'border-[#171717]/12 bg-white text-[#171717]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-editorial text-3xl font-medium">{plan.name}</h3>
                  {plan.highlighted && (
                    <span className="text-xs text-[#D8B878]">Most Selected</span>
                  )}
                </div>
                <p
                  className={`mt-2 text-xs ${
                    plan.highlighted ? 'text-[#F8F4EC]/70' : 'text-[#171717]/65'
                  }`}
                >
                  {plan.audience}
                </p>
                <p className="font-editorial tabular-nums mt-6 text-4xl font-semibold">
                  {formatINR(plan.price)}
                </p>
                <p
                  className={`text-xs ${
                    plan.highlighted ? 'text-[#F8F4EC]/55' : 'text-[#171717]/55'
                  }`}
                >
                  One-time per invitation
                </p>
                <ul className="mt-6 flex-1 space-y-2.5 text-sm opacity-85">
                  {plan.features.slice(0, 5).map((f) => (
                    <li key={f} className="border-t border-current/10 pt-2.5 first:border-t-0 first:pt-0">
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/templates"
                  className={`mt-8 inline-flex justify-center px-5 py-3 text-xs font-semibold tracking-wider uppercase transition-colors ${
                    plan.highlighted
                      ? 'bg-[#D8B878] text-[#171717] hover:bg-[#e5c98f]'
                      : 'bg-[#171717] text-[#F8F4EC] hover:bg-[#702C38]'
                  }`}
                >
                  Select Template
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Testimonials */}
      <section className="border-t border-[#171717]/10 bg-white py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
            Family Stories
          </p>
          <h2 className="font-editorial mt-2 text-4xl font-medium text-[#171717]">
            Trusted by couples across Tamil Nadu and abroad.
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {siteContent.testimonials.map((item) => (
              <blockquote
                key={item.id}
                className="flex flex-col justify-between border-t border-[#D8B878] pt-6"
              >
                <p className="font-editorial text-xl italic leading-relaxed text-[#171717]">
                  “{item.quote}”
                </p>
                <footer className="mt-6">
                  <p className="text-sm font-semibold text-[#171717]">{item.name}</p>
                  <p className="text-xs text-[#171717]/60">
                    {item.city} · {item.event}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Customer Ratings & Reviews */}
      <RatingSection />

      {/* 8. Private Studio Feedback */}
      <FeedbackSection />

      {/* 9. FAQ Accordion */}
      <section className="border-t border-[#171717]/10 bg-[#F8F4EC] py-24">
        <div className="mx-auto max-w-[820px] px-6">
          <h2 className="font-editorial text-center text-4xl font-medium text-[#171717]">
            Frequently asked questions
          </h2>
          <div className="mt-10 divide-y divide-[#171717]/12 border-y border-[#171717]/12">
            {siteContent.faqs.map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className="font-editorial text-xl font-medium text-[#171717]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#702C38] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm leading-relaxed text-[#171717]/75">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
