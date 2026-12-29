import {
  applyPaymentCors,
  authenticateFirebaseRequest,
  getRazorpayConfig,
  readJsonBody,
  sendJson,
  verifyPaymentUnlockToken,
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
      sendJson(res, 401, { error: 'Please sign in to check payment status.' });
      return;
    }

    const razorpay = getRazorpayConfig();
    if (!razorpay.enabled) {
      sendJson(res, 200, { unlocked: false });
      return;
    }

    const body = await readJsonBody(req);
    const invitationId =
      typeof body.invitationId === 'string' ? body.invitationId.trim().slice(0, 80) : '';
    const unlockToken = typeof body.unlockToken === 'string' ? body.unlockToken.trim() : '';

    if (!invitationId || !unlockToken) {
      sendJson(res, 200, { unlocked: false });
      return;
    }

    const claims = verifyPaymentUnlockToken(unlockToken, razorpay.keySecret);
    if (!claims || claims.uid !== caller.uid || claims.invitationId !== invitationId) {
      sendJson(res, 200, { unlocked: false });
      return;
    }

    sendJson(res, 200, {
      unlocked: true,
      gatewayOrderId: claims.gatewayOrderId,
      gatewayPaymentId: claims.gatewayPaymentId,
      amount: claims.amount,
      method: claims.method,
    });
  } catch {
    sendJson(res, 500, { error: 'Unable to verify payment unlock status.' });
  }
}
