import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  Mail,
  Monitor,
  Printer,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { PACKAGE_PLANS, TEMPLATES_SEED, isFreeTemplateSlug } from '../config/templates.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { api, isFirebaseSessionActive } from '../services/api.ts';
import { TemplateRenderer } from '../templates/TemplateRenderer.tsx';
import type { InvitationRecord, PackageTierId, TemplateConfig } from '../types/index.ts';
import { formatINR } from '../utils/format.ts';

type PaymentFlowStatus = 'idle' | 'processing' | 'success' | 'failed' | 'cancelled' | 'pending';

interface RazorpayFailureResponse {
  error?: {
    code?: string;
    description?: string;
    reason?: string;
    metadata?: {
      order_id?: string;
      payment_id?: string;
    };
  };
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on?: (event: string, callback: (response: RazorpayFailureResponse) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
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

interface CheckoutOption {
  id: PackageTierId;
  title: string;
  subtitle: string;
  amount: number;
}

export function CheckoutPreviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [templates, setTemplates] = useState<TemplateConfig[]>(TEMPLATES_SEED);
  const [invitation, setInvitation] = useState<InvitationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewport, setViewport] = useState<'mobile' | 'desktop'>('mobile');
  const [previewKey, setPreviewKey] = useState(0);

  const [gatewayMode, setGatewayMode] = useState<'loading' | 'razorpay' | 'setup_required'>('loading');
  const [gatewayNotice, setGatewayNotice] = useState('');
  const [selectedTier, setSelectedTier] = useState<PackageTierId>('basic');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentFlowStatus>('idle');
  const [payError, setPayError] = useState('');
  const [receipt, setReceipt] = useState<{
    orderId: string;
    paymentId?: string;
    amount: number;
    verified: boolean;
    paymentMethod?: string;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
  } | null>(null);

  const paying = paymentStatus === 'processing';

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.fullName || '');
      setCustomerEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate(`/auth?next=${encodeURIComponent(`/checkout/${id || ''}`)}`, { replace: true });
    }
  }, [authLoading, user, navigate, id]);

  useEffect(() => {
    api.getTemplates().then((r) => setTemplates(r.templates)).catch(() => {});
    api
      .getPaymentConfig()
      .then((cfg) => {
        setGatewayMode(cfg.enabled ? 'razorpay' : 'setup_required');
        setGatewayNotice('');
      })
      .catch((err) => {
        setGatewayMode('setup_required');
        setGatewayNotice(
          err instanceof Error
            ? err.message
            : 'Unable to reach the payment configuration API.'
        );
      });
  }, []);

  useEffect(() => {
    if (!id || !user) return;
    setLoading(true);
    setError('');
    api
      .getInvitation(id)
      .then((res) => {
        setInvitation(res.invitation);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load invitation.');
      })
      .finally(() => setLoading(false));
  }, [id, user]);

  const activeTemplate = useMemo(() => {
    if (!invitation) return templates[0];
    return templates.find((t) => t.slug === invitation.templateSlug) || templates[0];
  }, [invitation, templates]);

  const options = useMemo<CheckoutOption[]>(() => {
    const templatePrice = Math.max(0, Math.round(activeTemplate?.price || 499));
    const list: CheckoutOption[] = [
      {
        id: activeTemplate?.tier || 'basic',
        title: `${activeTemplate?.name || 'Invitation'} (Standard)`,
        subtitle: `Suite #${activeTemplate?.number || ''} · Full customized website, RSVPs & printable QR card`,
        amount: templatePrice,
      },
    ];
    for (const plan of PACKAGE_PLANS.slice(0, 3)) {
      if (plan.price > templatePrice) {
        list.push({
          id: plan.id,
          title: `${plan.name} Upgrade`,
          subtitle: plan.audience,
          amount: Math.round(plan.price),
        });
      }
    }
    return list;
  }, [activeTemplate]);

  useEffect(() => {
    if (options[0]?.id) {
      setSelectedTier(options[0].id);
    }
  }, [options]);

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F4EC]">
        <p className="font-editorial text-3xl text-[#171717]">Loading preview &amp; checkout...</p>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F4EC] px-6 text-center">
        <h1 className="font-editorial text-3xl text-[#171717]">Invitation unavailable</h1>
        <p className="mt-2 text-sm text-[#171717]/65">{error || 'Invitation not found.'}</p>
        <Link to="/dashboard" className="mt-6 bg-[#171717] px-6 py-2.5 text-xs font-medium text-[#F8F4EC]">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const isFree = isFreeTemplateSlug(invitation.templateSlug);
  const isUnlocked = isFree || invitation.isPaid;
  const selectedOption = options.find((o) => o.id === selectedTier) || options[0];

  const handlePublishUnlocked = async () => {
    setPaymentStatus('processing');
    setPayError('');
    try {
      if (invitation.status !== 'published') {
        await api.publishInvitation(invitation.id, 'publish');
      }
      navigate(`/share/${invitation.id}`);
    } catch (err) {
      setPayError(err instanceof Error ? err.message : 'Unable to publish invitation.');
      setPaymentStatus('failed');
    }
  };

  const handlePayNow = async () => {
    const cleanName = customerName.trim() || user?.fullName || '';
    const cleanEmail = customerEmail.trim() || user?.email || '';
    const cleanPhone = customerPhone.trim();

    setPaymentStatus('processing');
    setPayError('');

    try {
      const firebaseActive = isFirebaseSessionActive();

      if (gatewayMode === 'razorpay') {
        const ready = await loadRazorpayScript();
        if (!ready || !window.Razorpay) {
          setPayError('Unable to load Razorpay Checkout. Check your internet connection and retry.');
          setPaymentStatus('failed');
          return;
        }

        if (firebaseActive) {
          const rp = await api.createRazorpayOrder({
            invitationId: invitation.id,
            templateSlug: activeTemplate.slug,
            packageTier: selectedOption.id,
            customerName: cleanName,
            customerEmail: cleanEmail,
            customerPhone: cleanPhone,
          });

          let completed = false;
          let failedHandled = false;

          const rzp = new window.Razorpay({
            key: rp.razorpayKeyId,
            amount: rp.amount * 100,
            currency: rp.currency || 'INR',
            name: 'Omtecho Wedding Cards',
            description: `${activeTemplate.name} (#${activeTemplate.number})`,
            order_id: rp.razorpayOrderId,
            prefill: {
              ...(cleanName ? { name: cleanName } : {}),
              ...(cleanEmail ? { email: cleanEmail } : {}),
              ...(cleanPhone ? { contact: cleanPhone } : {}),
            },
            notes: {
              invitationId: invitation.id,
              templateSlug: activeTemplate.slug,
              packageTier: rp.packageTier,
            },
            method: {
              upi: true,
              card: true,
              netbanking: true,
              wallet: true,
            },
            theme: { color: '#702C38' },
            handler: async (response: {
              razorpay_order_id?: string;
              razorpay_payment_id?: string;
              razorpay_signature?: string;
            }) => {
              completed = true;
              try {
                const verified = await api.verifyRazorpayPayment({
                  razorpayOrderId: response.razorpay_order_id || rp.razorpayOrderId,
                  razorpayPaymentId: response.razorpay_payment_id || '',
                  razorpaySignature: response.razorpay_signature || '',
                  invitationId: invitation.id,
                });
                const { order } = await api
                  .createOrder(invitation.id, rp.packageTier, {
                    gatewayOrderId: verified.gatewayOrderId,
                    gatewayPaymentId: verified.gatewayPaymentId,
                    paymentMode: 'razorpay',
                    paymentStatus: 'created',
                    templateName: rp.templateName || activeTemplate.name,
                    customerName: cleanName || undefined,
                    customerEmail: cleanEmail || undefined,
                    customerPhone: cleanPhone || undefined,
                    paymentMethod: verified.method,
                  })
                  .catch(() => ({
                    order: {
                      gatewayOrderId: verified.gatewayOrderId,
                      amount: verified.amount || rp.amount,
                    },
                  }));
                if (verified.unlockToken) {
                  try {
                    sessionStorage.setItem(`omtecho_unlock_${invitation.id}`, verified.unlockToken);
                  } catch {
                    // Navigation state below still carries the verified token for immediate redirect
                  }
                }
                setReceipt({
                  orderId: order.gatewayOrderId,
                  paymentId: verified.gatewayPaymentId,
                  amount: verified.amount || order.amount,
                  verified: true,
                  paymentMethod: verified.method,
                  customerName: cleanName,
                  customerEmail: cleanEmail,
                  customerPhone: cleanPhone,
                });
                setPaymentStatus('success');
                // Payment verified — go straight to the Link & QR Code page
                navigate(`/share/${invitation.id}`, {
                  replace: true,
                  state: {
                    unlockToken: verified.unlockToken,
                    verifiedReceipt: {
                      gatewayOrderId: order.gatewayOrderId,
                      gatewayPaymentId: verified.gatewayPaymentId,
                      amount: verified.amount || order.amount,
                      method: verified.method,
                    },
                  },
                });
              } catch (err) {
                const msg = err instanceof Error ? err.message : 'Payment verification failed.';
                setPayError(msg);
                setPaymentStatus('failed');
                await api
                  .createOrder(invitation.id, rp.packageTier, {
                    gatewayOrderId: response.razorpay_order_id || rp.razorpayOrderId,
                    gatewayPaymentId: response.razorpay_payment_id,
                    paymentMode: 'razorpay',
                    paymentStatus: 'failed',
                    templateName: rp.templateName || activeTemplate.name,
                    customerName: cleanName,
                    customerEmail: cleanEmail,
                    customerPhone: cleanPhone,
                    failureReason: msg.slice(0, 280),
                  })
                  .catch(() => {});
              }
            },
            modal: {
              ondismiss: () => {
                if (!completed && !failedHandled) {
                  setPaymentStatus('cancelled');
                  setPayError('Payment was cancelled before completion. You can retry whenever you are ready.');
                }
              },
            },
          });

          rzp.on?.('payment.failed', (failure) => {
            failedHandled = true;
            const reason =
              failure?.error?.description ||
              failure?.error?.reason ||
              'Payment could not be completed. Please try again.';
            const failedOrderId = failure?.error?.metadata?.order_id || rp.razorpayOrderId;
            const failedPaymentId = failure?.error?.metadata?.payment_id;
            setPayError(reason);
            setPaymentStatus('failed');
            void api
              .createOrder(invitation.id, rp.packageTier, {
                gatewayOrderId: failedOrderId,
                gatewayPaymentId: failedPaymentId,
                paymentMode: 'razorpay',
                paymentStatus: 'failed',
                templateName: rp.templateName || activeTemplate.name,
                customerName: cleanName,
                customerEmail: cleanEmail,
                customerPhone: cleanPhone,
                failureReason: reason.slice(0, 280),
              })
              .catch(() => {});
          });

          rzp.open();
          return;
        }

        const { order, razorpayKeyId } = await api.createOrder(invitation.id, selectedOption.id);
        if (!razorpayKeyId) throw new Error('Razorpay Key ID missing from server response.');
        let completed = false;
        let failedHandled = false;
        const rzp = new window.Razorpay({
          key: razorpayKeyId,
          amount: order.amount * 100,
          currency: order.currency || 'INR',
          name: 'Omtecho Wedding Cards',
          description: `${activeTemplate.name} (#${activeTemplate.number})`,
          order_id: order.gatewayOrderId,
          prefill: {
            name: cleanName,
            email: cleanEmail,
            contact: cleanPhone,
          },
          method: {
            upi: true,
            card: true,
            netbanking: true,
            wallet: true,
          },
          theme: { color: '#702C38' },
          handler: async (response: {
            razorpay_payment_id?: string;
            razorpay_signature?: string;
          }) => {
            completed = true;
            try {
              const verifiedRes = await api.verifyPayment({
                orderId: order.id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              setReceipt({
                orderId: verifiedRes.order.gatewayOrderId,
                paymentId: verifiedRes.order.gatewayPaymentId,
                amount: verifiedRes.order.amount,
                verified: true,
                customerName: cleanName,
                customerEmail: cleanEmail,
                customerPhone: cleanPhone,
              });
              setPaymentStatus('success');
              navigate(`/share/${invitation.id}`);
            } catch (err) {
              setPayError(err instanceof Error ? err.message : 'Payment verification failed.');
              setPaymentStatus('failed');
            }
          },
          modal: {
            ondismiss: () => {
              if (!completed && !failedHandled) {
                setPaymentStatus('cancelled');
                setPayError('Payment was cancelled before completion. You can retry whenever you are ready.');
              }
            },
          },
        });
        rzp.on?.('payment.failed', (failure) => {
          failedHandled = true;
          const reason =
            failure?.error?.description ||
            failure?.error?.reason ||
            'Payment failed. Please retry with another method.';
          setPayError(reason);
          setPaymentStatus('failed');
        });
        rzp.open();
        return;
      }

      // Honest pending order path when Razorpay keys are not configured yet (never fake paid success)
      if (firebaseActive) {
        const { order } = await api.createOrder(invitation.id, selectedOption.id, {
          paymentMode: 'test',
          paymentStatus: 'created',
          templateName: activeTemplate.name,
          customerName: cleanName,
          customerEmail: cleanEmail,
          customerPhone: cleanPhone,
        });
        setReceipt({
          orderId: order.gatewayOrderId,
          amount: order.amount,
          verified: false,
          customerName: cleanName,
          customerEmail: cleanEmail,
          customerPhone: cleanPhone,
        });
        setPaymentStatus('pending');
        return;
      }

      setPayError(
        'Razorpay payment keys are not configured on the server yet. Please contact support to complete your order.'
      );
      setPaymentStatus('failed');
    } catch (err) {
      setPayError(err instanceof Error ? err.message : 'Unable to start payment. Please try again.');
      setPaymentStatus('failed');
    }
  };

  const mailSubject = encodeURIComponent(
    `Omtecho Payment Activation — ${activeTemplate.name} (${receipt?.orderId || ''})`
  );
  const mailBody = encodeURIComponent(
    `Hello Omtecho Team,\n\nI placed an order for ${activeTemplate.name} (#${activeTemplate.number}).\nOrder ID: ${receipt?.orderId || ''}${
      receipt?.paymentId ? `\nRazorpay Payment ID: ${receipt.paymentId}` : ''
    }\nAmount: ${formatINR(receipt?.amount || selectedOption.amount)}\nCustomer Name: ${
      receipt?.customerName || customerName
    }\nPhone / WhatsApp: ${receipt?.customerPhone || customerPhone}\nAccount Email: ${
      receipt?.customerEmail || customerEmail || user?.email || ''
    }\n\nPlease confirm and unlock my Link & QR page.`
  );

  return (
    <div className="min-h-screen bg-[#ECE7DD] text-[#171717]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#171717]/12 bg-[#F8F4EC]">
        <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-4 px-4 lg:px-8">
          <Link
            to={`/editor/${invitation.id}`}
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#171717]/75 hover:text-[#171717]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Customize
          </Link>

          <p className="hidden truncate font-editorial text-xl font-medium sm:block">
            {invitation.content.groomName} &amp; {invitation.content.brideName}
          </p>

          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#702C38]">
            Step 2 of 3
          </span>
        </div>

        {/* 3-Step Flow Strip */}
        <div className="grid grid-cols-3 border-t border-[#171717]/10 bg-white text-[11px]">
          <Link
            to={`/editor/${invitation.id}`}
            className="flex items-center justify-center gap-1.5 border-r border-[#171717]/10 px-2 py-2.5 font-medium text-[#2A5842] hover:bg-[#F8F4EC]/60"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>1. Customize</span>
          </Link>
          <div className="flex items-center justify-center gap-1.5 border-r border-[#171717]/10 bg-[#702C38]/6 px-2 py-2.5 font-semibold text-[#702C38]">
            <CreditCard className="h-3.5 w-3.5 shrink-0" />
            <span>2. Preview &amp; Payment</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 px-2 py-2.5 font-medium text-[#171717]/45">
            {isUnlocked ? (
              <QrCode className="h-3.5 w-3.5 shrink-0 text-[#2A5842]" />
            ) : (
              <Lock className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>3. Link &amp; QR</span>
          </div>
        </div>
      </header>

      {/* Main Side-by-Side Layout */}
      <main className="mx-auto grid max-w-[1380px] gap-6 px-4 py-6 lg:grid-cols-[1fr_430px] lg:px-8 lg:py-8">
        {/* LEFT: Live Customized Preview */}
        <section className="flex flex-col">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#702C38]">
                Live Preview
              </p>
              <h1 className="font-editorial text-2xl font-medium">
                {activeTemplate.name} (#{activeTemplate.number})
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex border border-[#171717]/15 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setViewport('mobile')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
                    viewport === 'mobile' ? 'bg-[#171717] text-[#F8F4EC]' : 'text-[#171717]/65'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  Mobile
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('desktop')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
                    viewport === 'desktop' ? 'bg-[#171717] text-[#F8F4EC]' : 'text-[#171717]/65'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  Desktop
                </button>
              </div>
              <button
                type="button"
                onClick={() => setPreviewKey((k) => k + 1)}
                className="inline-flex items-center gap-1 border border-[#171717]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#171717]/75 hover:border-[#171717]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay
              </button>
            </div>
          </div>

          <div className="flex justify-center border border-[#171717]/12 bg-[#E3DDD2] p-4 sm:p-6">
            <div
              className={`w-full overflow-hidden bg-white shadow-xl transition-all duration-300 ${
                viewport === 'mobile'
                  ? 'max-w-[390px] rounded-[28px] border-[8px] border-[#171717]'
                  : 'max-w-[920px] border border-[#171717]/15'
              }`}
            >
              <TemplateRenderer
                key={previewKey}
                template={activeTemplate}
                content={invitation.content}
                theme={invitation.theme}
                language={invitation.language}
                mode="preview"
              />
            </div>
          </div>
        </section>

        {/* RIGHT: Razorpay Payment Panel */}
        <aside className="lg:sticky lg:top-[118px] lg:self-start">
          <div className="border border-[#D8B878]/60 bg-[#F8F4EC] p-6 shadow-sm">
            {isUnlocked ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2A5842]" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2A5842]">
                      {isFree ? 'Free Template' : 'Unlocked'}
                    </p>
                    <h2 className="font-editorial mt-1 text-3xl font-medium">Ready for Link &amp; QR</h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#171717]/70">
                      Review your invitation on the left, then continue to your dedicated Link &amp; QR page to share on WhatsApp or download your printable QR code.
                    </p>
                  </div>
                </div>

                {payError && (
                  <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
                    {payError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={paying}
                  onClick={() => void handlePublishUnlocked()}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#702C38] px-5 py-3 text-xs font-semibold text-[#F8F4EC] hover:bg-[#521E28] disabled:opacity-50"
                >
                  <QrCode className="h-4 w-4" />
                  {paying ? 'Publishing...' : 'Continue to Link & QR Page'}
                </button>
              </div>
            ) : receipt ? (
              <div className="space-y-4">
                <div
                  className={`border bg-white p-5 ${
                    receipt.verified ? 'border-[#2A5842]/35' : 'border-[#D8B878]/70'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {receipt.verified ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2A5842]" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#8F6523]" />
                    )}
                    <div>
                      <p
                        className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${
                          receipt.verified ? 'text-[#2A5842]' : 'text-[#8F6523]'
                        }`}
                      >
                        {receipt.verified ? 'Payment Confirmed' : 'Order Pending'}
                      </p>
                      <h2 className="font-editorial mt-0.5 text-2xl font-medium text-[#171717]">
                        {receipt.verified
                          ? 'Thank You — Payment Verified'
                          : 'Order Saved — Payment Pending'}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#171717]/70">
                        {receipt.verified
                          ? 'Your Razorpay transaction signature and amount were verified securely on the server. Your order is saved and ready for Link & QR unlock.'
                          : 'Razorpay live keys are not configured on this server yet, so no money was charged. Your order reference is saved below.'}
                      </p>
                    </div>
                  </div>
                  <dl className="mt-4 divide-y divide-[#171717]/10 border-t border-[#171717]/10 text-xs">
                    <div className="flex items-center justify-between gap-2 py-2.5">
                      <dt className="text-[#171717]/60">Template</dt>
                      <dd className="text-right font-medium">{activeTemplate.name}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 py-2.5">
                      <dt className="text-[#171717]/60">Order ID</dt>
                      <dd className="break-all text-right font-mono text-[11px] font-medium">
                        {receipt.orderId}
                      </dd>
                    </div>
                    {receipt.paymentId && (
                      <div className="flex items-center justify-between gap-2 py-2.5">
                        <dt className="text-[#171717]/60">Payment ID</dt>
                        <dd className="break-all text-right font-mono text-[11px] font-medium">
                          {receipt.paymentId}
                        </dd>
                      </div>
                    )}
                    {receipt.paymentMethod && (
                      <div className="flex items-center justify-between gap-2 py-2.5">
                        <dt className="text-[#171717]/60">Method</dt>
                        <dd className="uppercase font-medium">{receipt.paymentMethod}</dd>
                      </div>
                    )}
                    {receipt.customerName && (
                      <div className="flex items-center justify-between gap-2 py-2.5">
                        <dt className="text-[#171717]/60">Customer</dt>
                        <dd className="text-right font-medium">{receipt.customerName}</dd>
                      </div>
                    )}
                    {receipt.customerPhone && (
                      <div className="flex items-center justify-between gap-2 py-2.5">
                        <dt className="text-[#171717]/60">Phone</dt>
                        <dd className="text-right font-medium">{receipt.customerPhone}</dd>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2 py-2.5">
                      <dt className="text-[#171717]/60">Amount</dt>
                      <dd className="tabular-nums font-semibold">{formatINR(receipt.amount)}</dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-col gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex w-full items-center justify-center gap-1.5 border border-[#171717]/20 bg-white px-4 py-2.5 text-xs font-medium text-[#171717] hover:border-[#171717]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print / Save Receipt
                  </button>
                  <a
                    href={`mailto:omtecho.tech@gmail.com?subject=${mailSubject}&body=${mailBody}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 border border-[#702C38]/35 bg-white px-4 py-2.5 text-xs font-medium text-[#702C38] hover:border-[#702C38]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Email Order Reference
                  </a>
                  <Link
                    to="/dashboard"
                    className="inline-flex w-full items-center justify-center bg-[#171717] px-4 py-2.5 text-xs font-semibold text-[#F8F4EC] hover:bg-[#702C38]"
                  >
                    Go to My Invitations
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#702C38]">
                    Razorpay Payment Gateway
                  </p>
                  <h2 className="font-editorial mt-1 text-3xl font-medium">Complete Payment</h2>
                  <p className="mt-1 text-xs text-[#171717]/68">
                    Pay once to unlock your dedicated <strong>Link &amp; QR</strong> page immediately after payment confirmation.
                  </p>
                </div>

                <div className="grid gap-2">
                  {options.map((opt) => {
                    const active = selectedOption.id === opt.id;
                    return (
                      <button
                        key={`${opt.id}-${opt.amount}`}
                        type="button"
                        onClick={() => setSelectedTier(opt.id)}
                        className={`flex items-start justify-between gap-3 border px-4 py-3 text-left transition-colors ${
                          active
                            ? 'border-[#702C38] bg-white shadow-sm'
                            : 'border-[#171717]/15 bg-white/60 hover:border-[#702C38]/45'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#171717]">{opt.title}</p>
                          <p className="mt-0.5 text-[11px] text-[#171717]/60">{opt.subtitle}</p>
                        </div>
                        <span className="shrink-0 tabular-nums text-sm font-semibold">
                          {formatINR(opt.amount)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="border border-[#171717]/12 bg-white px-4 py-3 text-xs text-[#171717]/75">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#171717]">
                      <ShieldCheck className="h-4 w-4 text-[#2A5842]" />
                      Pay via Razorpay
                    </span>
                    <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#171717]/65">
                      <span className="inline-flex items-center gap-1">
                        <Smartphone className="h-3 w-3" />
                        UPI / GPay / PhonePe
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CreditCard className="h-3 w-3" />
                        Cards
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Wallet className="h-3 w-3" />
                        Netbanking
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] text-[#171717]/55">
                    Click the button below to open Razorpay Checkout. After payment, your Link &amp; QR Code page opens automatically.
                  </p>
                </div>

                {gatewayMode === 'setup_required' && (
                  <div className="border border-[#D8B878]/70 bg-[#FFF9EC] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#5F4121]">
                    {gatewayNotice ? (
                      <>
                        <strong>Gateway Check:</strong> {gatewayNotice}
                      </>
                    ) : (
                      <>
                        Add <span className="font-mono">RAZORPAY_KEY_ID</span> and{' '}
                        <span className="font-mono">RAZORPAY_KEY_SECRET</span> in server secrets to activate live UPI/Card popups. You can save an order reference now without being charged.
                      </>
                    )}
                  </div>
                )}

                {payError && (
                  <div
                    className={`border px-3 py-2.5 text-xs ${
                      paymentStatus === 'cancelled'
                        ? 'border-[#D8B878]/80 bg-[#FFF9EC] text-[#5F4121]'
                        : 'border-red-200 bg-red-50 text-red-700'
                    }`}
                    role="alert"
                  >
                    <p>{payError}</p>
                    {(paymentStatus === 'failed' || paymentStatus === 'cancelled') && (
                      <button
                        type="button"
                        onClick={() => void handlePayNow()}
                        className="mt-2 inline-flex items-center gap-1.5 font-semibold underline underline-offset-2"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Retry Payment
                      </button>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  disabled={paying || gatewayMode === 'loading'}
                  onClick={() => void handlePayNow()}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#702C38] px-5 py-3.5 text-xs font-semibold text-[#F8F4EC] hover:bg-[#521E28] disabled:opacity-50"
                >
                  <CreditCard className="h-4 w-4" />
                  {gatewayMode === 'loading'
                    ? 'Checking Razorpay...'
                    : paying
                      ? 'Opening Razorpay Gateway...'
                      : paymentStatus === 'failed' || paymentStatus === 'cancelled'
                        ? `Retry Razorpay Payment (${formatINR(selectedOption.amount)})`
                        : gatewayMode === 'razorpay'
                          ? `Pay ${formatINR(selectedOption.amount)} with Razorpay`
                          : `Save Order (${formatINR(selectedOption.amount)})`}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#171717]/55">
                  <Lock className="h-3 w-3" />
                  Opens Razorpay — Link &amp; QR unlocks right after payment
                </p>
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}
