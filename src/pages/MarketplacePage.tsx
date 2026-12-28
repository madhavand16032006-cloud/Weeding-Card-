import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Search } from 'lucide-react';
import { Footer } from '../components/Footer.tsx';
import { Navbar } from '../components/Navbar.tsx';
import { TemplateCardThumbnail } from '../components/TemplateCardThumbnail.tsx';
import { TEMPLATES_SEED, isFreeTemplateSlug } from '../config/templates.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../services/api.ts';
import type { TemplateCategory, TemplateConfig } from '../types/index.ts';
import { formatINR } from '../utils/format.ts';

const CATEGORIES: Array<'All' | TemplateCategory> = [
  'All',
  'Temple Architecture',
  'Grand Interactive',
  'Karaikudi Heritage',
  'Traditional Tamil',
  'Royal Heritage',
  'Floral & Romantic',
  'Modern Minimal',
  'Devotional',
  'Multi-Faith',
  'Storytelling',
  'Luxury Evening',
  'Editorial Print',
  'Destination',
  'Coastal Heritage',
];

export function MarketplacePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<TemplateConfig[]>(TEMPLATES_SEED);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | TemplateCategory>('All');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'under800' | '800to1100' | 'above1100'>('all');
  const [sortBy, setSortBy] = useState<'number' | 'freeFirst' | 'priceAsc' | 'priceDesc'>('number');
  const [creatingSlug, setCreatingSlug] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getTemplates()
      .then((res) => {
        if (res.templates.length > 0) setTemplates(res.templates);
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates
      .filter((t) => (category === 'All' ? true : t.category === category))
      .filter((t) => {
        if (priceFilter === 'free') return isFreeTemplateSlug(t.slug);
        if (priceFilter === 'under800') return !isFreeTemplateSlug(t.slug) && t.price < 800;
        if (priceFilter === '800to1100') return !isFreeTemplateSlug(t.slug) && t.price >= 800 && t.price <= 1100;
        if (priceFilter === 'above1100') return !isFreeTemplateSlug(t.slug) && t.price > 1100;
        return true;
      })
      .filter((t) => {
        if (!q) return true;
        return (
          t.name.toLowerCase().includes(q) ||
          t.tamilName.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.themeTags.some((tag) => tag.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'freeFirst') {
          const af = isFreeTemplateSlug(a.slug) ? 0 : 1;
          const bf = isFreeTemplateSlug(b.slug) ? 0 : 1;
          if (af !== bf) return af - bf;
        }
        if (sortBy === 'priceAsc') return a.price - b.price;
        if (sortBy === 'priceDesc') return b.price - a.price;
        return a.number.localeCompare(b.number);
      });
  }, [templates, search, category, priceFilter, sortBy]);

  const handleCustomize = async (tpl: TemplateConfig) => {
    setError('');
    if (!user) {
      navigate(`/auth?next=${encodeURIComponent(`/templates/${tpl.slug}`)}`);
      return;
    }
    setCreatingSlug(tpl.slug);
    try {
      const res = await api.createInvitation({
        templateSlug: tpl.slug,
        language: tpl.bodyFont === 'tamil' ? 'ta' : 'en',
      });
      navigate(`/editor/${res.invitation.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start invitation');
    } finally {
      setCreatingSlug(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F4EC] text-[#171717]">
      <Navbar />

      <main className="mx-auto max-w-[1280px] px-6 py-14 lg:px-10">
        <div className="flex flex-col gap-4 border-b border-[#171717]/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
              Omtecho Collection · 50 Distinct Suites
            </p>
            <h1 className="font-editorial mt-2 text-5xl font-medium tracking-tight text-[#171717]">
              Wedding Invitation Marketplace
            </h1>
          </div>
          <p className="max-w-md text-sm text-[#171717]/65">
            Every design is built with its own typography, original artwork, animated opening, and responsive bilingual layout.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="mt-8 space-y-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#171717]/40" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by theme, Tamil, floral, palace..."
                className="w-full border border-[#171717]/15 bg-white py-2.5 pl-10 pr-4 text-sm text-[#171717] focus:border-[#702C38] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value as typeof priceFilter)}
                aria-label="Filter by price"
                className="border border-[#171717]/15 bg-white px-3.5 py-2.5 text-xs font-medium text-[#171717] focus:outline-none"
              >
                <option value="all">All Prices (01–50)</option>
                <option value="free">Free Templates (01–05)</option>
                <option value="under800">Under ₹800</option>
                <option value="800to1100">₹800 – ₹1,100</option>
                <option value="above1100">Above ₹1,100</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Sort templates"
                className="border border-[#171717]/15 bg-white px-3.5 py-2.5 text-xs font-medium text-[#171717] focus:outline-none"
              >
                <option value="number">Curated Order (01–50)</option>
                <option value="freeFirst">Free First</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Interactive category filter buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`whitespace-nowrap shrink-0 border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#702C38] bg-[#702C38] text-[#F8F4EC]'
                      : 'border-[#171717]/15 bg-white text-[#171717]/75 hover:border-[#171717]/40 hover:text-[#171717]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </div>
        )}

        {/* Template Grid */}
        {filtered.length === 0 ? (
          <div className="mt-16 border border-[#171717]/12 bg-white p-14 text-center">
            <h2 className="font-editorial text-3xl text-[#171717]">No matching templates</h2>
            <p className="mt-2 text-sm text-[#171717]/65">
              Try clearing your search or selecting a different category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setPriceFilter('all');
              }}
              className="mt-5 border border-[#171717] px-5 py-2.5 text-xs font-medium text-[#171717]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((tpl) => (
              <article key={tpl.id} className="group flex flex-col">
                <Link
                  to={`/templates/${tpl.slug}`}
                  className="overflow-hidden border border-[#171717]/10 bg-white"
                >
                  <TemplateCardThumbnail template={tpl} />
                </Link>
                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                    {tpl.number}. {tpl.name}
                  </h2>
                  <span className={`tabular-nums text-sm font-semibold ${isFreeTemplateSlug(tpl.slug) ? 'text-[#702C38]' : 'text-[#171717]'}`}>
                    {isFreeTemplateSlug(tpl.slug) ? 'Free' : formatINR(tpl.price)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#171717]/60">
                  {tpl.category} · {tpl.tamilName}
                </p>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#171717]/72">
                  {tpl.description}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Link
                    to={`/templates/${tpl.slug}`}
                    className="inline-flex items-center justify-center gap-1.5 border border-[#171717]/25 px-4 py-2.5 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </Link>
                  <button
                    type="button"
                    disabled={creatingSlug === tpl.slug}
                    onClick={() => handleCustomize(tpl)}
                    className="inline-flex items-center justify-center bg-[#702C38] px-4 py-2.5 text-xs font-medium text-[#F8F4EC] transition-colors hover:bg-[#521E28] disabled:opacity-50"
                  >
                    {creatingSlug === tpl.slug ? 'Creating...' : 'Customise'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
