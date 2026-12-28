import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import { ColorThemePanel } from '../components/ColorThemePanel.tsx';
import { QrCodeCard } from '../components/QrCodeCard.tsx';
import { PACKAGE_PLANS, TEMPLATES_SEED, isFreeTemplateSlug } from '../config/templates.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { api, isFirebaseSessionActive } from '../services/api.ts';
import { TemplateRenderer } from '../templates/TemplateRenderer.tsx';
import { getPublicInvitationUrl } from '../utils/shareUrl.ts';
import type {
  InvitationEvent,
  InvitationLanguage,
  InvitationRecord,
  PackageTierId,
  TemplateConfig,
} from '../types/index.ts';
import { buildWhatsappShareUrl, formatINR, formatReadableDate } from '../utils/format.ts';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

type EditorTab = 'details' | 'events' | 'photos' | 'design' | 'sections';

export function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [templates, setTemplates] = useState<TemplateConfig[]>(TEMPLATES_SEED);
  const [invitation, setInvitation] = useState<InvitationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<EditorTab>('details');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('mobile');
  const [mobilePanel, setMobilePanel] = useState<'edit' | 'preview' | 'publish'>('edit');

  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'dirty' | 'error'>('saved');
  const [slugInput, setSlugInput] = useState('');
  const [slugStatus, setSlugStatus] = useState<{ checking: boolean; available: boolean; message: string }>({
    checking: false,
    available: true,
    message: '',
  });
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Payment gateway checkout state (templates 01-05 publish free; 06-50 show price & payment gateway)
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<PackageTierId>('premium');
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [paymentNotice, setPaymentNotice] = useState('');

  const saveTimerRef = useRef<number | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate(`/auth?next=${encodeURIComponent(`/editor/${id || ''}`)}`, { replace: true });
    }
  }, [authLoading, user, navigate, id]);

  useEffect(() => {
    api.getTemplates().then((r) => setTemplates(r.templates)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!id || !user) return;
    setLoading(true);
    api
      .getInvitation(id)
      .then((res) => {
        setInvitation(res.invitation);
        setSlugInput(res.invitation.slug);
        setSelectedTier(res.invitation.packageTier || 'premium');
        initializedRef.current = true;
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load invitation');
      })
      .finally(() => setLoading(false));
  }, [id, user]);

  const persistNow = useCallback(
    async (record: InvitationRecord) => {
      setSaveState('saving');
      try {
        const res = await api.updateInvitation(record.id, {
          language: record.language,
          templateSlug: record.templateSlug,
          content: record.content,
          theme: record.theme,
        });
        setInvitation((prev) =>
          prev
            ? {
                ...prev,
                updatedAt: res.invitation.updatedAt,
                status: res.invitation.status,
                isPaid: res.invitation.isPaid,
              }
            : res.invitation
        );
        setSaveState('saved');
      } catch {
        setSaveState('error');
      }
    },
    []
  );

  // Debounced autosave
  useEffect(() => {
    if (!invitation || !initializedRef.current || saveState !== 'dirty') return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      void persistNow(invitation);
    }, 850);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [invitation, saveState, persistNow]);

  const mutate = (updater: (prev: InvitationRecord) => InvitationRecord) => {
    setInvitation((prev) => (prev ? updater(prev) : prev));
    setSaveState('dirty');
  };

  const handleCheckSlug = async (val: string) => {
    const clean = val.toLowerCase().replace(/[^a-z0-9-]/g, '');
    setSlugInput(clean);
    if (!invitation || clean.length < 3) {
      setSlugStatus({ checking: false, available: false, message: 'Enter at least 3 characters' });
      return;
    }
    setSlugStatus({ checking: true, available: true, message: 'Checking...' });
    try {
      const res = await api.checkSlug(clean, invitation.id);
      setSlugStatus({
        checking: false,
        available: res.available,
        message: res.available ? 'Available' : res.reason,
      });
    } catch {
      setSlugStatus({ checking: false, available: false, message: 'Unable to check availability' });
    }
  };

  const handleSaveSlug = async () => {
    if (!invitation || !slugStatus.available) return;
    setSaveState('saving');
    try {
      const res = await api.updateInvitation(invitation.id, { slug: slugInput });
      setInvitation(res.invitation);
      setSlugStatus({ checking: false, available: true, message: 'URL updated' });
      setSaveState('saved');
    } catch (err) {
      setSlugStatus({
        checking: false,
        available: false,
        message: err instanceof Error ? err.message : 'Unable to save URL',
      });
      setSaveState('error');
    }
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'couple' | 'gallery'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError('Image must be smaller than 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await api.uploadImage(String(reader.result));
        if (target === 'couple') {
          mutate((prev) => ({
            ...prev,
            content: { ...prev.content, couplePhotoUrl: res.url },
          }));
        } else {
          mutate((prev) => ({
            ...prev,
            content: {
              ...prev.content,
              photos: [
                ...prev.content.photos,
                {
                  id: `ph-${Date.now()}`,
                  url: res.url,
                  altText: file.name.replace(/\.[^.]+$/, ''),
                  caption: '',
                  sortOrder: prev.content.photos.length,
                },
              ],
            },
          }));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Upload failed');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddEvent = () => {
    const newEv: InvitationEvent = {
      id: `ev-${Date.now()}`,
      title: 'Haldi Ceremony',
      date: invitation?.content.weddingDate || '2027-02-13',
      startTime: '10:00 AM',
      venue: invitation?.content.venueName || 'Family Residence',
      address: invitation?.content.venueAddress || '',
      description: 'Traditional turmeric blessing ceremony with family and friends.',
      sortOrder: invitation?.content.events.length || 0,
    };
    mutate((prev) => ({
      ...prev,
      content: { ...prev.content, events: [...prev.content.events, newEv] },
    }));
  };

  const handleMoveSection = (index: number, delta: -1 | 1) => {
    mutate((prev) => {
      const sorted = [...prev.content.sections].sort((a, b) => a.sortOrder - b.sortOrder);
      const targetIdx = index + delta;
      if (targetIdx < 0 || targetIdx >= sorted.length) return prev;
      const copy = [...sorted];
      const temp = copy[index];
      copy[index] = copy[targetIdx];
      copy[targetIdx] = temp;
      const reindexed = copy.map((s, idx) => ({ ...s, sortOrder: idx }));
      return { ...prev, content: { ...prev.content, sections: reindexed } };
    });
  };

  const handlePublishClick = async () => {
    if (!invitation) return;
    await persistNow(invitation);
    if (!invitation.isPaid && !isFreeTemplateSlug(invitation.templateSlug) && user?.role !== 'admin') {
      setCheckoutOpen(true);
      setPaymentError('');
      return;
    }
    try {
      const res = await api.publishInvitation(
        invitation.id,
        invitation.status === 'published' ? 'unpublish' : 'publish'
      );
      setInvitation(res.invitation);
      setPaymentNotice(
        res.invitation.status === 'published'
          ? 'Your invitation is now live!'
          : 'Invitation unpublished.'
      );
    } catch (err) {
      setPaymentNotice(err instanceof Error ? err.message : 'Unable to change status');
    }
  };

  const handleProceedToPay = async () => {
    if (!invitation) return;
    setPaying(true);
    setPaymentError('');
    try {
      const { order, razorpayKeyId } = await api.createOrder(invitation.id, selectedTier);

      // 1. Live Razorpay payment gateway when backend returns a Razorpay Key ID
      if (razorpayKeyId) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          setPaymentError('Unable to load Razorpay payment gateway. Please check your internet connection and try again.');
          return;
        }
        const plan = PACKAGE_PLANS.find((p) => p.id === selectedTier) || PACKAGE_PLANS[1];
        const rzp = new window.Razorpay({
          key: razorpayKeyId,
          amount: order.amount * 100,
          currency: order.currency || 'INR',
          name: 'Omtecho Wedding Cards',
          description: `${plan.name} Package — /invite/${invitation.slug}`,
          order_id: order.gatewayOrderId,
          prefill: {
            name: user?.fullName || '',
            email: user?.email || '',
          },
          theme: { color: '#702C38' },
          handler: async (response: {
            razorpay_payment_id?: string;
            razorpay_signature?: string;
          }) => {
            try {
              const verified = await api.verifyPayment({
                orderId: order.id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              setInvitation(verified.invitation);
              setCheckoutOpen(false);
              setPaymentNotice('Payment successful! Your invitation is now live.');
            } catch (err) {
              setPaymentError(err instanceof Error ? err.message : 'Payment verification failed.');
            }
          },
          modal: {
            ondismiss: () => setPaying(false),
          },
        });
        rzp.open();
        return;
      }

      // 2. Firebase Spark Plan order created without server-side payment verification endpoint
      if (isFirebaseSessionActive()) {
        setCheckoutOpen(false);
        setPaymentNotice(
          `Order ${order.id} (${formatINR(order.amount)}) created. Complete Razorpay setup or contact omtecho.tech@gmail.com to activate publishing.`
        );
        return;
      }

      // 3. Express server-side verification fallback (when RAZORPAY_KEY_* are unset)
      const verified = await api.verifyPayment({
        orderId: order.id,
        testOutcome: 'success',
      });
      setInvitation(verified.invitation);
      setCheckoutOpen(false);
      setPaymentNotice('Payment verified and invitation published!');
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Unable to start payment. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F4EC]">
        <p className="font-editorial text-3xl text-[#171717]">Loading Invitation Studio...</p>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F4EC] px-6 text-center">
        <h1 className="font-editorial text-3xl text-[#171717]">Unable to open editor</h1>
        <p className="mt-2 text-sm text-[#171717]/65">{error || 'Invitation not found.'}</p>
        <Link to="/dashboard" className="mt-6 bg-[#171717] px-6 py-2.5 text-xs font-medium text-[#F8F4EC]">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const activeTemplate =
    templates.find((t) => t.slug === invitation.templateSlug) || templates[0];
  const isFreeTemplate = isFreeTemplateSlug(invitation.templateSlug);
  const liveUrl = getPublicInvitationUrl(invitation.slug);
  const whatsappUrl = buildWhatsappShareUrl(
    liveUrl,
    invitation.content.brideName,
    invitation.content.groomName,
    invitation.content.weddingDate
  );

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#ECE7DD] text-[#171717]">
      {/* Editor Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[#171717]/12 bg-[#F8F4EC] px-4 lg:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-xs font-medium text-[#171717]/70 hover:text-[#171717]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
          <span className="text-[#171717]/20">|</span>
          <p className="font-editorial truncate text-xl font-medium">
            {invitation.content.groomName} & {invitation.content.brideName}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden text-xs text-[#171717]/60 sm:inline">
            {saveState === 'saving'
              ? 'Saving...'
              : saveState === 'dirty'
              ? 'Unsaved changes'
              : saveState === 'error'
              ? 'Save error'
              : 'All changes saved'}
          </span>

          <button
            type="button"
            onClick={() => void persistNow(invitation)}
            className="inline-flex items-center gap-1.5 border border-[#171717]/20 bg-white px-3 py-1.5 text-xs font-medium hover:border-[#171717]"
          >
            <Save className="h-3.5 w-3.5" />
            Save
          </button>

          <button
            type="button"
            onClick={handlePublishClick}
            className="whitespace-nowrap bg-[#702C38] px-4 py-1.5 text-xs font-semibold text-[#F8F4EC] hover:bg-[#521E28]"
          >
            {invitation.status === 'published'
              ? 'Published · Manage'
              : invitation.isPaid || user?.role === 'admin'
              ? 'Publish Live'
              : isFreeTemplate
              ? 'Publish Free'
              : 'Pay & Publish'}
          </button>
        </div>
      </header>

      {/* Mobile Panel Switcher */}
      <div className="flex border-b border-[#171717]/12 bg-white lg:hidden">
        {(['edit', 'preview', 'publish'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setMobilePanel(p)}
            className={`flex-1 py-2.5 text-xs font-medium capitalize ${
              mobilePanel === p ? 'border-b-2 border-[#702C38] text-[#702C38]' : 'text-[#171717]/60'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Three-Panel Desktop Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT PANEL: Controls */}
        <aside
          className={`w-full shrink-0 flex-col border-r border-[#171717]/12 bg-white lg:flex lg:w-[360px] ${
            mobilePanel === 'edit' ? 'flex' : 'hidden'
          }`}
        >
          <div className="flex border-b border-[#171717]/10 overflow-x-auto">
            {([
              { id: 'details', label: 'Details' },
              { id: 'events', label: 'Events' },
              { id: 'photos', label: 'Photos' },
              { id: 'design', label: 'Design' },
              { id: 'sections', label: 'Sections' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`whitespace-nowrap px-3.5 py-3 text-xs font-medium transition-colors ${
                  tab === item.id
                    ? 'border-b-2 border-[#702C38] text-[#702C38]'
                    : 'text-[#171717]/60 hover:text-[#171717]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto omtecho-scroll p-5 space-y-4">
            {error && (
              <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
            )}

            {tab === 'details' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Language</label>
                  <select
                    value={invitation.language}
                    onChange={(e) =>
                      mutate((prev) => ({ ...prev, language: e.target.value as InvitationLanguage }))
                    }
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  >
                    <option value="en">English</option>
                    <option value="ta">தமிழ் (Tamil)</option>
                    <option value="hi">हिन्दी (Hindi)</option>
                    <option value="te">తెలుగు (Telugu)</option>
                    <option value="kn">ಕನ್ನಡ (Kannada)</option>
                    <option value="ml">മലയാളം (Malayalam)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#171717]/70">Groom Name</label>
                    <input
                      value={invitation.content.groomName}
                      onChange={(e) =>
                        mutate((p) => ({ ...p, content: { ...p.content, groomName: e.target.value } }))
                      }
                      className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#171717]/70">Bride Name</label>
                    <input
                      value={invitation.content.brideName}
                      onChange={(e) =>
                        mutate((p) => ({ ...p, content: { ...p.content, brideName: e.target.value } }))
                      }
                      className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Groom Parents</label>
                  <input
                    value={invitation.content.groomParents}
                    onChange={(e) =>
                      mutate((p) => ({ ...p, content: { ...p.content, groomParents: e.target.value } }))
                    }
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Bride Parents</label>
                  <input
                    value={invitation.content.brideParents}
                    onChange={(e) =>
                      mutate((p) => ({ ...p, content: { ...p.content, brideParents: e.target.value } }))
                    }
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#171717]/70">Wedding Date</label>
                    <input
                      type="date"
                      value={invitation.content.weddingDate}
                      onChange={(e) =>
                        mutate((p) => ({ ...p, content: { ...p.content, weddingDate: e.target.value } }))
                      }
                      className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#171717]/70">Time</label>
                    <input
                      value={invitation.content.weddingTime}
                      onChange={(e) =>
                        mutate((p) => ({ ...p, content: { ...p.content, weddingTime: e.target.value } }))
                      }
                      className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Venue Name</label>
                  <input
                    value={invitation.content.venueName}
                    onChange={(e) =>
                      mutate((p) => ({ ...p, content: { ...p.content, venueName: e.target.value } }))
                    }
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Venue Address</label>
                  <textarea
                    rows={2}
                    value={invitation.content.venueAddress}
                    onChange={(e) =>
                      mutate((p) => ({ ...p, content: { ...p.content, venueAddress: e.target.value } }))
                    }
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Google Maps URL</label>
                  <input
                    value={invitation.content.venueMapsUrl}
                    onChange={(e) =>
                      mutate((p) => ({ ...p, content: { ...p.content, venueMapsUrl: e.target.value } }))
                    }
                    placeholder="https://maps.google.com/?q=..."
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Blessing Line</label>
                  <input
                    value={invitation.content.blessingLine}
                    onChange={(e) =>
                      mutate((p) => ({ ...p, content: { ...p.content, blessingLine: e.target.value } }))
                    }
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Invitation Message</label>
                  <textarea
                    rows={4}
                    value={invitation.content.invitationMessage}
                    onChange={(e) =>
                      mutate((p) => ({ ...p, content: { ...p.content, invitationMessage: e.target.value } }))
                    }
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Background Audio URL (optional)</label>
                  <input
                    value={invitation.content.musicUrl || ''}
                    onChange={(e) =>
                      mutate((p) => ({ ...p, content: { ...p.content, musicUrl: e.target.value } }))
                    }
                    placeholder="https://.../track.mp3"
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            {tab === 'events' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#171717]/70">
                    Wedding Schedule ({invitation.content.events.length})
                  </p>
                  <button
                    type="button"
                    onClick={handleAddEvent}
                    className="inline-flex items-center gap-1 bg-[#171717] px-3 py-1.5 text-xs font-medium text-[#F8F4EC]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Event
                  </button>
                </div>

                {invitation.content.events.map((ev, idx) => (
                  <div key={ev.id} className="space-y-2.5 border border-[#171717]/15 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#702C38]">Event {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          mutate((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              events: p.content.events.filter((x) => x.id !== ev.id),
                            },
                          }))
                        }
                        className="text-xs text-red-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      value={ev.title}
                      onChange={(e) =>
                        mutate((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            events: p.content.events.map((x) =>
                              x.id === ev.id ? { ...x, title: e.target.value } : x
                            ),
                          },
                        }))
                      }
                      placeholder="Event Title"
                      className="w-full border border-[#171717]/20 px-2.5 py-1.5 text-xs"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={ev.date}
                        onChange={(e) =>
                          mutate((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              events: p.content.events.map((x) =>
                                x.id === ev.id ? { ...x, date: e.target.value } : x
                              ),
                            },
                          }))
                        }
                        className="w-full border border-[#171717]/20 px-2 py-1.5 text-xs"
                      />
                      <input
                        value={ev.startTime}
                        onChange={(e) =>
                          mutate((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              events: p.content.events.map((x) =>
                                x.id === ev.id ? { ...x, startTime: e.target.value } : x
                              ),
                            },
                          }))
                        }
                        placeholder="07:30 AM"
                        className="w-full border border-[#171717]/20 px-2 py-1.5 text-xs"
                      />
                    </div>
                    <input
                      value={ev.venue}
                      onChange={(e) =>
                        mutate((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            events: p.content.events.map((x) =>
                              x.id === ev.id ? { ...x, venue: e.target.value } : x
                            ),
                          },
                        }))
                      }
                      placeholder="Venue"
                      className="w-full border border-[#171717]/20 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      value={ev.dressCode || ''}
                      onChange={(e) =>
                        mutate((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            events: p.content.events.map((x) =>
                              x.id === ev.id ? { ...x, dressCode: e.target.value } : x
                            ),
                          },
                        }))
                      }
                      placeholder="Dress Code (optional)"
                      className="w-full border border-[#171717]/20 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            )}

            {tab === 'photos' && (
              <div className="space-y-5">
                <div className="border border-[#171717]/15 p-4">
                  <p className="text-xs font-semibold text-[#171717]/75">Main Couple Portrait</p>
                  <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 border border-dashed border-[#171717]/30 py-3 text-xs font-medium hover:border-[#702C38]">
                    <Upload className="h-3.5 w-3.5" />
                    Upload Photo (JPEG / PNG / WebP)
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => void handleImageUpload(e, 'couple')}
                    />
                  </label>
                </div>

                <div className="border border-[#171717]/15 p-4">
                  <p className="text-xs font-semibold text-[#171717]/75">
                    Gallery Photos ({invitation.content.photos.length})
                  </p>
                  <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 border border-dashed border-[#171717]/30 py-3 text-xs font-medium hover:border-[#702C38]">
                    <Plus className="h-3.5 w-3.5" />
                    Add Gallery Image
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => void handleImageUpload(e, 'gallery')}
                    />
                  </label>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {invitation.content.photos.map((ph) => (
                      <div key={ph.id} className="relative border border-[#171717]/12">
                        <img
                          src={ph.url}
                          alt={ph.altText}
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            mutate((p) => ({
                              ...p,
                              content: {
                                ...p.content,
                                photos: p.content.photos.filter((x) => x.id !== ph.id),
                              },
                            }))
                          }
                          aria-label="Remove photo"
                          className="absolute right-1 top-1 bg-[#171717]/80 p-1 text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'design' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Template Suite</label>
                  <select
                    value={invitation.templateSlug}
                    onChange={(e) => {
                      const next = templates.find((t) => t.slug === e.target.value);
                      if (!next) return;
                      mutate((p) => ({
                        ...p,
                        templateSlug: next.slug,
                        templateId: next.id,
                        theme: {
                          backgroundColor: next.palette.background,
                          textColor: next.palette.text,
                          accentColor: next.palette.accent,
                          headingFont: next.headingFont,
                          bodyFont: next.bodyFont,
                        },
                      }));
                    }}
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  >
                    {templates.map((t) => (
                      <option key={t.id} value={t.slug}>
                        {t.number}. {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="border border-[#171717]/12 bg-[#FCFAF6] p-3.5">
                  <ColorThemePanel
                    templatePalette={activeTemplate.palette}
                    value={{
                      backgroundColor: invitation.theme.backgroundColor,
                      textColor: invitation.theme.textColor,
                      accentColor: invitation.theme.accentColor,
                    }}
                    onChange={(next) =>
                      mutate((p) => ({
                        ...p,
                        theme: {
                          ...p.theme,
                          backgroundColor: next.backgroundColor,
                          textColor: next.textColor,
                          accentColor: next.accentColor,
                        },
                      }))
                    }
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]/70">Heading Font</label>
                  <select
                    value={invitation.theme.headingFont}
                    onChange={(e) =>
                      mutate((p) => ({
                        ...p,
                        theme: {
                          ...p.theme,
                          headingFont: e.target.value as InvitationRecord['theme']['headingFont'],
                        },
                      }))
                    }
                    className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
                  >
                    <option value="cormorant">Cormorant Garamond</option>
                    <option value="cinzel">Cinzel Royal</option>
                    <option value="playfair">Playfair Display</option>
                    <option value="lora">Lora Classic</option>
                    <option value="tamil">Noto Serif Tamil</option>
                  </select>
                </div>

                <label className="flex items-center justify-between border border-[#171717]/15 px-3 py-2.5 text-xs">
                  <span>Show Countdown Timer</span>
                  <input
                    type="checkbox"
                    checked={invitation.content.showCountdown}
                    onChange={(e) =>
                      mutate((p) => ({
                        ...p,
                        content: { ...p.content, showCountdown: e.target.checked },
                      }))
                    }
                  />
                </label>
                <label className="flex items-center justify-between border border-[#171717]/15 px-3 py-2.5 text-xs">
                  <span>Accept Guest RSVPs</span>
                  <input
                    type="checkbox"
                    checked={invitation.content.allowRsvp}
                    onChange={(e) =>
                      mutate((p) => ({
                        ...p,
                        content: { ...p.content, allowRsvp: e.target.checked },
                      }))
                    }
                  />
                </label>
              </div>
            )}

            {tab === 'sections' && (
              <div className="space-y-2">
                <p className="mb-3 text-xs text-[#171717]/60">
                  Toggle visibility or reorder sections on your invitation website.
                </p>
                {[...invitation.content.sections]
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((sec, idx, arr) => (
                    <div
                      key={sec.type}
                      className="flex items-center justify-between border border-[#171717]/12 px-3 py-2.5"
                    >
                      <label className="flex items-center gap-2.5 text-xs font-medium">
                        <input
                          type="checkbox"
                          checked={sec.enabled}
                          onChange={(e) =>
                            mutate((p) => ({
                              ...p,
                              content: {
                                ...p.content,
                                sections: p.content.sections.map((s) =>
                                  s.type === sec.type ? { ...s, enabled: e.target.checked } : s
                                ),
                              },
                            }))
                          }
                        />
                        {sec.label}
                      </label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveSection(idx, -1)}
                          className="p-1 text-[#171717]/60 hover:text-[#171717] disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === arr.length - 1}
                          onClick={() => handleMoveSection(idx, 1)}
                          className="p-1 text-[#171717]/60 hover:text-[#171717] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </aside>

        {/* CENTRE PANEL: Live Interactive Preview */}
        <section
          className={`flex-1 flex-col items-center overflow-y-auto omtecho-scroll p-4 sm:p-6 lg:flex ${
            mobilePanel === 'preview' ? 'flex' : 'hidden'
          }`}
        >
          <div
            className={`w-full overflow-hidden bg-white shadow-xl transition-all duration-300 ${
              viewport === 'mobile'
                ? 'max-w-[390px] rounded-[28px] border-[8px] border-[#171717]'
                : 'max-w-[960px] border border-[#171717]/15'
            }`}
          >
            <TemplateRenderer
              template={activeTemplate}
              content={invitation.content}
              theme={invitation.theme}
              language={invitation.language}
              mode="editor"
              skipOpening
            />
          </div>
        </section>

        {/* RIGHT PANEL: Settings, Slug, Publish & QR */}
        <aside
          className={`w-full shrink-0 flex-col border-l border-[#171717]/12 bg-[#F8F4EC] p-5 overflow-y-auto omtecho-scroll space-y-6 lg:flex lg:w-[310px] ${
            mobilePanel === 'publish' ? 'flex' : 'hidden'
          }`}
        >
          <div>
            <p className="text-xs font-semibold text-[#171717]/70">Preview Viewport</p>
            <div className="mt-2 grid grid-cols-2 border border-[#171717]/15 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium ${
                  viewport === 'mobile' ? 'bg-[#171717] text-[#F8F4EC]' : 'text-[#171717]/65'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobile
              </button>
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium ${
                  viewport === 'desktop' ? 'bg-[#171717] text-[#F8F4EC]' : 'text-[#171717]/65'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                Desktop
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#171717]/70">Unique Invitation URL</p>
            <div className="mt-2 flex items-center border border-[#171717]/20 bg-white">
              <span className="pl-2.5 text-[11px] text-[#171717]/50">/invite/</span>
              <input
                value={slugInput}
                onChange={(e) => void handleCheckSlug(e.target.value)}
                className="w-full py-2 pr-2 text-xs font-mono focus:outline-none"
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px]">
              <span className={slugStatus.available ? 'text-emerald-700' : 'text-red-600'}>
                {slugStatus.message}
              </span>
              {slugInput !== invitation.slug && slugStatus.available && (
                <button
                  type="button"
                  onClick={() => void handleSaveSlug()}
                  className="font-semibold text-[#702C38] underline"
                >
                  Apply URL
                </button>
              )}
            </div>
          </div>

          {paymentNotice && (
            <div className="border border-[#D8B878] bg-white p-3 text-xs text-[#171717]">
              {paymentNotice}
            </div>
          )}

          <div className="border border-[#171717]/12 bg-white p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#171717]/60">Publication Status</span>
              <span className="font-semibold capitalize text-[#702C38]">{invitation.status}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#171717]/60">Plan Entitlement</span>
              <span className="font-medium capitalize">
                {invitation.isPaid
                  ? `${invitation.packageTier} (Paid)`
                  : isFreeTemplate
                  ? 'Free (No Payment Required)'
                  : `Paid Template (${formatINR(activeTemplate?.price || 499)})`}
              </span>
            </div>

            {invitation.status === 'published' && (
              <>
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex w-full items-center justify-center gap-1.5 bg-[#171717] py-2.5 text-xs font-medium text-[#F8F4EC]"
                >
                  Open Live Website
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 border border-[#171717]/20 py-2 text-xs font-medium text-[#171717]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#702C38]" />
                  Share on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(liveUrl);
                    setCopiedUrl(true);
                    setTimeout(() => setCopiedUrl(false), 1800);
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 border border-[#171717]/20 py-2 text-xs font-medium text-[#171717]"
                >
                  {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedUrl ? 'Copied' : 'Copy Link'}
                </button>
              </>
            )}

            <Link
              to={`/rsvp/${invitation.id}`}
              className="block pt-2 text-center text-xs font-medium text-[#702C38] underline underline-offset-4"
            >
              Manage Guest RSVPs
            </Link>
          </div>

          <QrCodeCard
            url={liveUrl}
            coupleLabel={`${invitation.content.groomName.split(' ')[0]} & ${invitation.content.brideName.split(' ')[0]}`}
            dateLabel={formatReadableDate(invitation.content.weddingDate)}
          />
        </aside>
      </div>

      {/* Payment Gateway Checkout Modal (for Templates 06-50) */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg border border-[#D8B878]/50 bg-[#F8F4EC] p-7 text-[#171717]">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
              Razorpay Payment Gateway
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-medium">
              Publish /invite/{invitation.slug}
            </h2>
            <p className="mt-2 text-xs text-[#171717]/72">
              {activeTemplate?.name || invitation.templateSlug} ({formatINR(activeTemplate?.price || 499)}) — select a package below to complete payment and publish your wedding invitation.
            </p>

            <div className="mt-5 grid gap-2.5">
              {PACKAGE_PLANS.slice(0, 3).map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedTier(plan.id)}
                  className={`flex items-center justify-between border px-4 py-3 text-left transition-colors ${
                    selectedTier === plan.id
                      ? 'border-[#702C38] bg-white'
                      : 'border-[#171717]/15 bg-white/60 hover:border-[#702C38]/50'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold">{plan.name}</p>
                    <p className="text-xs text-[#171717]/60">{plan.audience}</p>
                  </div>
                  <span className="tabular-nums text-base font-semibold">{formatINR(plan.price)}</span>
                </button>
              ))}
            </div>

            {paymentError && (
              <p className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
                {paymentError}
              </p>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="border border-[#171717]/20 bg-white px-4 py-2.5 text-xs font-medium hover:border-[#171717]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={paying}
                onClick={() => void handleProceedToPay()}
                className="bg-[#702C38] px-6 py-2.5 text-xs font-semibold text-[#F8F4EC] hover:bg-[#521E28] disabled:opacity-50"
              >
                {paying
                  ? 'Opening Payment...'
                  : `Pay ${formatINR(
                      (PACKAGE_PLANS.find((p) => p.id === selectedTier) || PACKAGE_PLANS[1]).price
                    )} & Publish`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
