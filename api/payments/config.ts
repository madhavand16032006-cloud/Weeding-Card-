import {
  applyPaymentCors,
  getRazorpayConfig,
  sendJson,
  type NodeApiRequest,
  type NodeApiResponse,
} from '../_lib/razorpay.ts';

export default function handler(req: NodeApiRequest, res: NodeApiResponse): void {
  if (applyPaymentCors(req, res)) return;
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const razorpay = getRazorpayConfig();
  sendJson(res, 200, {
    enabled: razorpay.enabled,
    mode: razorpay.enabled ? 'razorpay' : 'setup_required',
    keyId: razorpay.enabled ? razorpay.keyId : undefined,
    webhookConfigured: Boolean(razorpay.webhookSecret),
    methods: ['upi', 'card', 'netbanking', 'wallet'],
  });
}
