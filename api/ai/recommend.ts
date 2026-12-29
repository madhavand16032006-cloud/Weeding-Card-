import { formatGeminiError, recommendTemplates } from '../_lib/gemini.ts';
import {
  applyPaymentCors,
  readJsonBody,
  sendJson,
  type NodeApiRequest,
  type NodeApiResponse,
} from '../_lib/razorpay.ts';

export default async function handler(req: NodeApiRequest, res: NodeApiResponse) {
  if (applyPaymentCors(req, res)) return;
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const query = typeof body.query === 'string' ? body.query : '';
    const recommendations = await recommendTemplates(query);
    sendJson(res, 200, { recommendations });
  } catch (error) {
    const mapped = formatGeminiError(error);
    sendJson(res, mapped.status, { error: mapped.message });
  }
}
