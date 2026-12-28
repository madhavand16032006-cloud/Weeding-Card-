import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Footer } from '../components/Footer.tsx';
import { Navbar } from '../components/Navbar.tsx';
import { PACKAGE_PLANS } from '../config/templates.ts';
import { formatINR } from '../utils/format.ts';

export function PricingPage() {
  return (
    <div className="min-h-screen bg-[#F8F4EC] text-[#171717]">
      <Navbar />

      <main className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#702C38]">
            One-Time Transparent Pricing
          </p>
          <h1 className="font-editorial mt-3 text-5xl font-medium tracking-tight">
            Templates 01–05 are Free. Paid packages for 06–50.
          </h1>
          <p className="mt-4 text-base text-[#171717]/72">
            Publish any of our first five templates at zero cost. For templates 06 to 50, choose a
            package below and pay securely via Razorpay payment gateway.
          </p>
        </div>

        {/* Free tier banner for Templates 01-05 */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border border-[#D8B878]/60 bg-[#5E1F2B] px-7 py-5 text-[#F8F4EC] sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D8B878]">
              Free Forever · Templates 01 – 05
            </p>
            <p className="mt-1 text-sm text-[#F8F4EC]/85">
              Thirumana Mangalyam, Maharaja Royale, Floral Romance, Eternal Elegance, and Divine Blessings — publish live with no payment required.
            </p>
          </div>
          <Link
            to="/templates"
            className="whitespace-nowrap shrink-0 bg-[#D8B878] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#4B1A24] hover:bg-[#e5c98f]"
          >
            Use Free Templates
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {PACKAGE_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`flex flex-col border p-7 ${
                plan.highlighted
                  ? 'border-[#D8B878]/60 bg-[#5E1F2B] text-[#F8F4EC]'
                  : 'border-[#171717]/12 bg-white text-[#171717]'
              }`}
            >
              <div className="flex items-baseline justify-between">
                <h2 className="font-editorial text-3xl font-medium">{plan.name}</h2>
                {plan.highlighted && <span className="text-xs text-[#D8B878]">Recommended</span>}
              </div>
              <p className={`mt-2 text-xs ${plan.highlighted ? 'text-[#F8F4EC]/70' : 'text-[#171717]/60'}`}>
                {plan.audience}
              </p>
              <p className="font-editorial tabular-nums mt-6 text-4xl font-semibold">
                {formatINR(plan.price)}
              </p>
              <p className={`text-xs ${plan.highlighted ? 'text-[#F8F4EC]/55' : 'text-[#171717]/55'}`}>
                Per published invitation (06–50)
              </p>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        plan.highlighted ? 'text-[#D8B878]' : 'text-[#702C38]'
                      }`}
                    />
                    <span className="opacity-85">{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/templates"
                className={`mt-8 inline-flex justify-center px-5 py-3 text-xs font-semibold tracking-wider uppercase transition-colors ${
                  plan.highlighted
                    ? 'bg-[#D8B878] text-[#4B1A24] hover:bg-[#e5c98f]'
                    : 'bg-[#702C38] text-[#F8F4EC] hover:bg-[#521E28]'
                }`}
              >
                Choose {plan.name}
              </Link>
            </div>
          ))}
        </div>

        {/* Concrete Feature Limits Matrix */}
        <div className="mt-16 overflow-x-auto border border-[#171717]/12 bg-white">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[#171717]/12 bg-[#F8F4EC]/70">
              <tr>
                <th className="px-6 py-4 font-medium text-[#171717]">Feature Limit</th>
                {PACKAGE_PLANS.map((p) => (
                  <th key={p.id} className="px-6 py-4 font-editorial text-xl font-medium text-[#171717]">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#171717]/10">
              <tr>
                <td className="px-6 py-3.5 text-[#171717]/75">Wedding Events</td>
                {PACKAGE_PLANS.map((p) => (
                  <td key={p.id} className="px-6 py-3.5 tabular-nums font-medium">
                    Up to {p.limits.maxEvents}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-3.5 text-[#171717]/75">Gallery Photos</td>
                {PACKAGE_PLANS.map((p) => (
                  <td key={p.id} className="px-6 py-3.5 tabular-nums font-medium">
                    Up to {p.limits.maxPhotos}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-3.5 text-[#171717]/75">Custom Unique Slug</td>
                {PACKAGE_PLANS.map((p) => (
                  <td key={p.id} className="px-6 py-3.5">{p.limits.customSlug ? 'Included' : '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-3.5 text-[#171717]/75">Background Audio</td>
                {PACKAGE_PLANS.map((p) => (
                  <td key={p.id} className="px-6 py-3.5">{p.limits.music ? 'Included' : 'Not included'}</td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-3.5 text-[#171717]/75">Event-Wise RSVP Analytics</td>
                {PACKAGE_PLANS.map((p) => (
                  <td key={p.id} className="px-6 py-3.5">{p.limits.analytics ? 'Included' : 'Basic counts'}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </main>

      <Footer />
    </div>
  );
}
