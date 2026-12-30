import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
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
import {
  PACKAGE_PLANS,
  STUDIO_UPI_CONFIG,
  TEMPLATES_SEED,
  isFreeTemplateSlug,
} from '../config/templates.ts';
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
  const [showOpening, setShowOpening] = useState(false);

  const [gatewayMode, setGatewayMode] = useState<'loading' | 'razorpay' | 'setup_required'>('loading');
  const [gatewayNotice, setGatewayNotice] = useState('');
  const [paymentTab, setPaymentTab] = useState<'razorpay' | 'upi'>('upi');
  const [selectedTier, setSelectedTier] = useState<PackageTierId>('basic');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [upiUtr, setUpiUtr] = useState('');
  const [upiPayerPhone, setUpiPayerPhone] = useState('');
  const [upiQrDataUrl, setUpiQrDataUrl] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [acceptedPolicies, setAcceptedPolicies] = useState(false);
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
    upiId?: string;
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
        setPaymentTab(cfg.enabled ? 'razorpay' : 'upi');
        setGatewayNotice('');
      })
      .catch((err) => {
        setGatewayMode('setup_required');
        setPaymentTab('upi');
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
    const templatePrice =
      typeof activeTemplate?.price === 'number' && Number.isFinite(activeTemplate.price)
        ? Math.max(0, Math.round(activeTemplate.price))
        : 499;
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

  const currentOption = options.find((o) => o.id === selectedTier) || options[0];
  const upiRefNote = useMemo(() => {
    const cleanInv = (invitation?.id || 'invite').replace(/[^a-zA-Z0-9]/g, '').slice(-8).toUpperCase();
    const cleanTpl = (activeTemplate?.number || '00').replace(/[^0-9]/g, '');
    return `Omtecho ${cleanTpl} ${cleanInv}`;
  }, [invitation?.id, activeTemplate?.number]);

  const upiPaymentUrl = useMemo(() => {
    const amount = Math.max(0, currentOption?.amount || 0).toFixed(2);
    return `upi://pay?pa=${STUDIO_UPI_CONFIG.upiId}&pn=${encodeURIComponent(
      STUDIO_UPI_CONFIG.payeeName
    )}&am=${amount}&cu=INR&tn=${encodeURIComponent(upiRefNote)}`;
  }, [currentOption?.amount, upiRefNote]);

  useEffect(() => {
    if (!currentOption || currentOption.amount <= 0) {
      setUpiQrDataUrl('');
      return;
    }
    let active = true;
    QRCode.toDataURL(upiPaymentUrl, {
      width: 360,
      margin: 2,
      color: {
        dark: '#171717',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((dataUrl) => {
        if (active) setUpiQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (active) setUpiQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [upiPaymentUrl, currentOption]);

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

  const isFree =
    isFreeTemplateSlug(invitation.templateSlug) ||
    (typeof activeTemplate?.price === 'number' && activeTemplate.price <= 0);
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

  const handleCopyUpiId = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_UPI_CONFIG.upiId);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      setPayError(`Copy failed. Please copy this UPI ID manually: ${STUDIO_UPI_CONFIG.upiId}`);
    }
  };

  const handleSubmitUpiPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!acceptedPolicies) {
      setPayError('Please accept the Terms & Conditions, Privacy Policy, and No Refund Policy before submitting.');
      setPaymentStatus('failed');
      return;
    }
    const cleanUtr = upiUtr.trim().toUpperCase().replace(/\s+/g, '');
    if (!/^[A-Z0-9-]{6,40}$/.test(cleanUtr)) {
      setPayError('Please enter a valid 12-digit UTR / UPI Transaction Reference ID from your payment app.');
      setPaymentStatus('failed');
      return;
    }

    const cleanName = customerName.trim() || user?.fullName || '';
    const cleanEmail = customerEmail.trim() || user?.email || '';
    const cleanPhone = upiPayerPhone.trim();
    const shortRef = `${Date.now().toString(36).toUpperCase()}-${cleanUtr.slice(-4)}`;

    setPaymentStatus('processing');
    setPayError('');

    try {
      const firebaseActive = isFirebaseSessionActive();
      if (!firebaseActive) {
        setReceipt({
          orderId: `upi_${shortRef}`,
          paymentId: cleanUtr,
          amount: selectedOption.amount,
          verified: false,
          paymentMethod: 'upi',
          customerName: cleanName,
          customerEmail: cleanEmail,
          customerPhone: cleanPhone || undefined,
          upiId: STUDIO_UPI_CONFIG.upiId,
        });
        setPaymentStatus('pending');
        setPayError('Please email this UTR reference to omtecho.tech@gmail.com to confirm your order.');
        return;
      }

      const { order } = await api.createOrder(invitation.id, selectedOption.id, {
        gatewayOrderId: `upi_${shortRef}`,
        gatewayPaymentId: cleanUtr,
        paymentMode: 'test',
        paymentStatus: 'created',
        templateName: activeTemplate.name,
        customerName: cleanName || undefined,
        customerEmail: cleanEmail || undefined,
        customerPhone: cleanPhone || undefined,
        paymentMethod: 'upi',
      });

      setReceipt({
        orderId: order.gatewayOrderId,
        paymentId: cleanUtr,
        amount: order.amount,
        verified: false,
        paymentMethod: 'upi',
        customerName: cleanName,
        customerEmail: cleanEmail,
        customerPhone: cleanPhone || undefined,
        upiId: STUDIO_UPI_CONFIG.upiId,
      });
      setPaymentStatus('pending');
    } catch (err) {
      setPayError(
        err instanceof Error ? err.message : 'Unable to save your UPI payment reference. Please try again.'
      );
      setPaymentStatus('failed');
    }
  };

  const handlePayNow = async () => {
    if (!acceptedPolicies) {
      setPayError('Please accept the Terms & Conditions, Privacy Policy, and No Refund Policy before paying.');
      setPaymentStatus('failed');
      return;
    }
    const cleanName = customerName.trim() || user?.fullName || '';
    const cleanEmail = customerEmail.trim() || user?.email || '';
    const cleanPhone = upiPayerPhone.trim();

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
      receipt?.upiId ? `\nUPI ID Paid To: ${receipt.upiId}` : ''
    }${
      receipt?.paymentId
        ? `\n${receipt.paymentMethod === 'upi' ? 'UTR / UPI Reference ID' : 'Razorpay Payment ID'}: ${receipt.paymentId}`
        : ''
    }\nAmount: ${formatINR(receipt?.amount || selectedOption.amount)}\nCustomer Name: ${
      receipt?.customerName || customerName
    }\nPhone / WhatsApp: ${receipt?.customerPhone || upiPayerPhone}\nAccount Email: ${
      receipt?.customerEmail || customerEmail || user?.email || ''
    }\n\nPlease verify my payment and unlock my Link & QR page.`
  );

  return (
    <div className="min-h-screen bg-[#ECE7DD] text-[#171717]">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 border-b border-[#171717]/12 bg-[#F8F4EC]">
        <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-3 px-4 lg:px-8">
          <Link
            to={`/editor/${invitation.id}`}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#171717]/75 hover:text-[#171717]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Customize
          </Link>

          <p className="hidden truncate font-editorial text-xl font-medium sm:block">
            {invitation.content.groomName} &amp; {invitation.content.brideName}
          </p>

          <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.16em] text-[#702C38]">
            Step 2 of 3
          </span>
        </div>

        {/* 3-Step Flow Strip */}
        <div className="grid grid-cols-3 border-t border-[#171717]/10 bg-white text-[10px] sm:text-[11px]">
          <Link
            to={`/editor/${invitation.id}`}
            className="flex items-center justify-center gap-1 border-r border-[#171717]/10 px-1.5 py-2.5 text-center font-medium leading-tight text-[#2A5842] hover:bg-[#F8F4EC]/60 sm:gap-1.5 sm:px-2"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>1. Customize</span>
          </Link>
          <div className="flex items-center justify-center gap-1 border-r border-[#171717]/10 bg-[#702C38]/6 px-1.5 py-2.5 text-center font-semibold leading-tight text-[#702C38] sm:gap-1.5 sm:px-2">
            <CreditCard className="h-3.5 w-3.5 shrink-0" />
            <span>2. Preview &amp; Pay</span>
          </div>
          <div className="flex items-center justify-center gap-1 px-1.5 py-2.5 text-center font-medium leading-tight text-[#171717]/45 sm:gap-1.5 sm:px-2">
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
        <section className="flex min-w-0 flex-col">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#702C38]">
                Live Preview
              </p>
              <h1 className="truncate font-editorial text-2xl font-medium">
                {activeTemplate.name} (#{activeTemplate.number})
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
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
                onClick={() => {
                  setShowOpening(true);
                  setPreviewKey((k) => k + 1);
                }}
                className="inline-flex items-center gap-1 border border-[#171717]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#171717]/75 hover:border-[#171717]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay
              </button>
              <a
                href="#payment-panel"
                className="inline-flex items-center gap-1 bg-[#702C38] px-3 py-1.5 text-xs font-semibold text-[#F8F4EC] hover:bg-[#521E28] lg:hidden"
              >
                Pay Now ↓
              </a>
            </div>
          </div>

          <div className="flex justify-center border border-[#171717]/12 bg-[#E3DDD2] p-3 sm:p-6">
            <div
              className={`omtecho-preview-frame relative isolate w-full overflow-hidden bg-white shadow-xl transition-all duration-300 [transform:translateZ(0)] ${
                viewport === 'mobile'
                  ? 'h-[600px] max-w-[390px] rounded-[28px] border-[8px] border-[#171717] sm:h-[680px]'
                  : 'h-[600px] max-w-[920px] border border-[#171717]/15 sm:h-[720px]'
              }`}
            >
              <div className="h-full w-full overflow-y-auto omtecho-scroll">
                <TemplateRenderer
                  key={previewKey}
                  template={activeTemplate}
                  content={invitation.content}
                  theme={invitation.theme}
                  language={invitation.language}
                  mode="preview"
                  skipOpening={!showOpening}
                />
              </div>
            </div>
          </div>
          <p className="mt-2 text-center text-[11px] text-[#171717]/55">
            Scroll inside the preview frame to view your full invitation before paying.
          </p>
        </section>

        {/* RIGHT: Payment Panel */}
        <aside
          id="payment-panel"
          className="min-w-0 scroll-mt-[120px] lg:sticky lg:top-[120px] lg:self-start"
        >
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
                        {receipt.verified
                          ? 'Payment Confirmed'
                          : receipt.paymentMethod === 'upi'
                            ? 'UPI Reference Submitted'
                            : 'Order Pending'}
                      </p>
                      <h2 className="font-editorial mt-0.5 text-2xl font-medium text-[#171717]">
                        {receipt.verified
                          ? 'Thank You — Payment Verified'
                          : receipt.paymentMethod === 'upi'
                            ? 'Submitted for Verification'
                            : 'Order Saved — Payment Pending'}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#171717]/70">
                        {receipt.verified
                          ? 'Your Razorpay transaction signature and amount were verified securely on the server. Your order is saved and ready for Link & QR unlock.'
                          : receipt.paymentMethod === 'upi'
                            ? `Your UPI transaction reference has been recorded against ${receipt.upiId || STUDIO_UPI_CONFIG.upiId}. Once verified in the bank account, your Link & QR Code page will be unlocked from My Invitations.`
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
                    {receipt.upiId && (
                      <div className="flex items-center justify-between gap-2 py-2.5">
                        <dt className="text-[#171717]/60">Paid to UPI ID</dt>
                        <dd className="break-all text-right font-mono text-[11px] font-medium">
                          {receipt.upiId}
                        </dd>
                      </div>
                    )}
                    {receipt.paymentId && (
                      <div className="flex items-center justify-between gap-2 py-2.5">
                        <dt className="text-[#171717]/60">
                          {receipt.paymentMethod === 'upi' ? 'UTR / Reference ID' : 'Payment ID'}
                        </dt>
                        <dd className="break-all text-right font-mono text-[11px] font-medium">
                          {receipt.paymentId}
                        </dd>
                      </div>
                    )}
                    {receipt.paymentMethod && (
                      <div className="flex items-center justify-between gap-2 py-2.5">
                        <dt className="text-[#171717]/60">Method</dt>
                        <dd className="uppercase font-medium">
                          {receipt.paymentMethod === 'upi' ? 'UPI Direct' : receipt.paymentMethod}
                        </dd>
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
                    Payment Gateway
                  </p>
                  <h2 className="font-editorial mt-1 text-3xl font-medium">Complete Payment</h2>
                  <p className="mt-1 text-xs text-[#171717]/68">
                    Pay once using Direct UPI or Razorpay to unlock your dedicated <strong>Link &amp; QR</strong> page.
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

                {/* Payment Method Switcher */}
                <div className="grid grid-cols-2 border border-[#171717]/15 bg-white p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentTab('upi');
                      setPayError('');
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 font-semibold transition-colors ${
                      paymentTab === 'upi'
                        ? 'bg-[#702C38] text-[#F8F4EC]'
                        : 'text-[#171717]/70 hover:text-[#171717]'
                    }`}
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    Direct UPI
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentTab('razorpay');
                      setPayError('');
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 font-semibold transition-colors ${
                      paymentTab === 'razorpay'
                        ? 'bg-[#702C38] text-[#F8F4EC]'
                        : 'text-[#171717]/70 hover:text-[#171717]'
                    }`}
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    Razorpay
                  </button>
                </div>

                {paymentTab === 'upi' ? (
                  <form onSubmit={handleSubmitUpiPayment} className="space-y-3">
                    <div className="border border-[#171717]/12 bg-white p-4 text-center">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#702C38]">
                        Scan &amp; Pay {formatINR(selectedOption.amount)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#171717]/60">
                        Google Pay · PhonePe · Paytm · BHIM
                      </p>

                      {upiQrDataUrl ? (
                        <img
                          src={upiQrDataUrl}
                          alt={`UPI QR code to pay ${formatINR(selectedOption.amount)} to ${STUDIO_UPI_CONFIG.upiId}`}
                          className="mx-auto mt-3 h-48 w-48 border border-[#171717]/10 bg-white p-1"
                        />
                      ) : (
                        <div className="mx-auto mt-3 flex h-48 w-48 items-center justify-center border border-[#171717]/10 bg-[#F8F4EC] text-xs text-[#171717]/50">
                          Generating QR...
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-between gap-2 border border-[#171717]/12 bg-[#F8F4EC]/70 px-3 py-2 text-left">
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-[0.12em] text-[#171717]/55">
                            UPI ID
                          </p>
                          <p className="truncate font-mono text-xs font-semibold text-[#171717]">
                            {STUDIO_UPI_CONFIG.upiId}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleCopyUpiId()}
                          className="inline-flex shrink-0 items-center gap-1 border border-[#171717]/20 bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#171717] hover:border-[#702C38]"
                        >
                          {copiedUpi ? (
                            <>
                              <Check className="h-3 w-3 text-[#2A5842]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>

                      <a
                        href={upiPaymentUrl}
                        className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 border border-[#702C38]/40 bg-white px-4 py-2 text-xs font-semibold text-[#702C38] hover:border-[#702C38] hover:bg-[#702C38]/5"
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                        Open GPay / PhonePe / Paytm
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>

                    <div className="space-y-2.5 border border-[#171717]/12 bg-white p-4">
                      <div>
                        <label
                          htmlFor="upi-utr-input"
                          className="mb-1 block text-[11px] font-semibold text-[#171717]"
                        >
                          UTR / 12-Digit Transaction ID <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="upi-utr-input"
                          type="text"
                          required
                          value={upiUtr}
                          onChange={(e) => setUpiUtr(e.target.value)}
                          placeholder="e.g. 436123456789"
                          className="w-full border border-[#171717]/20 px-3 py-2 font-mono text-xs focus:border-[#702C38] focus:outline-none"
                        />
                        <p className="mt-1 text-[10px] text-[#171717]/55">
                          Find this in your UPI app receipt after paying {formatINR(selectedOption.amount)}.
                        </p>
                      </div>
                      <div>
                        <label
                          htmlFor="upi-phone-input"
                          className="mb-1 block text-[11px] font-medium text-[#171717]/75"
                        >
                          WhatsApp / Phone Number (optional)
                        </label>
                        <input
                          id="upi-phone-input"
                          type="tel"
                          value={upiPayerPhone}
                          onChange={(e) => setUpiPayerPhone(e.target.value)}
                          placeholder="For fast verification updates"
                          className="w-full border border-[#171717]/20 px-3 py-2 text-xs focus:border-[#702C38] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="border border-amber-300 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-950">
                      <p className="font-semibold text-amber-900">
                        Beta Notice · Not Yet Fully Production-Ready
                      </p>
                      <p className="mt-1">
                        This site is still under active development. Do not rely on it for live weddings yet, and please review your preview carefully before paying. All sales are final (no refunds).
                      </p>
                      <label className="mt-2.5 flex cursor-pointer items-start gap-2 text-[11px] text-[#171717]">
                        <input
                          type="checkbox"
                          checked={acceptedPolicies}
                          onChange={(e) => {
                            setAcceptedPolicies(e.target.checked);
                            if (e.target.checked) setPayError('');
                          }}
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#702C38]"
                        />
                        <span>
                          I understand this site is under development and agree to the{' '}
                          <Link
                            to="/terms"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#702C38] underline underline-offset-2"
                          >
                            Terms &amp; Conditions
                          </Link>
                          ,{' '}
                          <Link
                            to="/privacy"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#702C38] underline underline-offset-2"
                          >
                            Privacy Policy
                          </Link>
                          , and{' '}
                          <Link
                            to="/refund-policy"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#702C38] underline underline-offset-2"
                          >
                            No Refund Policy
                          </Link>
                          .
                        </span>
                      </label>
                    </div>

                    {payError && (
                      <div
                        className="border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
                        role="alert"
                      >
                        {payError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={paying || !acceptedPolicies}
                      className="inline-flex w-full items-center justify-center gap-2 bg-[#702C38] px-5 py-3.5 text-xs font-semibold text-[#F8F4EC] hover:bg-[#521E28] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {paying
                        ? 'Submitting Reference...'
                        : `I Paid ${formatINR(selectedOption.amount)} — Submit UTR`}
                    </button>

                    <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#171717]/55">
                      <Lock className="h-3 w-3" />
                      Verified manually against {STUDIO_UPI_CONFIG.upiId} before unlock
                    </p>
                  </form>
                ) : (
                  <div className="space-y-3">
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
                        Click the button below to open Razorpay Checkout. After automatic verification, your Link &amp; QR Code page opens immediately.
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
                            Razorpay keys are not active on this server yet. Please use the{' '}
                            <strong>Direct UPI</strong> tab (<span className="font-mono">{STUDIO_UPI_CONFIG.upiId}</span>) to pay now.
                          </>
                        )}
                      </div>
                    )}

                    <div className="border border-amber-300 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-950">
                      <p className="font-semibold text-amber-900">
                        Beta Notice · Not Yet Fully Production-Ready
                      </p>
                      <p className="mt-1">
                        This site is still under active development. Do not rely on it for live weddings yet, and please review your preview carefully before paying. All sales are final (no refunds).
                      </p>
                      <label className="mt-2.5 flex cursor-pointer items-start gap-2 text-[11px] text-[#171717]">
                        <input
                          type="checkbox"
                          checked={acceptedPolicies}
                          onChange={(e) => {
                            setAcceptedPolicies(e.target.checked);
                            if (e.target.checked) setPayError('');
                          }}
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#702C38]"
                        />
                        <span>
                          I understand this site is under development and agree to the{' '}
                          <Link
                            to="/terms"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#702C38] underline underline-offset-2"
                          >
                            Terms &amp; Conditions
                          </Link>
                          ,{' '}
                          <Link
                            to="/privacy"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#702C38] underline underline-offset-2"
                          >
                            Privacy Policy
                          </Link>
                          , and{' '}
                          <Link
                            to="/refund-policy"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#702C38] underline underline-offset-2"
                          >
                            No Refund Policy
                          </Link>
                          .
                        </span>
                      </label>
                    </div>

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
                        {(paymentStatus === 'failed' || paymentStatus === 'cancelled') && acceptedPolicies && (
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
                      disabled={paying || gatewayMode === 'loading' || !acceptedPolicies}
                      onClick={() => void handlePayNow()}
                      className="inline-flex w-full items-center justify-center gap-2 bg-[#702C38] px-5 py-3.5 text-xs font-semibold text-[#F8F4EC] hover:bg-[#521E28] disabled:cursor-not-allowed disabled:opacity-50"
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
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}
