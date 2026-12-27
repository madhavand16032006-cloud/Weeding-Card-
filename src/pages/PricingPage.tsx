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
            Packages designed for every scale of celebration
          </h1>
          <p className="mt-4 text-base text-[#171717]/72">
            Create and edit your wedding invitation as a draft at zero cost. Upgrade once when you are ready to publish your unique shareable link.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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
                Per published invitation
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
        <div className="mt-20 overflow-x-auto border border-[#171717]/12 bg-white">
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

        <div className="mt-10 border border-[#171717]/12 bg-[#FFFFFF] px-7 py-6">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
            Original Craft · Zero Copyright Risk
          </p>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#171717]/75">
            Every template layout, kolam motif, brass Kuthuvilakku blessing lamp, temple emblem, generated artwork, and scratch-to-reveal animation is created originally for Omtecho Studio—never copied from third-party invitation sites or watermarked stock libraries. Fonts use open-licensed Google Fonts, and background music is strictly opt-in using audio you have rights to share.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
