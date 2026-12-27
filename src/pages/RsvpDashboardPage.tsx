import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Eye, EyeOff, Trash2 } from 'lucide-react';
import { Footer } from '../components/Footer.tsx';
import { Navbar } from '../components/Navbar.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../services/api.ts';
import type { InvitationRecord, RsvpRecord } from '../types/index.ts';
import { downloadCsvFile, formatShortDate } from '../utils/format.ts';

export function RsvpDashboardPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [invitation, setInvitation] = useState<InvitationRecord | null>(null);
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [summary, setSummary] = useState({
    totalResponses: 0,
    confirmedResponses: 0,
    confirmedGuests: 0,
    declinedResponses: 0,
    pendingResponses: 0,
    eventCounts: {} as Record<string, number>,
  });
  const [statusFilter, setStatusFilter] = useState<'all' | 'attending' | 'pending' | 'declined'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate(`/auth?next=${encodeURIComponent(`/rsvp/${id || ''}`)}`, { replace: true });
    }
  }, [authLoading, user, navigate, id]);

  useEffect(() => {
    if (!user || !id) return;
    setLoading(true);
    Promise.all([api.getInvitation(id), api.getInvitationRsvps(id)])
      .then(([invRes, rsvpRes]) => {
        setInvitation(invRes.invitation);
        setRsvps(rsvpRes.rsvps);
        setSummary(rsvpRes.summary);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load RSVPs'))
      .finally(() => setLoading(false));
  }, [user, id]);

  const filtered = useMemo(
    () => (statusFilter === 'all' ? rsvps : rsvps.filter((r) => r.attendanceStatus === statusFilter)),
    [rsvps, statusFilter]
  );

  const handleExportCsv = () => {
    if (!invitation) return;
    downloadCsvFile(
      `${invitation.slug}-rsvps.csv`,
      rsvps.map((r) => ({
        GuestName: r.guestName,
        Phone: r.phone || '',
        Status: r.attendanceStatus,
        GuestCount: r.guestCount,
        Dietary: r.dietaryPreferences || '',
        Message: r.message || '',
        SubmittedAt: r.createdAt,
      }))
    );
  };

  const handleToggleWish = async (r: RsvpRecord) => {
    const res = await api.moderateRsvpWish(r.id, !r.wishApproved, r.invitationId);
    setRsvps((prev) => prev.map((x) => (x.id === r.id ? res.rsvp : x)));
  };

  const handleDelete = async (r: RsvpRecord) => {
    await api.deleteRsvp(r.id, r.invitationId);
    setRsvps((prev) => prev.filter((x) => x.id !== r.id));
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F4EC]">
        <p className="font-editorial text-2xl">Loading guest responses...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F4EC] text-[#171717]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-6 py-12 lg:px-10">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717]/70 hover:text-[#171717]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>

        <div className="mt-4 flex flex-col items-start justify-between gap-4 border-b border-[#171717]/12 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
              RSVP & Guest Management
            </p>
            <h1 className="font-editorial mt-1 text-4xl font-medium">
              {invitation
                ? `${invitation.content.groomName} & ${invitation.content.brideName}`
                : 'Guest List'}
            </h1>
          </div>
          <button
            type="button"
            disabled={rsvps.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 bg-[#171717] px-5 py-2.5 text-xs font-medium text-[#F8F4EC] hover:bg-[#702C38] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>

        {error && (
          <p className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>
        )}

        {/* Metrics */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border border-[#171717]/10 bg-white p-5">
            <p className="text-xs text-[#171717]/60">Total Responses</p>
            <p className="font-editorial tabular-nums mt-1 text-3xl font-semibold">
              {summary.totalResponses}
            </p>
          </div>
          <div className="border border-[#171717]/10 bg-white p-5">
            <p className="text-xs text-[#171717]/60">Confirmed Headcount</p>
            <p className="font-editorial tabular-nums mt-1 text-3xl font-semibold text-emerald-800">
              {summary.confirmedGuests}
            </p>
          </div>
          <div className="border border-[#171717]/10 bg-white p-5">
            <p className="text-xs text-[#171717]/60">Confirming Soon</p>
            <p className="font-editorial tabular-nums mt-1 text-3xl font-semibold">
              {summary.pendingResponses}
            </p>
          </div>
          <div className="border border-[#171717]/10 bg-white p-5">
            <p className="text-xs text-[#171717]/60">Unable to Attend</p>
            <p className="font-editorial tabular-nums mt-1 text-3xl font-semibold">
              {summary.declinedResponses}
            </p>
          </div>
        </div>

        {/* Event-wise headcounts */}
        {invitation && invitation.content.events.length > 0 && (
          <div className="mt-6 border border-[#171717]/10 bg-white p-6">
            <p className="text-xs font-semibold text-[#171717]/70">Event-Wise Confirmed Guests</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {invitation.content.events.map((ev) => (
                <div key={ev.id} className="border-t border-[#D8B878] pt-3">
                  <p className="text-sm font-medium">{ev.title}</p>
                  <p className="tabular-nums mt-1 text-2xl font-editorial font-semibold">
                    {summary.eventCounts[ev.id] || 0} guests
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filter */}
        <div className="mt-8 flex flex-wrap gap-2">
          {(['all', 'attending', 'pending', 'declined'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`border px-4 py-1.5 text-xs font-medium capitalize ${
                statusFilter === st
                  ? 'border-[#171717] bg-[#171717] text-[#F8F4EC]'
                  : 'border-[#171717]/15 bg-white text-[#171717]/70'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="mt-4 overflow-x-auto border border-[#171717]/12 bg-white">
          {filtered.length === 0 ? (
            <p className="p-12 text-center text-sm text-[#171717]/60">
              No RSVP responses match this filter yet.
            </p>
          ) : (
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#171717]/12 bg-[#F8F4EC]/70 text-xs text-[#171717]/70">
                <tr>
                  <th className="px-5 py-3 font-medium">Guest</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Guests</th>
                  <th className="px-5 py-3 font-medium">Dietary</th>
                  <th className="px-5 py-3 font-medium">Wishes</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/10">
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td className="px-5 py-3">
                      <p className="text-sm font-medium">{r.guestName}</p>
                      {r.phone && <p className="text-xs text-[#171717]/55">{r.phone}</p>}
                    </td>
                    <td className="px-5 py-3 text-xs font-medium capitalize">{r.attendanceStatus}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-xs">{r.guestCount}</td>
                    <td className="px-5 py-3 text-xs text-[#171717]/70">{r.dietaryPreferences || '—'}</td>
                    <td className="max-w-xs px-5 py-3 text-xs italic text-[#171717]/80">
                      {r.message || '—'}
                    </td>
                    <td className="px-5 py-3 tabular-nums text-xs text-[#171717]/60">
                      {formatShortDate(r.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {r.message && (
                          <button
                            type="button"
                            onClick={() => void handleToggleWish(r)}
                            title={r.wishApproved ? 'Hide wish from public page' : 'Approve wish publicly'}
                            className="p-1.5 text-[#171717]/60 hover:text-[#702C38]"
                          >
                            {r.wishApproved ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDelete(r)}
                          title="Delete entry"
                          className="p-1.5 text-red-600 hover:opacity-75"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
