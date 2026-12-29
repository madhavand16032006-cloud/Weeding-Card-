import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ExternalLink, Lock, LogOut, Pencil, Plus, QrCode, Trash2, Users } from 'lucide-react';
import { Footer } from '../components/Footer.tsx';
import { Navbar } from '../components/Navbar.tsx';
import { isFreeTemplateSlug } from '../config/templates.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../services/api.ts';
import type { InvitationRecord, OrderRecord } from '../types/index.ts';
import { formatINR, formatShortDate } from '../utils/format.ts';

type InvWithSummary = InvitationRecord & {
  rsvpSummary: { totalResponses: number; confirmedGuests: number };
};

export function CustomerDashboardPage() {
  const { user, loading: authLoading, logout, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'invitations' | 'orders' | 'settings'>('invitations');
  const [invitations, setInvitations] = useState<InvWithSummary[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth?next=/dashboard', { replace: true });
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    setNameInput(user.fullName);
    setLoading(true);
    Promise.all([api.getMyInvitations(), api.getOrders()])
      .then(([invRes, ordRes]) => {
        setInvitations(invRes.invitations);
        setOrders(ordRes.orders);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load dashboard'))
      .finally(() => setLoading(false));
  }, [user]);

  const handleDelete = async (inv: InvWithSummary) => {
    if (deletingId === inv.id) return;
    setDeletingId(inv.id);
    setError('');
    try {
      await api.deleteInvitation(inv.id);
      setInvitations((prev) => prev.filter((x) => x.id !== inv.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete invitation');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice('');
    try {
      await updateProfile(nameInput);
      setSavedNotice('Account details updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile');
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F4EC]">
        <p className="font-editorial text-2xl">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F4EC] text-[#171717]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-6 py-12 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#171717]/12 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
              Customer Studio
            </p>
            <h1 className="font-editorial mt-1 text-4xl font-medium">
              Welcome, {user.fullName}
            </h1>
            <p className="mt-1 text-xs text-[#171717]/60">{user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/templates"
              className="inline-flex items-center gap-2 bg-[#702C38] px-5 py-2.5 text-xs font-semibold text-[#F8F4EC] hover:bg-[#521E28]"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Invitation
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-1.5 border border-[#171717]/20 bg-white px-4 py-2.5 text-xs font-medium text-[#171717] hover:border-[#171717]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Summary Metrics Strip */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="border border-[#171717]/10 bg-white p-5">
            <p className="text-xs text-[#171717]/60">My Invitations</p>
            <p className="font-editorial tabular-nums mt-1 text-3xl font-semibold">{invitations.length}</p>
          </div>
          <div className="border border-[#171717]/10 bg-white p-5">
            <p className="text-xs text-[#171717]/60">Published Live</p>
            <p className="font-editorial tabular-nums mt-1 text-3xl font-semibold">
              {invitations.filter((i) => i.status === 'published').length}
            </p>
          </div>
          <div className="border border-[#171717]/10 bg-white p-5">
            <p className="text-xs text-[#171717]/60">Confirmed Guests</p>
            <p className="font-editorial tabular-nums mt-1 text-3xl font-semibold">
              {invitations.reduce((s, i) => s + (i.rsvpSummary?.confirmedGuests || 0), 0)}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex gap-6 border-b border-[#171717]/12">
          {([
            { id: 'invitations', label: 'My Invitations' },
            { id: 'orders', label: 'Order History' },
            { id: 'settings', label: 'Account Settings' },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`pb-3 text-sm font-medium transition-colors ${
                tab === t.id
                  ? 'border-b-2 border-[#702C38] text-[#702C38]'
                  : 'text-[#171717]/60 hover:text-[#171717]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <div className="h-44 animate-pulse border border-[#171717]/10 bg-white" />
            <div className="h-44 animate-pulse border border-[#171717]/10 bg-white" />
          </div>
        ) : tab === 'invitations' ? (
          invitations.length === 0 ? (
            <div className="mt-10 border border-[#171717]/12 bg-white p-14 text-center">
              <h2 className="font-editorial text-3xl">No invitations yet</h2>
              <p className="mt-2 text-sm text-[#171717]/65">
                Choose one of our ten original wedding templates to start your draft.
              </p>
              <Link
                to="/templates"
                className="mt-6 inline-flex bg-[#702C38] px-6 py-3 text-xs font-semibold text-[#F8F4EC]"
              >
                Explore Templates
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {invitations.map((inv) => {
                const isUnlocked = isFreeTemplateSlug(inv.templateSlug) || inv.isPaid;
                const isLiveUnlocked = isUnlocked && inv.status === 'published';
                return (
                <article
                  key={inv.id}
                  className="flex flex-col justify-between border border-[#171717]/12 bg-white p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#171717]/55 capitalize">
                          {inv.status} · {inv.templateSlug.replaceAll('-', ' ')} · {inv.language.toUpperCase()}
                        </p>
                        <h2 className="font-editorial mt-1 text-3xl font-medium">
                          {inv.content.groomName} & {inv.content.brideName}
                        </h2>
                      </div>
                      <span className="tabular-nums text-xs text-[#171717]/60">
                        {formatShortDate(inv.content.weddingDate)}
                      </span>
                    </div>
                    {isLiveUnlocked ? (
                      <p className="mt-2 font-mono text-xs text-[#702C38]">/invite/{inv.slug}</p>
                    ) : !isUnlocked ? (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#702C38]">
                        <Lock className="h-3 w-3" />
                        Share link locked until payment
                      </p>
                    ) : (
                      <p className="mt-2 text-xs text-[#171717]/50">Draft — publish to get your live link</p>
                    )}
                    <p className="mt-3 text-xs text-[#171717]/65 tabular-nums">
                      {inv.views || 0} views · {inv.rsvpSummary.totalResponses} RSVP responses ·{' '}
                      {inv.rsvpSummary.confirmedGuests} confirmed guests
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#171717]/10 pt-4">
                    <Link
                      to={`/editor/${inv.id}`}
                      className="inline-flex items-center gap-1.5 bg-[#171717] px-4 py-2 text-xs font-medium text-[#F8F4EC] hover:bg-[#702C38]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    {!isUnlocked && (
                      <Link
                        to={`/checkout/${inv.id}`}
                        className="inline-flex items-center gap-1.5 bg-[#702C38] px-4 py-2 text-xs font-medium text-[#F8F4EC] hover:bg-[#521E28]"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        Preview &amp; Pay
                      </Link>
                    )}
                    <Link
                      to={`/rsvp/${inv.id}`}
                      className="inline-flex items-center gap-1.5 border border-[#171717]/20 px-4 py-2 text-xs font-medium text-[#171717] hover:border-[#171717]"
                    >
                      <Users className="h-3.5 w-3.5" />
                      RSVPs
                    </Link>
                    {isLiveUnlocked && (
                      <>
                        <Link
                          to={`/share/${inv.id}`}
                          className="inline-flex items-center gap-1.5 bg-[#702C38] px-4 py-2 text-xs font-medium text-[#F8F4EC] hover:bg-[#521E28]"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          Link &amp; QR
                        </Link>
                        <a
                          href={`/invite/${inv.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 border border-[#171717]/20 px-4 py-2 text-xs font-medium text-[#171717] hover:border-[#171717]"
                        >
                          Open
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </>
                    )}
                    <button
                      type="button"
                      disabled={deletingId === inv.id}
                      onClick={() => void handleDelete(inv)}
                      className="ml-auto inline-flex items-center gap-1 text-xs text-red-600 hover:underline disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {deletingId === inv.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </article>
                );
              })}
            </div>
          )
        ) : tab === 'orders' ? (
          <div className="mt-8 overflow-x-auto border border-[#171717]/12 bg-white">
            {orders.length === 0 ? (
              <p className="p-10 text-center text-sm text-[#171717]/60">No orders recorded yet.</p>
            ) : (
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-[#171717]/12 bg-[#F8F4EC]/70 text-xs text-[#171717]/70">
                  <tr>
                    <th className="px-5 py-3 font-medium">Order ID</th>
                    <th className="px-5 py-3 font-medium">Payment / UTR ID</th>
                    <th className="px-5 py-3 font-medium">Method</th>
                    <th className="px-5 py-3 font-medium">Invitation Slug</th>
                    <th className="px-5 py-3 font-medium">Package</th>
                    <th className="px-5 py-3 font-medium text-right">Amount</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#171717]/10">
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="px-5 py-3 font-mono text-xs">{ord.gatewayOrderId}</td>
                      <td className="px-5 py-3 font-mono text-xs text-[#171717]/70">
                        {ord.gatewayPaymentId || '—'}
                      </td>
                      <td className="px-5 py-3 text-xs capitalize text-[#171717]/70">
                        {ord.paymentMethod === 'upi' && ord.paymentMode === 'test'
                          ? 'UPI Direct'
                          : ord.paymentMethod || ord.paymentMode}
                      </td>
                      <td className="px-5 py-3 text-xs">
                        {ord.paymentStatus === 'paid' ? (
                          `/invite/${ord.invitationSlug}`
                        ) : (
                          <span className="text-[#171717]/45">Locked until paid</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-xs capitalize">{ord.packageTier}</td>
                      <td className="px-5 py-3 text-right tabular-nums text-xs font-medium">
                        {formatINR(ord.amount)}
                      </td>
                      <td className="px-5 py-3 text-xs font-medium capitalize">
                        {ord.paymentStatus === 'created' && ord.paymentMethod === 'upi' && ord.gatewayPaymentId
                          ? 'Pending verification'
                          : ord.paymentStatus}
                      </td>
                      <td className="px-5 py-3 tabular-nums text-xs text-[#171717]/60">
                        {formatShortDate(ord.createdAt)}
                      </td>
                      <td className="px-5 py-3 text-right text-xs">
                        {ord.paymentStatus === 'paid' ? (
                          <Link
                            to={`/share/${ord.invitationId}`}
                            className="font-medium text-[#2A5842] hover:underline"
                          >
                            Link &amp; QR
                          </Link>
                        ) : (
                          <Link
                            to={`/checkout/${ord.invitationId}`}
                            className="font-medium text-[#702C38] hover:underline"
                          >
                            {ord.paymentStatus === 'failed' ? 'Retry' : 'Pay / Check'}
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          <form
            onSubmit={handleSaveProfile}
            className="mt-8 max-w-md space-y-4 border border-[#171717]/12 bg-white p-6"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-[#171717]/70">Full Name</label>
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#171717]/70">Email</label>
              <input
                value={user.email}
                disabled
                className="w-full border border-[#171717]/10 bg-[#F8F4EC] px-3 py-2 text-sm text-[#171717]/60"
              />
            </div>
            {savedNotice && <p className="text-xs text-emerald-700">{savedNotice}</p>}
            <button
              type="submit"
              className="bg-[#171717] px-5 py-2.5 text-xs font-medium text-[#F8F4EC] hover:bg-[#702C38]"
            >
              Save Changes
            </button>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
