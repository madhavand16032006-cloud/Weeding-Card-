import {
  applyPaymentCors,
  authenticateFirebaseRequest,
  createRazorpayGatewayOrder,
  getRazorpayConfig,
  readJsonBody,
  resolveServerCheckoutAmount,
  sendJson,
  type NodeApiRequest,
  type NodeApiResponse,
} from '../../_lib/razorpay.ts';
import type { PackageTierId } from '../../../src/types/index.ts';

export default async function handler(req: NodeApiRequest, res: NodeApiResponse): Promise<void> {
  if (applyPaymentCors(req, res)) return;
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const caller = await authenticateFirebaseRequest(req);
    if (!caller) {
      sendJson(res, 401, { error: 'Please sign in to start payment.' });
      return;
    }

    const razorpay = getRazorpayConfig();
    if (!razorpay.enabled) {
      sendJson(res, 503, {
        error: 'Razorpay API keys are not configured on the server yet.',
        mode: 'setup_required',
      });
      return;
    }

    const body = await readJsonBody(req);
    const invitationId =
      typeof body.invitationId === 'string' ? body.invitationId.trim().slice(0, 80) : '';
    const templateSlug =
      typeof body.templateSlug === 'string' ? body.templateSlug.trim().slice(0, 80) : '';
    const rawTier = body.packageTier;
    const packageTier: PackageTierId =
      rawTier === 'premium' || rawTier === 'luxury' || rawTier === 'custom' ? rawTier : 'basic';
    const customerName =
      typeof body.customerName === 'string' ? body.customerName.trim().slice(0, 120) : caller.name;
    const customerEmail =
      typeof body.customerEmail === 'string' ? body.customerEmail.trim().slice(0, 180) : caller.email;
    const customerPhone =
      typeof body.customerPhone === 'string' ? body.customerPhone.trim().slice(0, 30) : '';

    if (!invitationId || !templateSlug) {
      sendJson(res, 400, { error: 'Missing invitation or template details.' });
      return;
    }

    const pricing = resolveServerCheckoutAmount(templateSlug, packageTier);
    if (!pricing) {
      sendJson(res, 400, { error: 'This template is free or unavailable for payment.' });
      return;
    }

    const rpOrder = await createRazorpayGatewayOrder({
      keyId: razorpay.keyId,
      keySecret: razorpay.keySecret,
      amountInRupees: pricing.amount,
      invitationId,
      userId: caller.uid,
      templateSlug,
      templateName: pricing.templateName,
      packageTier: pricing.effectiveTier,
      customerName,
      customerEmail,
      customerPhone,
    });

    sendJson(res, 201, {
      razorpayOrderId: rpOrder.id,
      razorpayKeyId: razorpay.keyId,
      amount: rpOrder.amount,
      currency: rpOrder.currency,
      packageTier: pricing.effectiveTier,
      templateName: pricing.templateName,
      receipt: rpOrder.receipt,
    });
  } catch (err) {
    sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Failed to initialize Razorpay checkout.',
    });
  }
}
