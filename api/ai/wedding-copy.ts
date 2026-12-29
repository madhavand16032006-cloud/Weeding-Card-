import { formatGeminiError, generateWeddingCopy } from '../_lib/gemini.ts';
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
    const result = await generateWeddingCopy({
      groomName: typeof body.groomName === 'string' ? body.groomName : '',
      brideName: typeof body.brideName === 'string' ? body.brideName : '',
      groomParents: typeof body.groomParents === 'string' ? body.groomParents : '',
      brideParents: typeof body.brideParents === 'string' ? body.brideParents : '',
      weddingDate: typeof body.weddingDate === 'string' ? body.weddingDate : '',
      venueName: typeof body.venueName === 'string' ? body.venueName : '',
      language: typeof body.language === 'string' ? body.language : 'en',
      tone: typeof body.tone === 'string' ? body.tone : 'traditional',
      notes: typeof body.notes === 'string' ? body.notes : '',
    });
    sendJson(res, 200, { copy: result });
  } catch (error) {
    const mapped = formatGeminiError(error);
    sendJson(res, mapped.status, { error: mapped.message });
  }
}
