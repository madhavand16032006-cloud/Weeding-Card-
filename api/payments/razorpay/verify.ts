import {
  applyPaymentCors,
  authenticateFirebaseRequest,
  getRazorpayConfig,
  readJsonBody,
  sendJson,
  signPaymentUnlockToken,
  verifyRazorpayPaymentWithGateway,
  type NodeApiRequest,
  type NodeApiResponse,
} from '../../_lib/razorpay.ts';

export default async function handler(req: NodeApiRequest, res: NodeApiResponse): Promise<void> {
  if (applyPaymentCors(req, res)) return;
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const caller = await authenticateFirebaseRequest(req);
    if (!caller) {
      sendJson(res, 401, { error: 'Please sign in to verify payment.' });
      return;
    }

    const razorpay = getRazorpayConfig();
    if (!razorpay.enabled) {
      sendJson(res, 503, { error: 'Razorpay keys are not configured on the server.' });
      return;
    }

    const body = await readJsonBody(req);
    const razorpayOrderId =
      typeof body.razorpayOrderId === 'string' ? body.razorpayOrderId.trim() : '';
    const razorpayPaymentId =
      typeof body.razorpayPaymentId === 'string' ? body.razorpayPaymentId.trim() : '';
    const razorpaySignature =
      typeof body.razorpaySignature === 'string' ? body.razorpaySignature.trim() : '';
    const invitationId =
      typeof body.invitationId === 'string' ? body.invitationId.trim().slice(0, 80) : '';

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      sendJson(res, 400, { error: 'Incomplete Razorpay payment verification details.' });
      return;
    }

    const result = await verifyRazorpayPaymentWithGateway({
      keyId: razorpay.keyId,
      keySecret: razorpay.keySecret,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      expectedUserId: caller.uid,
      expectedInvitationId: invitationId || undefined,
    });

    if (!result.verified) {
      sendJson(res, result.statusCode || 400, { error: result.error || 'Payment verification failed.' });
      return;
    }

    const resolvedInvitationId = result.invitationId || invitationId;
    const unlockToken = resolvedInvitationId
      ? signPaymentUnlockToken(
          {
            uid: caller.uid,
            invitationId: resolvedInvitationId,
            gatewayOrderId: result.gatewayOrderId,
            gatewayPaymentId: result.gatewayPaymentId,
            amount: result.amount,
            method: result.method,
          },
          razorpay.keySecret
        )
      : undefined;

    sendJson(res, 200, {
      verified: true,
      gatewayOrderId: result.gatewayOrderId,
      gatewayPaymentId: result.gatewayPaymentId,
      invitationId: resolvedInvitationId || undefined,
      amount: result.amount,
      currency: result.currency,
      method: result.method,
      paymentStatus: result.paymentStatus,
      unlockToken,
    });
  } catch {
    sendJson(res, 500, { error: 'Payment verification failed.' });
  }
}
