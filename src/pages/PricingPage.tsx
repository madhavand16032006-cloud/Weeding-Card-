import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Footer } from '../components/Footer.tsx';
import { Navbar } from '../components/Navbar.tsx';

export function PricingPage() {
  return (
    <div className="min-h-screen bg-[#F8F4EC] text-[#171717]">
      <Navbar />

      <main className="mx-auto max-w-[1120px] px-6 py-16 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#702C38]">
            Simple Access
          </p>
          <h1 className="font-editorial mt-3 text-5xl font-medium tracking-tight">
            First five templates are completely free
          </h1>
          <p className="mt-4 text-base text-[#171717]/72">
            Start and publish any of our first five signature designs at zero cost. For all
            remaining templates (06–50), send a quick enquiry to Omtecho Studio.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="flex flex-col border border-[#D8B878]/60 bg-[#5E1F2B] p-8 text-[#F8F4EC]">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-editorial text-3xl font-medium">Templates 01 – 05</h2>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#D8B878]">
                Free
              </span>
            </div>
            <p className="mt-2 text-xs text-[#F8F4EC]/75">
              Thirumana Mangalyam · Maharaja Royale · Floral Romance · Eternal Elegance · Divine Blessings
            </p>
            <ul className="mt-6 flex-1 space-y-2.5 text-sm">
              {[
                'Instant live publishing — no payment required',
                'Unique shareable wedding invitation URL',
                'Tamil & English bilingual customization',
                'Multi-event schedule, gallery & venue maps',
                'Guest RSVP collection & WhatsApp share link',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D8B878]" />
                  <span className="opacity-90">{item}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/templates"
              className="mt-8 inline-flex justify-center bg-[#D8B878] px-5 py-3 text-xs font-semibold tracking-wider uppercase text-[#4B1A24] transition-colors hover:bg-[#e5c98f]"
            >
              Start With Free Templates
            </Link>
          </div>

          <div className="flex flex-col border border-[#171717]/12 bg-white p-8 text-[#171717]">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-editorial text-3xl font-medium">Templates 06 – 50</h2>
              <span className="text-xs font-medium text-[#702C38]">On Request</span>
            </div>
            <p className="mt-2 text-xs text-[#171717]/65">
              All heritage, temple architecture, editorial, floral, and interactive suites
            </p>
            <ul className="mt-6 flex-1 space-y-2.5 text-sm">
              {[
                'Preview and edit every design freely',
                'No online payment shown on the website',
                'Send a simple enquiry when ready to publish',
                'Custom colours, script options & studio support',
                'Direct remote help via omtecho.tech@gmail.com',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#702C38]" />
                  <span className="opacity-85">{item}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/#custom-enquiry"
              className="mt-8 inline-flex justify-center bg-[#702C38] px-5 py-3 text-xs font-semibold tracking-wider uppercase text-[#F8F4EC] transition-colors hover:bg-[#521E28]"
            >
              Send Enquiry
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
