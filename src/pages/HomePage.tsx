import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, ChevronDown, Sparkles } from 'lucide-react';
import { CustomEnquirySection } from '../components/CustomEnquirySection.tsx';
import { Footer } from '../components/Footer.tsx';
import { Navbar } from '../components/Navbar.tsx';
import { ReviewsFeedbackHub } from '../components/ReviewsFeedbackHub.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { TemplateCardThumbnail } from '../components/TemplateCardThumbnail.tsx';
import {
  HERO_IMAGE_URL,
  INITIAL_SITE_CONTENT,
  TEMPLATES_SEED,
  isFreeTemplateSlug,
} from '../config/templates.ts';
import { api } from '../services/api.ts';
import type { SiteContentConfig, TemplateConfig } from '../types/index.ts';

const QUICK_LINKS = [
  { href: '#templates-showcase', label: 'Templates' },
  { href: '#custom-enquiry', label: 'Custom Card' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#pricing-preview', label: 'Free Access' },
  { href: '#ratings', label: 'Ratings & Feedback' },
  { href: '#faq', label: 'FAQ' },
];

export function HomePage() {
  const [templates, setTemplates] = useState<TemplateConfig[]>(TEMPLATES_SEED);
  const [siteContent, setSiteContent] = useState<SiteContentConfig>(INITIAL_SITE_CONTENT);
  const [openFaq, setOpenFaq] = useState<string | null>(INITIAL_SITE_CONTENT.faqs[0]?.id || null);
  const [sealBroken, setSealBroken] = useState(false);
  const [showTop, setShowTop] = useState(false);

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

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 460);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const templeArchitecture = templates.filter((t) => Number(t.number) >= 41 && t.isFeatured).slice(0, 4);
  const featured =
    templeArchitecture.length === 4 ? templeArchitecture : templates.filter((t) => t.isFeatured).slice(0, 4);

  return (
    <div className="min-h-screen bg-[#F8F4EC] text-[#171717]">
      <Navbar />

      {/* 1. Compact Editorial Hero */}
      <section className="mx-auto max-w-[1280px] px-6 pb-10 pt-8 lg:px-10 lg:pb-12 lg:pt-10">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
              {siteContent.heroAnnouncement}
            </p>
            <h1 className="font-editorial mt-3 text-[clamp(2.4rem,4.1vw,3.8rem)] font-medium leading-[1.06] tracking-tight text-[#171717]">
              {siteContent.heroTitle}
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#171717]/75">
              {siteContent.heroSubtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/templates"
                className="inline-flex items-center gap-2 bg-[#702C38] px-6 py-3 text-sm font-medium text-[#F8F4EC] transition-colors hover:bg-[#521E28]"
              >
                Explore 50 Templates
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/invite/madhavan-priya"
                className="inline-flex items-center gap-2 border border-[#171717]/25 px-6 py-3 text-sm font-medium text-[#171717] transition-colors hover:border-[#171717]"
              >
                Live Sample
              </Link>
              <a
                href="#custom-enquiry"
                className="text-sm font-medium text-[#702C38] underline decoration-[#D8B878] decoration-2 underline-offset-4 hover:text-[#171717]"
              >
                Custom Card Enquiry
              </a>
            </div>

            <div className="mt-7 grid max-w-md grid-cols-3 gap-5 border-t border-[#171717]/12 pt-4">
              <div>
                <p className="font-editorial tabular-nums text-2xl font-semibold text-[#171717]">50</p>
                <p className="text-[11px] text-[#171717]/60">Unique suites</p>
              </div>
              <div>
                <p className="font-editorial tabular-nums text-2xl font-semibold text-[#171717]">6</p>
                <p className="text-[11px] text-[#171717]/60">Indian scripts</p>
              </div>
              <div>
                <p className="font-editorial tabular-nums text-2xl font-semibold text-[#171717]">1</p>
                <p className="text-[11px] text-[#171717]/60">Shareable link</p>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="relative h-full min-h-[320px] overflow-hidden border border-[#171717]/10">
              <SafeImage
                src={HERO_IMAGE_URL}
                alt="Luxury wax sealed wedding invitation suite on ivory travertine"
                className="h-full w-full object-cover"
                fallbackTitle="Omtecho Wedding Cards"
              />
              <div className="absolute inset-x-4 bottom-4 border border-[#D8B878]/70 bg-[#4B1A24]/90 p-4 text-[#F8F4EC] backdrop-blur-sm">
                {!sealBroken ? (
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[10px] tracking-[0.2em] uppercase text-[#D8B878]">
                        Interactive Envelope Demo
                      </p>
                      <p className="font-editorial mt-0.5 text-lg">
                        Madhavan &amp; Priya · 14 Feb 2027
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSealBroken(true)}
                      className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#D8B878] text-[#171717] transition-transform hover:scale-105"
                      aria-label="Open interactive invitation preview"
                    >
                      <span className="font-editorial text-xs font-semibold">M&amp;P</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase text-[#D8B878]">
                        <Sparkles className="h-3 w-3" />
                        Seal Opened
                      </p>
                      <p className="font-editorial mt-0.5 text-base">
                        Sri Kapaleeshwarar Heritage Mandapam, Chennai
                      </p>
                    </div>
                    <Link
                      to="/invite/madhavan-priya"
                      className="whitespace-nowrap shrink-0 border border-[#D8B878] px-3.5 py-2 text-xs font-medium text-[#D8B878] transition-colors hover:bg-[#D8B878] hover:text-[#171717]"
                    >
                      View Full
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick-Jump Section Bar (keeps navigation effortless) */}
      <nav
        aria-label="Jump to section"
        className="border-y border-[#171717]/10 bg-white/90"
      >
        <div className="mx-auto flex max-w-[1280px] items-center gap-2 overflow-x-auto px-6 py-2.5 lg:justify-between lg:px-10">
          <span className="hidden text-[10px] font-semibold tracking-[0.18em] uppercase text-[#171717]/45 lg:inline">
            Jump to
          </span>
          <div className="flex items-center gap-5">
            {QUICK_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap text-xs font-medium text-[#171717]/70 transition-colors hover:text-[#702C38]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </nav>

      {/* 2. Featured Templates Showcase */}
      <section id="templates-showcase" className="bg-white py-14">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
                Signature Collection
              </p>
              <h2 className="font-editorial mt-1 text-3xl font-medium tracking-tight text-[#171717] sm:text-4xl">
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

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((tpl) => (
              <div key={tpl.id} className="group flex flex-col">
                <Link
                  to={`/templates/${tpl.slug}`}
                  className="overflow-hidden border border-[#171717]/10 bg-[#F8F4EC]"
                >
                  <TemplateCardThumbnail template={tpl} />
                </Link>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <Link
                    to={`/templates/${tpl.slug}`}
                    className="font-editorial text-xl font-medium text-[#171717] group-hover:text-[#702C38]"
                  >
                    {tpl.name}
                  </Link>
                  {isFreeTemplateSlug(tpl.slug) && (
                    <span className="text-xs font-semibold text-[#702C38]">Free</span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-[#171717]/60">
                  {tpl.category} · {tpl.tamilName}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Bespoke Custom Wedding Card & Website Enquiry Studio */}
      <CustomEnquirySection />

      {/* 4. Compact How It Works + Key Highlights */}
      <section id="how-it-works" className="border-t border-[#171717]/10 bg-[#F8F4EC] py-14">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
                How It Works
              </p>
              <h2 className="font-editorial mt-1 text-3xl font-medium text-[#171717] sm:text-4xl">
                Pick, personalise &amp; share in minutes.
              </h2>
            </div>
            <p className="text-xs text-[#171717]/65">
              Zero app needed · Tamil &amp; English ready · Instant WhatsApp &amp; QR sharing
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                title: '01. Choose & recolour',
                desc: 'Browse 50 unique suites across Tamil temples, Chettinad heritage, royal palaces, and modern editorials—switch colours live.',
              },
              {
                title: '02. Personalise everything',
                desc: 'Edit names, events, Google Maps, photos, music, and Tamil or English verses with instant preview and autosave.',
              },
              {
                title: '03. Share one link & track RSVPs',
                desc: 'Publish a unique URL with printable QR keepsake cards, scratch-to-reveal effects, and guest RSVP export.',
              },
            ].map((step) => (
              <div key={step.title} className="border border-[#171717]/12 bg-white p-6">
                <h3 className="font-editorial text-2xl font-medium text-[#171717]">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#171717]/70">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Free Templates & Access */}
      <section id="pricing-preview" className="border-t border-[#171717]/10 bg-white py-14">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
                Simple Access
              </p>
              <h2 className="font-editorial mt-1 text-3xl font-medium text-[#171717] sm:text-4xl">
                First five templates are free to publish
              </h2>
            </div>
            <Link
              to="/templates"
              className="text-sm font-medium text-[#171717] underline decoration-[#D8B878] decoration-2 underline-offset-4"
            >
              Browse all 50 templates
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="flex flex-col border border-[#D8B878]/60 bg-[#5E1F2B] p-6 text-[#F8F4EC]">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-editorial text-2xl font-medium">Templates 01 – 05</h3>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#D8B878]">Free</span>
              </div>
              <p className="mt-2 text-xs text-[#F8F4EC]/78">
                Thirumana Mangalyam, Maharaja Royale, Floral Romance, Eternal Elegance, and Divine Blessings.
              </p>
              <p className="mt-4 flex-1 text-sm text-[#F8F4EC]/85">
                Customize live, share your unique link, and collect guest RSVPs immediately with no payment required.
              </p>
              <Link
                to="/templates"
                className="mt-5 inline-flex justify-center bg-[#D8B878] px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#4B1A24] transition-colors hover:bg-[#e5c98f]"
              >
                Use Free Templates
              </Link>
            </div>

            <div className="flex flex-col border border-[#171717]/12 bg-[#FCFAF6] p-6 text-[#171717]">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-editorial text-2xl font-medium">Templates 06 – 50</h3>
                <span className="text-xs font-medium text-[#702C38]">On Request</span>
              </div>
              <p className="mt-2 text-xs text-[#171717]/65">
                Heritage, architectural, editorial, floral, and interactive wedding suites.
              </p>
              <p className="mt-4 flex-1 text-sm text-[#171717]/78">
                Preview and edit any design freely. When you are ready, send a quick enquiry to Omtecho Studio to publish it — no online payment shown.
              </p>
              <a
                href="#custom-enquiry"
                className="mt-5 inline-flex justify-center bg-[#702C38] px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#F8F4EC] transition-colors hover:bg-[#521E28]"
              >
                Send Enquiry
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Unified Tabbed Hub: Ratings, Family Stories & Feedback */}
      <ReviewsFeedbackHub testimonials={siteContent.testimonials} />

      {/* 7. Compact Two-Column FAQ */}
      <section id="faq" className="border-t border-[#171717]/10 bg-[#F8F4EC] py-14">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <h2 className="font-editorial text-3xl font-medium text-[#171717] sm:text-4xl">
              Frequently asked questions
            </h2>
            <p className="text-xs text-[#171717]/60">Click any question to view the answer</p>
          </div>
          <div className="mt-6 grid gap-x-8 md:grid-cols-2">
            {siteContent.faqs.map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <div key={faq.id} className="border-t border-[#171717]/12">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 py-3.5 text-left"
                  >
                    <span className="font-editorial text-lg font-medium text-[#171717]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#702C38] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-xs leading-relaxed text-[#171717]/75">{faq.answer}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />

      {/* Floating Back-to-Top Button */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#D8B878]/70 bg-[#702C38] text-[#F8F4EC] shadow-lg transition-transform hover:scale-105 hover:bg-[#521E28]"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
