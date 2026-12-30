import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, ExternalLink, Pencil, RotateCcw, Star, X } from 'lucide-react';
import { Navbar } from '../components/Navbar.tsx';
import { isFreeTemplateSlug } from '../config/templates.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../services/api.ts';
import type {
  AdminOverviewStats,
  CustomEnquiryRecord,
  CustomEnquiryStatus,
  FeedbackRecord,
  FeedbackStatus,
  InvitationRecord,
  OrderRecord,
  PackageTierId,
  RatingRecord,
  RsvpRecord,
  SiteContentConfig,
  TemplateCategory,
  TemplateConfig,
  UserProfile,
} from '../types/index.ts';
import { downloadCsvFile, formatINR, formatShortDate } from '../utils/format.ts';

const TEMPLATE_CATEGORIES: TemplateCategory[] = [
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

type AdminTab = 'overview' | 'enquiries' | 'ratings' | 'feedback' | 'templates' | 'customers' | 'orders' | 'invitations' | 'rsvps' | 'content';

export function AdminDashboardPage() {
  const { user, loading: authLoading, adminSetupRequired, claimAdmin } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [invitations, setInvitations] = useState<InvitationRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [enquiries, setEnquiries] = useState<CustomEnquiryRecord[]>([]);
  const [ratings, setRatings] = useState<RatingRecord[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRecord[]>([]);
  const [templates, setTemplates] = useState<TemplateConfig[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContentConfig | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderRecord['paymentStatus']>('all');
  const [templateFilter, setTemplateFilter] = useState<'all' | 'active' | 'hidden' | 'featured' | 'free'>('all');
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [editingTemplate, setEditingTemplate] = useState<TemplateConfig | null>(null);
  const [savingTemplate, setSavingTemplate] = useState(false);

  const loadAdmin = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAdminOverview();
      setStats(res.stats);
      setUsers(res.users);
      setInvitations(res.invitations);
      setOrders(res.orders);
      setRsvps(res.rsvps);
      setEnquiries(res.enquiries || []);
      setRatings(res.ratings || []);
      setFeedback(res.feedback || []);
      setTemplates(res.templates);
      setPriceDrafts({});
      setSiteContent(res.siteContent);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Administrator access denied.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth?next=/admin', { replace: true });
      return;
    }
    if (user?.role === 'admin') {
      void loadAdmin();
    } else {
      setLoading(false);
    }
  }, [authLoading, user, navigate]);

  const handleClaim = async () => {
    setError('');
    try {
      await claimAdmin();
      await loadAdmin();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to claim administrator access.');
    }
  };

  const runAdminAction = async (fn: () => Promise<void>, successMessage: string) => {
    setError('');
    setNotice('');
    try {
      await fn();
      setNotice(successMessage);
      await loadAdmin();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save change. Please try again.');
    }
  };

  const handleSaveHero = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteContent) return;
    setNotice('');
    try {
      const res = await api.saveAdminSiteContent({
        heroAnnouncement: siteContent.heroAnnouncement,
        heroTitle: siteContent.heroTitle,
        heroSubtitle: siteContent.heroSubtitle,
      });
      setSiteContent(res.siteContent);
      setNotice('Homepage content saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save content');
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F4EC]">
        <p className="font-editorial text-2xl">Loading...</p>
      </div>
    );
  }

  if (user && user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#F8F4EC] text-[#171717]">
        <Navbar />
        <main className="mx-auto max-w-lg px-6 py-24 text-center">
          <p className="text-xs tracking-[0.22em] uppercase text-[#702C38]">Studio Admin Access</p>
          {adminSetupRequired ? (
            <>
              <h1 className="font-editorial mt-3 text-4xl font-medium">
                Initial Administrator Setup
              </h1>
              <p className="mt-3 text-sm text-[#171717]/70">
                No administrator account has been assigned yet. Claim the studio admin role for{' '}
                <strong>{user.email}</strong> to lock setup and manage templates, customers, and orders.
              </p>
              {error && (
                <p className="mt-4 border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</p>
              )}
              <button
                type="button"
                onClick={handleClaim}
                className="mt-6 bg-[#702C38] px-7 py-3 text-xs font-semibold tracking-wider uppercase text-[#F8F4EC]"
              >
                Claim Studio Admin Access
              </button>
            </>
          ) : (
            <>
              <h1 className="font-editorial mt-3 text-4xl font-medium">Restricted Area</h1>
              <p className="mt-3 text-sm text-[#171717]/70">
                This portal is protected by server-side administrator verification.
              </p>
              <Link
                to="/dashboard"
                className="mt-6 inline-flex bg-[#171717] px-6 py-2.5 text-xs font-medium text-[#F8F4EC]"
              >
                Return to Customer Dashboard
              </Link>
            </>
          )}
        </main>
      </div>
    );
  }

  const q = searchQuery.trim().toLowerCase();

  return (
    <div className="min-h-screen bg-[#F8F4EC] text-[#171717]">
      <Navbar />

      <div className="mx-auto max-w-[1360px] px-6 py-10 lg:px-10">
        <div className="flex flex-col justify-between gap-4 border-b border-[#171717]/12 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
              Omtecho Studio · Operations
            </p>
            <h1 className="font-editorial mt-1 text-4xl font-medium">Admin Console</h1>
          </div>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by name, email, or slug..."
            className="w-full border border-[#171717]/15 bg-white px-4 py-2 text-xs sm:max-w-xs"
          />
        </div>

        <div className="mt-6 flex gap-1 overflow-x-auto border-b border-[#171717]/12 pb-px">
          {([
            'overview',
            'enquiries',
            'ratings',
            'feedback',
            'templates',
            'customers',
            'orders',
            'invitations',
            'rsvps',
            'content',
          ] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`whitespace-nowrap px-4 py-2.5 text-xs font-medium capitalize transition-colors ${
                tab === item
                  ? 'border-b-2 border-[#702C38] text-[#702C38]'
                  : 'text-[#171717]/60 hover:text-[#171717]'
              }`}
            >
              {item === 'enquiries'
                ? `Enquiries (${enquiries.length})`
                : item === 'ratings'
                ? `Ratings (${ratings.length})`
                : item === 'feedback'
                ? `Feedback (${feedback.length})`
                : item}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-5 border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">{error}</p>
        )}
        {notice && (
          <p className="mt-5 border border-[#D8B878] bg-white px-4 py-2.5 text-xs text-[#171717]">{notice}</p>
        )}

        {loading ? (
          <div className="mt-10 h-64 animate-pulse border border-[#171717]/10 bg-white" />
        ) : (
          <div className="mt-8">
            {tab === 'overview' && stats && (
              <div className="space-y-8">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="border border-[#171717]/10 bg-white p-5">
                    <p className="text-xs text-[#171717]/60">Total Users</p>
                    <p className="font-editorial tabular-nums mt-1 text-3xl font-semibold">{stats.totalUsers}</p>
                  </div>
                  <div className="border border-[#171717]/10 bg-white p-5">
                    <p className="text-xs text-[#171717]/60">Invitations (Published / Draft)</p>
                    <p className="font-editorial tabular-nums mt-1 text-3xl font-semibold">
                      {stats.publishedInvitations} / {stats.draftInvitations}
                    </p>
                  </div>
                  <div className="border border-[#171717]/10 bg-white p-5">
                    <p className="text-xs text-[#171717]/60">Confirmed Revenue</p>
                    <p className="font-editorial tabular-nums mt-1 text-3xl font-semibold">
                      {formatINR(stats.totalRevenue)}
                    </p>
                  </div>
                  <div className="border border-[#171717]/10 bg-white p-5">
                    <p className="text-xs text-[#171717]/60">Conversion · RSVPs</p>
                    <p className="font-editorial tabular-nums mt-1 text-3xl font-semibold">
                      {stats.conversionRate}% · {stats.totalRsvps}
                    </p>
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="border border-[#171717]/10 bg-white p-6">
                    <h2 className="font-editorial text-2xl font-medium">Template Popularity</h2>
                    <div className="mt-4 divide-y divide-[#171717]/10 text-sm">
                      {stats.templatePopularity.map((row) => (
                        <div key={row.slug} className="flex items-center justify-between py-2.5">
                          <span>{row.name}</span>
                          <span className="tabular-nums text-xs text-[#171717]/65">
                            {row.invitations} invites · {formatINR(row.revenue)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="border border-[#171717]/10 bg-white p-6">
                    <h2 className="font-editorial text-2xl font-medium">7-Day Studio Activity</h2>
                    <div className="mt-4 divide-y divide-[#171717]/10 text-xs">
                      {stats.dailyActivity.map((d) => (
                        <div key={d.date} className="grid grid-cols-4 py-2.5 tabular-nums">
                          <span className="text-[#171717]/65">{d.date}</span>
                          <span>{d.registrations} users</span>
                          <span>{d.invitations} invites</span>
                          <span>{d.orders} orders</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'templates' && (() => {
              const filteredTemplates = templates.filter((t) => {
                if (templateFilter === 'active' && !t.isActive) return false;
                if (templateFilter === 'hidden' && t.isActive) return false;
                if (templateFilter === 'featured' && !t.isFeatured) return false;
                if (templateFilter === 'free' && t.price > 0) return false;
                if (!q) return true;
                return (
                  t.name.toLowerCase().includes(q) ||
                  t.tamilName.toLowerCase().includes(q) ||
                  t.category.toLowerCase().includes(q) ||
                  t.number.includes(q) ||
                  t.slug.toLowerCase().includes(q)
                );
              });
              const activeCount = templates.filter((t) => t.isActive).length;
              const featuredCount = templates.filter((t) => t.isFeatured).length;
              const freeCount = templates.filter((t) => t.price <= 0).length;

              return (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border border-[#171717]/12 bg-white px-4 py-3 text-xs sm:px-5">
                    <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                      <span>Total: <strong>{templates.length}</strong></span>
                      <span className="text-[#2A5842]">Active: <strong>{activeCount}</strong></span>
                      <span className="text-[#8F6523]">Featured: <strong>{featuredCount}</strong></span>
                      <span className="text-[#702C38]">Free (₹0): <strong>{freeCount}</strong></span>
                    </div>
                    <select
                      aria-label="Filter templates"
                      value={templateFilter}
                      onChange={(e) =>
                        setTemplateFilter(
                          e.target.value as 'all' | 'active' | 'hidden' | 'featured' | 'free'
                        )
                      }
                      className="border border-[#171717]/20 px-2.5 py-1.5 text-xs"
                    >
                      <option value="all">All templates</option>
                      <option value="active">Active only</option>
                      <option value="hidden">Hidden only</option>
                      <option value="featured">Featured on home</option>
                      <option value="free">Free (₹0)</option>
                    </select>
                  </div>

                  <div className="overflow-x-auto border border-[#171717]/12 bg-white">
                    <table className="w-full min-w-[820px] text-left text-sm">
                      <thead className="border-b border-[#171717]/12 bg-[#F8F4EC]/70 text-xs text-[#171717]/70">
                        <tr>
                          <th className="px-4 py-3">Template</th>
                          <th className="px-4 py-3">Category / Tier</th>
                          <th className="px-4 py-3 text-right">Price (₹)</th>
                          <th className="px-4 py-3">Home Featured</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#171717]/10">
                        {filteredTemplates.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-4 py-8 text-center text-xs text-[#171717]/55">
                              No templates match this filter.
                            </td>
                          </tr>
                        ) : (
                          filteredTemplates.map((tpl) => {
                            const draftRaw = priceDrafts[tpl.id];
                            const draftValue = draftRaw !== undefined ? draftRaw : String(tpl.price);
                            const parsedPrice = Number(draftValue);
                            const isValidPrice =
                              draftValue.trim() !== '' &&
                              Number.isFinite(parsedPrice) &&
                              parsedPrice >= 0 &&
                              parsedPrice <= 500000;
                            const isDirty = isValidPrice && Math.round(parsedPrice) !== tpl.price;

                            return (
                              <tr key={tpl.id} className={!tpl.isActive ? 'bg-[#F8F4EC]/40 opacity-75' : ''}>
                                <td className="px-4 py-3">
                                  <p className="font-medium text-[#171717]">
                                    {tpl.number}. {tpl.name}
                                  </p>
                                  <p className="text-[11px] text-[#171717]/55">{tpl.tamilName}</p>
                                </td>
                                <td className="px-4 py-3 text-xs">
                                  <p className="text-[#171717]/80">{tpl.category}</p>
                                  <p className="text-[10px] uppercase tracking-[0.1em] text-[#702C38]">
                                    {tpl.tier}
                                  </p>
                                </td>
                                <td className="px-4 py-3 text-right tabular-nums text-xs">
                                  <div className="inline-flex items-center justify-end gap-1.5">
                                    <input
                                      type="number"
                                      min={0}
                                      max={500000}
                                      step={1}
                                      aria-label={`Price for ${tpl.name}`}
                                      value={draftValue}
                                      onChange={(e) =>
                                        setPriceDrafts((prev) => ({
                                          ...prev,
                                          [tpl.id]: e.target.value,
                                        }))
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' && isDirty) {
                                          e.preventDefault();
                                          const nextPrice = Math.round(parsedPrice);
                                          void runAdminAction(
                                            () =>
                                              api
                                                .saveAdminTemplate({ ...tpl, price: nextPrice })
                                                .then(() => undefined),
                                            `Price for ${tpl.name} updated to ${
                                              nextPrice === 0 ? 'Free (₹0)' : formatINR(nextPrice)
                                            }.`
                                          );
                                        }
                                      }}
                                      className="w-24 border border-[#171717]/20 bg-white px-2 py-1.5 text-right font-medium focus:border-[#702C38] focus:outline-none"
                                    />
                                    <button
                                      type="button"
                                      disabled={!isDirty}
                                      onClick={() => {
                                        const nextPrice = Math.round(parsedPrice);
                                        void runAdminAction(
                                          () =>
                                            api
                                              .saveAdminTemplate({ ...tpl, price: nextPrice })
                                              .then(() => undefined),
                                          `Price for ${tpl.name} updated to ${
                                            nextPrice === 0 ? 'Free (₹0)' : formatINR(nextPrice)
                                          }.`
                                        );
                                      }}
                                      className="bg-[#702C38] px-2.5 py-1.5 text-[11px] font-semibold text-[#F8F4EC] hover:bg-[#521E28] disabled:cursor-not-allowed disabled:bg-[#171717]/15 disabled:text-[#171717]/40"
                                    >
                                      Save
                                    </button>
                                  </div>
                                  {tpl.price === 0 && (
                                    <p className="mt-1 text-[10px] font-semibold text-[#702C38]">Free</p>
                                  )}
                                </td>
                                <td className="px-4 py-3 text-xs">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void runAdminAction(
                                        () =>
                                          api
                                            .saveAdminTemplate({ ...tpl, isFeatured: !tpl.isFeatured })
                                            .then(() => undefined),
                                        `${tpl.name} ${
                                          tpl.isFeatured ? 'removed from homepage featured' : 'featured on homepage'
                                        }.`
                                      )
                                    }
                                    className={`inline-flex items-center gap-1 border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                      tpl.isFeatured
                                        ? 'border-[#D8B878] bg-[#FFF8E6] text-[#8F6523]'
                                        : 'border-[#171717]/15 bg-white text-[#171717]/60 hover:border-[#171717]/40'
                                    }`}
                                  >
                                    <Star
                                      className={`h-3 w-3 ${tpl.isFeatured ? 'fill-[#D8B878] text-[#B88935]' : ''}`}
                                    />
                                    {tpl.isFeatured ? 'Featured' : 'Standard'}
                                  </button>
                                </td>
                                <td className="px-4 py-3 text-xs">
                                  <span
                                    className={`font-medium ${
                                      tpl.isActive ? 'text-[#2A5842]' : 'text-[#171717]/50'
                                    }`}
                                  >
                                    {tpl.isActive ? 'Active' : 'Hidden'}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setEditingTemplate({ ...tpl })}
                                      className="inline-flex items-center gap-1 border border-[#702C38]/40 bg-white px-2.5 py-1 text-xs font-medium text-[#702C38] hover:border-[#702C38] hover:bg-[#702C38]/5"
                                    >
                                      <Pencil className="h-3 w-3" />
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void runAdminAction(
                                          () =>
                                            api
                                              .saveAdminTemplate({ ...tpl, isActive: !tpl.isActive })
                                              .then(() => undefined),
                                          `${tpl.name} ${tpl.isActive ? 'hidden from customers' : 'activated'}.`
                                        )
                                      }
                                      className="border border-[#171717]/20 bg-white px-2.5 py-1 text-xs hover:border-[#171717]"
                                    >
                                      {tpl.isActive ? 'Hide' : 'Show'}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  <p className="text-[11px] text-[#171717]/60">
                    Price and template edits save immediately to your catalog and reflect across the Home page, Templates marketplace, and Preview checkout. Enter <strong>0</strong> to list a template as <strong>Free</strong>.
                  </p>
                </div>
              );
            })()}

            {tab === 'customers' && (
              <div className="overflow-x-auto border border-[#171717]/12 bg-white">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="border-b border-[#171717]/12 bg-[#F8F4EC]/70 text-xs text-[#171717]/70">
                    <tr>
                      <th className="px-5 py-3">Name</th>
                      <th className="px-5 py-3">Email</th>
                      <th className="px-5 py-3">Role</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Joined</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#171717]/10">
                    {users
                      .filter((u) => !q || u.email.toLowerCase().includes(q) || u.fullName.toLowerCase().includes(q))
                      .map((u) => (
                        <tr key={u.id}>
                          <td className="px-5 py-3 font-medium">{u.fullName}</td>
                          <td className="px-5 py-3 text-xs">{u.email}</td>
                          <td className="px-5 py-3 text-xs capitalize">{u.role}</td>
                          <td className="px-5 py-3 text-xs capitalize">{u.status}</td>
                          <td className="px-5 py-3 tabular-nums text-xs">{formatShortDate(u.createdAt)}</td>
                          <td className="px-5 py-3 text-right">
                            {u.id !== user?.id && (
                              <button
                                type="button"
                                onClick={() =>
                                  void runAdminAction(
                                    () =>
                                      api
                                        .updateAdminUser(
                                          u.id,
                                          u.status === 'active' ? 'suspended' : 'active'
                                        )
                                        .then(() => undefined),
                                    `${u.email || u.fullName} updated.`
                                  )
                                }
                                className="border border-[#171717]/20 px-3 py-1 text-xs"
                              >
                                {u.status === 'active' ? 'Suspend' : 'Restore'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'orders' && (() => {
              const paidCount = orders.filter((o) => o.paymentStatus === 'paid').length;
              const pendingCount = orders.filter((o) => o.paymentStatus === 'created').length;
              const failedCount = orders.filter((o) => o.paymentStatus === 'failed').length;
              const filteredOrders = orders.filter((o) => {
                if (orderStatusFilter !== 'all' && o.paymentStatus !== orderStatusFilter) return false;
                if (!q) return true;
                return (
                  o.userEmail.toLowerCase().includes(q) ||
                  (o.customerName || '').toLowerCase().includes(q) ||
                  (o.customerEmail || '').toLowerCase().includes(q) ||
                  (o.customerPhone || '').toLowerCase().includes(q) ||
                  (o.templateName || '').toLowerCase().includes(q) ||
                  o.templateSlug.toLowerCase().includes(q) ||
                  o.gatewayOrderId.toLowerCase().includes(q) ||
                  (o.gatewayPaymentId || '').toLowerCase().includes(q) ||
                  o.invitationSlug.toLowerCase().includes(q)
                );
              });

              return (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border border-[#171717]/12 bg-white px-5 py-3 text-xs">
                    <div className="flex flex-wrap items-center gap-4">
                      <span>Total: <strong>{orders.length}</strong></span>
                      <span className="text-[#2A5842]">Paid: <strong>{paidCount}</strong></span>
                      <span className="text-[#8F6523]">Pending: <strong>{pendingCount}</strong></span>
                      <span className="text-red-700">Failed: <strong>{failedCount}</strong></span>
                    </div>
                    <select
                      aria-label="Filter orders by payment status"
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value as 'all' | OrderRecord['paymentStatus'])}
                      className="border border-[#171717]/20 px-2.5 py-1.5 text-xs"
                    >
                      <option value="all">All statuses</option>
                      <option value="created">Pending (created)</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </div>

                  <div className="overflow-x-auto border border-[#171717]/12 bg-white">
                    <table className="w-full min-w-[960px] text-left text-sm">
                      <thead className="border-b border-[#171717]/12 bg-[#F8F4EC]/70 text-xs text-[#171717]/70">
                        <tr>
                          <th className="px-4 py-3">Customer</th>
                          <th className="px-4 py-3">Template / Tier</th>
                          <th className="px-4 py-3">Order ID</th>
                          <th className="px-4 py-3">Payment ID</th>
                          <th className="px-4 py-3">Mode / Method</th>
                          <th className="px-4 py-3 text-right">Amount</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#171717]/10">
                        {filteredOrders.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="px-4 py-8 text-center text-xs text-[#171717]/55">
                              No orders match this filter.
                            </td>
                          </tr>
                        ) : (
                          filteredOrders.map((o) => (
                            <tr key={o.id}>
                              <td className="px-4 py-3 text-xs">
                                <p className="font-medium text-[#171717]">
                                  {o.customerName || '—'}
                                </p>
                                <p className="text-[11px] text-[#171717]/65">
                                  {o.customerEmail || o.userEmail || '—'}
                                </p>
                                {o.customerPhone && (
                                  <p className="text-[11px] text-[#171717]/55">{o.customerPhone}</p>
                                )}
                              </td>
                              <td className="px-4 py-3 text-xs">
                                <p className="font-medium">{o.templateName || o.templateSlug}</p>
                                <p className="text-[11px] capitalize text-[#171717]/55">
                                  {o.packageTier} · /{o.invitationSlug}
                                </p>
                              </td>
                              <td className="px-4 py-3 font-mono text-[11px]">{o.gatewayOrderId}</td>
                              <td className="px-4 py-3 font-mono text-[11px] text-[#171717]/65">
                                <p>{o.gatewayPaymentId || '—'}</p>
                                {o.failureReason && (
                                  <p className="mt-0.5 max-w-[180px] font-sans text-[10px] text-red-700">
                                    {o.failureReason}
                                  </p>
                                )}
                              </td>
                              <td className="px-4 py-3 text-xs capitalize">
                                <p>
                                  {o.paymentMethod === 'upi' && o.paymentMode === 'test'
                                    ? 'UPI Direct'
                                    : o.paymentMode}
                                </p>
                                {o.paymentMethod && (
                                  <p className="text-[10px] uppercase text-[#171717]/55">
                                    {o.paymentMethod === 'upi' && o.paymentMode === 'test'
                                      ? 'Verify UTR'
                                      : o.paymentMethod}
                                  </p>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right tabular-nums text-xs font-medium">
                                {formatINR(o.amount)}
                              </td>
                              <td className="px-4 py-3 text-xs">
                                <select
                                  value={o.paymentStatus}
                                  onChange={(e) => {
                                    const nextStatus = e.target.value as OrderRecord['paymentStatus'];
                                    void runAdminAction(
                                      () =>
                                        api
                                          .updateAdminOrder(o.id, nextStatus)
                                          .then(() => undefined),
                                      `Order ${o.gatewayOrderId} marked as ${nextStatus}.`
                                    );
                                  }}
                                  className="border border-[#171717]/15 px-2 py-1 text-xs"
                                >
                                  <option value="created">created</option>
                                  <option value="paid">paid</option>
                                  <option value="failed">failed</option>
                                  <option value="refunded">refunded</option>
                                </select>
                              </td>
                              <td className="px-4 py-3 text-right text-xs">
                                {o.paymentStatus !== 'paid' ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void runAdminAction(
                                        () =>
                                          api.updateAdminOrder(o.id, 'paid').then(() => undefined),
                                        `Order ${o.gatewayOrderId} approved and unlocked.`
                                      )
                                    }
                                    className="bg-[#702C38] px-3 py-1.5 text-xs font-medium text-[#F8F4EC] hover:bg-[#521E28]"
                                  >
                                    Approve &amp; Unlock
                                  </button>
                                ) : (
                                  <span className="font-medium text-[#2A5842]">Unlocked</span>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}

            {tab === 'invitations' && (
              <div className="overflow-x-auto border border-[#171717]/12 bg-white">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="border-b border-[#171717]/12 bg-[#F8F4EC]/70 text-xs text-[#171717]/70">
                    <tr>
                      <th className="px-5 py-3">Couple</th>
                      <th className="px-5 py-3">Slug</th>
                      <th className="px-5 py-3">Template</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#171717]/10">
                    {invitations
                      .filter(
                        (i) =>
                          !q ||
                          i.slug.toLowerCase().includes(q) ||
                          i.content.groomName.toLowerCase().includes(q) ||
                          i.content.brideName.toLowerCase().includes(q)
                      )
                      .map((inv) => (
                        <tr key={inv.id}>
                          <td className="px-5 py-3 font-medium">
                            {inv.content.groomName} & {inv.content.brideName}
                          </td>
                          <td className="px-5 py-3 font-mono text-xs">/invite/{inv.slug}</td>
                          <td className="px-5 py-3 text-xs">{inv.templateSlug}</td>
                          <td className="px-5 py-3 text-xs capitalize">{inv.status}</td>
                          <td className="px-5 py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              {inv.status === 'published' && (
                                <a
                                  href={`/invite/${inv.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 border border-[#171717]/20 px-2.5 py-1 text-xs"
                                >
                                  Open <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  void runAdminAction(
                                    () =>
                                      api
                                        .publishInvitation(
                                          inv.id,
                                          inv.status === 'published' ? 'unpublish' : 'publish'
                                        )
                                        .then(() => undefined),
                                    `Invitation /invite/${inv.slug} ${
                                      inv.status === 'published' ? 'unpublished' : 'published'
                                    }.`
                                  )
                                }
                                className="border border-[#171717]/20 px-3 py-1 text-xs"
                              >
                                {inv.status === 'published' ? 'Unpublish' : 'Publish'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'rsvps' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsvFile(
                        'omtecho-all-rsvps.csv',
                        rsvps.map((r) => ({
                          InvitationSlug: r.invitationSlug,
                          Guest: r.guestName,
                          Status: r.attendanceStatus,
                          GuestCount: r.guestCount,
                          SubmittedAt: r.createdAt,
                        }))
                      )
                    }
                    className="inline-flex items-center gap-2 bg-[#171717] px-4 py-2 text-xs font-medium text-[#F8F4EC]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export All RSVPs
                  </button>
                </div>
                <div className="overflow-x-auto border border-[#171717]/12 bg-white">
                  <table className="w-full min-w-[680px] text-left text-sm">
                    <thead className="border-b border-[#171717]/12 bg-[#F8F4EC]/70 text-xs text-[#171717]/70">
                      <tr>
                        <th className="px-5 py-3">Invitation</th>
                        <th className="px-5 py-3">Guest</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Count</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#171717]/10">
                      {rsvps.map((r) => (
                        <tr key={r.id}>
                          <td className="px-5 py-3 font-mono text-xs">/invite/{r.invitationSlug}</td>
                          <td className="px-5 py-3 text-xs">{r.guestName}</td>
                          <td className="px-5 py-3 text-xs capitalize">{r.attendanceStatus}</td>
                          <td className="px-5 py-3 text-right tabular-nums text-xs">{r.guestCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'enquiries' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-editorial text-2xl font-medium">
                    Custom Card &amp; Website Enquiries ({enquiries.length})
                  </h2>
                </div>
                {enquiries.length === 0 ? (
                  <div className="border border-[#171717]/12 bg-white p-10 text-center text-sm text-[#171717]/60">
                    No custom enquiries submitted yet. Requests from the homepage commission form will appear here.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {enquiries
                      .filter((enq) => {
                        const q = searchQuery.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          enq.name.toLowerCase().includes(q) ||
                          (enq.email || '').toLowerCase().includes(q) ||
                          enq.phone.toLowerCase().includes(q) ||
                          enq.referenceCode.toLowerCase().includes(q)
                        );
                      })
                      .map((enq) => (
                        <div
                          key={enq.id}
                          className="border border-[#171717]/12 bg-white p-5 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[11px] font-semibold text-[#702C38]">
                                  {enq.referenceCode}
                                </span>
                                <span className="bg-[#F8F4EC] px-2 py-0.5 text-[11px] font-medium text-[#171717]">
                                  {enq.serviceType}
                                </span>
                                <span className="text-[11px] text-[#171717]/50">
                                  {formatShortDate(enq.createdAt)}
                                </span>
                              </div>
                              <h3 className="font-editorial mt-1 text-2xl font-medium text-[#171717]">
                                {enq.name}
                              </h3>
                              <p className="mt-0.5 text-xs text-[#171717]/70">
                                {enq.phone}
                                {enq.email ? ` · ${enq.email}` : ''}
                                {enq.weddingDate ? ` · Wedding: ${enq.weddingDate}` : ''}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <select
                                value={enq.status}
                                onChange={async (e) => {
                                  const nextStatus = e.target.value as CustomEnquiryStatus;
                                  try {
                                    const res = await api.updateAdminEnquiry(enq.id, nextStatus);
                                    setEnquiries((prev) =>
                                      prev.map((x) => (x.id === enq.id ? res.enquiry : x))
                                    );
                                    setNotice(`Updated ${enq.referenceCode} to ${nextStatus}.`);
                                  } catch (err) {
                                    setError(err instanceof Error ? err.message : 'Unable to update status');
                                  }
                                }}
                                aria-label={`Status for ${enq.referenceCode}`}
                                className="border border-[#171717]/20 bg-[#F8F4EC] px-2.5 py-1.5 text-xs font-medium capitalize"
                              >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="completed">Completed</option>
                              </select>
                              {enq.email && (
                                <a
                                  href={`mailto:${enq.email}?subject=${encodeURIComponent(
                                    `Re: Omtecho Custom Wedding Enquiry (${enq.referenceCode})`
                                  )}`}
                                  className="border border-[#171717]/20 px-3 py-1.5 text-xs font-medium hover:border-[#702C38] hover:text-[#702C38]"
                                >
                                  Reply
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await api.deleteAdminEnquiry(enq.id);
                                    setEnquiries((prev) => prev.filter((x) => x.id !== enq.id));
                                    setNotice(`Deleted ${enq.referenceCode}.`);
                                  } catch (err) {
                                    setError(err instanceof Error ? err.message : 'Unable to delete enquiry');
                                  }
                                }}
                                className="border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                              >
                                Remove
                              </button>
                            </div>
                          </div>

                          <p className="border-t border-[#171717]/10 pt-3 text-sm leading-relaxed text-[#171717]/80">
                            {enq.message}
                          </p>
                          <div className="flex flex-wrap gap-4 text-[11px] text-[#171717]/60">
                            <span>Language: {enq.language.toUpperCase()}</span>
                            {enq.preferredTheme && <span>Colour Theme: {enq.preferredTheme}</span>}
                            {enq.budgetRange && <span>Budget: {enq.budgetRange}</span>}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'ratings' && (
              <div className="space-y-4">
                <h2 className="font-editorial text-2xl font-medium">
                  Customer Ratings &amp; Reviews ({ratings.length})
                </h2>
                {ratings.length === 0 ? (
                  <div className="border border-[#171717]/12 bg-white p-10 text-center text-sm text-[#171717]/60">
                    No customer ratings submitted yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {ratings.map((rat) => (
                      <div
                        key={rat.id}
                        className="flex flex-wrap items-start justify-between gap-4 border border-[#171717]/12 bg-white p-5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-[#C89B43]">
                              {'★'.repeat(rat.rating)}{'☆'.repeat(Math.max(0, 5 - rat.rating))}
                            </span>
                            <span className="font-semibold text-[#171717]">{rat.name}</span>
                            {rat.city && <span className="text-[#171717]/60">· {rat.city}</span>}
                            {rat.eventType && <span className="text-[#171717]/60">· {rat.eventType}</span>}
                            <span className="text-[#171717]/45">· {formatShortDate(rat.createdAt)}</span>
                          </div>
                          <p className="mt-2 text-sm text-[#171717]/80">{rat.comment}</p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await api.deleteAdminRating(rat.id);
                              setRatings((prev) => prev.filter((x) => x.id !== rat.id));
                              setNotice('Rating removed.');
                            } catch (err) {
                              setError(err instanceof Error ? err.message : 'Unable to delete rating');
                            }
                          }}
                          className="border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'feedback' && (
              <div className="space-y-4">
                <h2 className="font-editorial text-2xl font-medium">
                  Customer Feedback ({feedback.length})
                </h2>
                {feedback.length === 0 ? (
                  <div className="border border-[#171717]/12 bg-white p-10 text-center text-sm text-[#171717]/60">
                    No feedback notes submitted yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {feedback.map((item) => (
                      <div
                        key={item.id}
                        className="border border-[#171717]/12 bg-white p-5 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-mono text-[11px] font-semibold text-[#702C38]">
                                {item.referenceCode}
                              </span>
                              <span className="bg-[#F8F4EC] px-2 py-0.5 text-[11px] font-medium text-[#171717]">
                                {item.category}
                              </span>
                              {item.pageOrTemplate && (
                                <span className="text-[#171717]/60">· {item.pageOrTemplate}</span>
                              )}
                              <span className="text-[#171717]/45">
                                · {formatShortDate(item.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#171717]/70">
                              {item.name || 'Anonymous'}
                              {item.email ? ` · ${item.email}` : ''}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={item.status}
                              onChange={async (e) => {
                                const nextStatus = e.target.value as FeedbackStatus;
                                try {
                                  const res = await api.updateAdminFeedback(item.id, nextStatus);
                                  setFeedback((prev) =>
                                    prev.map((x) => (x.id === item.id ? res.feedback : x))
                                  );
                                  setNotice(`Updated ${item.referenceCode} to ${nextStatus}.`);
                                } catch (err) {
                                  setError(err instanceof Error ? err.message : 'Unable to update feedback');
                                }
                              }}
                              aria-label={`Status for ${item.referenceCode}`}
                              className="border border-[#171717]/20 bg-[#F8F4EC] px-2.5 py-1.5 text-xs font-medium capitalize"
                            >
                              <option value="new">New</option>
                              <option value="reviewed">Reviewed</option>
                              <option value="resolved">Resolved</option>
                            </select>
                            {item.email && (
                              <a
                                href={`mailto:${item.email}?subject=${encodeURIComponent(
                                  `Re: Omtecho Feedback (${item.referenceCode})`
                                )}`}
                                className="border border-[#171717]/20 px-3 py-1.5 text-xs font-medium hover:border-[#702C38] hover:text-[#702C38]"
                              >
                                Reply
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await api.deleteAdminFeedback(item.id);
                                  setFeedback((prev) => prev.filter((x) => x.id !== item.id));
                                  setNotice(`Deleted ${item.referenceCode}.`);
                                } catch (err) {
                                  setError(err instanceof Error ? err.message : 'Unable to delete feedback');
                                }
                              }}
                              className="border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                            >
                              Remove
                            </button>
                          </div>
                        </div>

                        <p className="border-t border-[#171717]/10 pt-2.5 text-sm leading-relaxed text-[#171717]/80">
                          {item.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'content' && siteContent && (
              <form
                onSubmit={handleSaveHero}
                className="max-w-2xl space-y-4 border border-[#171717]/12 bg-white p-6"
              >
                <h2 className="font-editorial text-2xl font-medium">Homepage Hero Content</h2>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Announcement</label>
                  <input
                    value={siteContent.heroAnnouncement}
                    onChange={(e) =>
                      setSiteContent({ ...siteContent, heroAnnouncement: e.target.value })
                    }
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Hero Headline</label>
                  <input
                    value={siteContent.heroTitle}
                    onChange={(e) => setSiteContent({ ...siteContent, heroTitle: e.target.value })}
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Hero Subtitle</label>
                  <textarea
                    rows={3}
                    value={siteContent.heroSubtitle}
                    onChange={(e) =>
                      setSiteContent({ ...siteContent, heroSubtitle: e.target.value })
                    }
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#702C38] px-6 py-2.5 text-xs font-semibold text-[#F8F4EC]"
                >
                  Save Website Content
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Edit Template Modal */}
      {editingTemplate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-template-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSavingTemplate(true);
              setError('');
              setNotice('');
              try {
                const cleanPrice = Math.max(
                  0,
                  Math.min(500000, Math.round(Number(editingTemplate.price || 0)))
                );
                await api.saveAdminTemplate({
                  ...editingTemplate,
                  price: cleanPrice,
                });
                setNotice(
                  `Saved changes to ${editingTemplate.number}. ${editingTemplate.name} (${
                    cleanPrice === 0 ? 'Free' : formatINR(cleanPrice)
                  }).`
                );
                setEditingTemplate(null);
                await loadAdmin();
              } catch (err) {
                setError(
                  err instanceof Error ? err.message : 'Unable to save template changes.'
                );
              } finally {
                setSavingTemplate(false);
              }
            }}
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto omtecho-scroll border border-[#D8B878]/70 bg-[#F8F4EC] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#171717]/12 pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#702C38]">
                  Edit Template #{editingTemplate.number}
                </p>
                <h2 id="edit-template-title" className="font-editorial text-3xl font-medium">
                  {editingTemplate.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingTemplate(null)}
                aria-label="Close editor"
                className="inline-flex h-8 w-8 items-center justify-center border border-[#171717]/20 bg-white text-[#171717] hover:border-[#171717]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-[#171717]">
                    Template Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={editingTemplate.name}
                    onChange={(e) =>
                      setEditingTemplate({ ...editingTemplate, name: e.target.value })
                    }
                    className="w-full border border-[#171717]/20 bg-white px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#171717]">
                    Tamil Name
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={editingTemplate.tamilName}
                    onChange={(e) =>
                      setEditingTemplate({ ...editingTemplate, tamilName: e.target.value })
                    }
                    className="w-full border border-[#171717]/20 bg-white px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-semibold text-[#171717]">
                    Category
                  </label>
                  <select
                    value={editingTemplate.category}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        category: e.target.value as TemplateCategory,
                      })
                    }
                    className="w-full border border-[#171717]/20 bg-white px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                  >
                    {TEMPLATE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#171717]">
                    Tier
                  </label>
                  <select
                    value={editingTemplate.tier}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        tier: e.target.value as PackageTierId,
                      })
                    }
                    className="w-full border border-[#171717]/20 bg-white px-3 py-2 text-sm capitalize focus:border-[#702C38] focus:outline-none"
                  >
                    <option value="basic">Basic</option>
                    <option value="premium">Premium</option>
                    <option value="luxury">Luxury</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-[#171717]">
                  Price (INR ₹) — set 0 for Free
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={500000}
                  step={1}
                  value={editingTemplate.price}
                  onChange={(e) =>
                    setEditingTemplate({
                      ...editingTemplate,
                      price: e.target.value === '' ? 0 : Number(e.target.value),
                    })
                  }
                  className="w-full border border-[#171717]/20 bg-white px-3 py-2 text-sm tabular-nums focus:border-[#702C38] focus:outline-none"
                />
                {isFreeTemplateSlug(editingTemplate.slug) && editingTemplate.price > 0 && (
                  <p className="mt-1 text-[11px] text-[#8F6523]">
                    Note: Templates 01–05 are currently marked free-to-publish in Firestore security rules, so customers see {formatINR(editingTemplate.price)} but can still publish without payment until rules are updated.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block font-semibold text-[#171717]">
                  Description
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={editingTemplate.description}
                  onChange={(e) =>
                    setEditingTemplate({ ...editingTemplate, description: e.target.value })
                  }
                  className="w-full border border-[#171717]/20 bg-white px-3 py-2 text-sm focus:border-[#702C38] focus:outline-none"
                />
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center gap-2 border border-[#171717]/15 bg-white px-3 py-2.5">
                  <input
                    type="checkbox"
                    checked={editingTemplate.isActive}
                    onChange={(e) =>
                      setEditingTemplate({ ...editingTemplate, isActive: e.target.checked })
                    }
                    className="h-3.5 w-3.5 accent-[#702C38]"
                  />
                  <span className="font-medium">Active (visible to customers)</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 border border-[#171717]/15 bg-white px-3 py-2.5">
                  <input
                    type="checkbox"
                    checked={editingTemplate.isFeatured}
                    onChange={(e) =>
                      setEditingTemplate({ ...editingTemplate, isFeatured: e.target.checked })
                    }
                    className="h-3.5 w-3.5 accent-[#702C38]"
                  />
                  <span className="font-medium">Featured on Home page</span>
                </label>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#171717]/12 pt-4">
              <button
                type="button"
                disabled={savingTemplate}
                onClick={async () => {
                  setSavingTemplate(true);
                  setError('');
                  setNotice('');
                  try {
                    await api.deleteAdminTemplate(editingTemplate.id);
                    setNotice(`Reset ${editingTemplate.name} to default catalog values.`);
                    setEditingTemplate(null);
                    await loadAdmin();
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : 'Unable to reset template.'
                    );
                  } finally {
                    setSavingTemplate(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 border border-[#171717]/20 bg-white px-3 py-2 text-xs font-medium text-[#171717]/80 hover:border-[#702C38] hover:text-[#702C38] disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Default
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTemplate(null)}
                  className="border border-[#171717]/20 bg-white px-4 py-2 text-xs font-medium text-[#171717]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingTemplate}
                  className="bg-[#702C38] px-5 py-2 text-xs font-semibold text-[#F8F4EC] hover:bg-[#521E28] disabled:opacity-50"
                >
                  {savingTemplate ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
