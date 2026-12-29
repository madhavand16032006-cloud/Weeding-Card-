import {
  applyPaymentCors,
  getRazorpayConfig,
  readRawBody,
  sendJson,
  verifyHmacSignature,
  type NodeApiRequest,
  type NodeApiResponse,
} from '../../_lib/razorpay.ts';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: NodeApiRequest, res: NodeApiResponse): Promise<void> {
  if (applyPaymentCors(req, res)) return;
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const { webhookSecret } = getRazorpayConfig();
    if (!webhookSecret) {
      sendJson(res, 503, { error: 'RAZORPAY_WEBHOOK_SECRET is not configured.' });
      return;
    }

    const signature = String(req.headers['x-razorpay-signature'] || '');
    const rawBody = await readRawBody(req);
    if (!verifyHmacSignature(rawBody, signature, webhookSecret)) {
      sendJson(res, 400, { error: 'Invalid webhook signature.' });
      return;
    }

    const event = JSON.parse(rawBody.toString('utf8')) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            status?: string;
          };
        };
      };
    };

    const allowedEvents = new Set([
      'payment.captured',
      'payment.authorized',
      'payment.failed',
      'order.paid',
      'refund.processed',
    ]);

    const eventName = typeof event.event === 'string' ? event.event : '';
    const paymentEntity = event.payload?.payment?.entity;

    sendJson(res, 200, {
      received: true,
      event: allowedEvents.has(eventName) ? eventName : 'ignored',
      orderId: typeof paymentEntity?.order_id === 'string' ? paymentEntity.order_id : undefined,
      paymentId: typeof paymentEntity?.id === 'string' ? paymentEntity.id : undefined,
    });
  } catch {
    sendJson(res, 500, { error: 'Webhook processing error.' });
  }
}
