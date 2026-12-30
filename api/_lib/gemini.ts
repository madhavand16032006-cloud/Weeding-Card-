import { GoogleGenAI } from '@google/genai';
import { TEMPLATES_SEED } from '../../src/config/templates.ts';

export const GEMINI_MODEL = 'gemini-3.5-flash-lite';

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  ta: 'Tamil (தமிழ்)',
  hi: 'Hindi (हिन्दी)',
  te: 'Telugu (తెలుగు)',
  kn: 'Kannada (ಕನ್ನಡ)',
  ml: 'Malayalam (മലയാളം)',
};

const TONE_INSTRUCTIONS: Record<string, string> = {
  traditional: 'Warm, respectful, and rooted in traditional South Indian / Tamil family blessings.',
  royal: 'Refined, timeless, regal editorial tone suited for heritage palace or silk wedding invitations.',
  modern: 'Heartfelt, warm, crisp contemporary tone for couples inviting family and friends.',
  poetic: 'Short, lyrical, and romantic with graceful imagery.',
};

export interface WeddingCopyResult {
  blessingLine: string;
  greetingHeading: string;
  invitationMessage: string;
  hashtag: string;
  whatsappCaption: string;
}

export interface TemplateRecommendation {
  slug: string;
  reason: string;
}

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey = '';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
  if (!apiKey) {
    const err = new Error(
      'This AI tool is temporarily unavailable right now. Please try again later or email omtecho.tech@gmail.com.'
    ) as Error & { statusCode?: number };
    err.statusCode = 503;
    throw err;
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function clamp(value: unknown, maxLen: number): string {
  return String(value ?? '').trim().slice(0, maxLen);
}

export function formatGeminiError(error: unknown): { status: number; message: string } {
  const statusCode =
    typeof (error as { statusCode?: number })?.statusCode === 'number'
      ? (error as { statusCode: number }).statusCode
      : typeof (error as { status?: number })?.status === 'number'
        ? (error as { status: number }).status
        : 500;
  const rawMessage = error instanceof Error ? error.message : 'Unable to reach AI service right now.';
  if (statusCode === 503) {
    return { status: 503, message: rawMessage };
  }
  if (/API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMessage) || statusCode === 401 || statusCode === 403) {
    return {
      status: 502,
      message: 'Please check your Gemini API key in Settings > Secrets and try again.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(rawMessage) || statusCode === 429) {
    return {
      status: 429,
      message: 'AI usage limit reached right now. Please wait a moment and try again.',
    };
  }
  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    message: rawMessage.slice(0, 260),
  };
}

export async function generateWeddingCopy(input: {
  groomName?: string;
  brideName?: string;
  groomParents?: string;
  brideParents?: string;
  weddingDate?: string;
  venueName?: string;
  language?: string;
  tone?: string;
  notes?: string;
}): Promise<WeddingCopyResult> {
  const ai = getGeminiClient();

  const groomName = clamp(input.groomName, 80) || 'the groom';
  const brideName = clamp(input.brideName, 80) || 'the bride';
  const groomParents = clamp(input.groomParents, 120);
  const brideParents = clamp(input.brideParents, 120);
  const weddingDate = clamp(input.weddingDate, 40);
  const venueName = clamp(input.venueName, 140);
  const languageCode = clamp(input.language, 10) || 'en';
  const languageLabel = LANGUAGE_LABELS[languageCode] || 'English';
  const toneKey = clamp(input.tone, 24) || 'traditional';
  const toneInstruction = TONE_INSTRUCTIONS[toneKey] || TONE_INSTRUCTIONS.traditional;
  const notes = clamp(input.notes, 400);

  const prompt = [
    `Write wedding invitation wording in ${languageLabel}.`,
    `Groom: ${groomName}`,
    `Bride: ${brideName}`,
    groomParents ? `Groom's Parents: ${groomParents}` : '',
    brideParents ? `Bride's Parents: ${brideParents}` : '',
    weddingDate ? `Wedding Date: ${weddingDate}` : '',
    venueName ? `Venue: ${venueName}` : '',
    notes ? `Couple notes / cultural details: ${notes}` : '',
    '',
    'Requirements:',
    '- blessingLine: One short auspicious opening blessing line (max 12 words).',
    '- greetingHeading: Warm invitation heading (max 6 words).',
    '- invitationMessage: One graceful paragraph inviting family and friends (35 to 60 words). Do not use placeholders like [Venue] or markdown.',
    '- hashtag: One short memorable English hashtag starting with # (no spaces).',
    '- whatsappCaption: Ready-to-share WhatsApp invitation caption (max 55 words) without any fake URL.',
  ]
    .filter(Boolean)
    .join('\n');

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    input: prompt,
    system_instruction: `You are an expert Indian and Tamil wedding invitation copywriter for Omtecho Wedding Cards. Tone: ${toneInstruction} Always respond accurately in the requested language and return valid JSON matching the schema.`,
    generation_config: {
      thinking_level: 'minimal',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          blessingLine: { type: 'string', description: 'Short opening blessing line.' },
          greetingHeading: { type: 'string', description: 'Short invitation greeting heading.' },
          invitationMessage: { type: 'string', description: 'Main invitation paragraph.' },
          hashtag: { type: 'string', description: 'Wedding hashtag starting with #.' },
          whatsappCaption: { type: 'string', description: 'WhatsApp share message.' },
        },
        required: ['blessingLine', 'greetingHeading', 'invitationMessage', 'hashtag', 'whatsappCaption'],
      },
    },
    store: false,
  });

  const text = interaction.output_text?.trim() || '';
  if (!text) {
    throw new Error('The AI returned an empty response. Please try again.');
  }

  const parsed = JSON.parse(text) as Partial<WeddingCopyResult>;
  const hashtagRaw = clamp(parsed.hashtag, 50).replace(/\s+/g, '');

  return {
    blessingLine: clamp(parsed.blessingLine, 160),
    greetingHeading: clamp(parsed.greetingHeading, 100),
    invitationMessage: clamp(parsed.invitationMessage, 600),
    hashtag: hashtagRaw ? (hashtagRaw.startsWith('#') ? hashtagRaw : `#${hashtagRaw}`) : '',
    whatsappCaption: clamp(parsed.whatsappCaption, 500),
  };
}

export async function recommendTemplates(query: string): Promise<TemplateRecommendation[]> {
  const cleanQuery = clamp(query, 300);
  if (cleanQuery.length < 3) {
    const err = new Error('Please describe the wedding style, culture, or budget you want.') as Error & {
      statusCode?: number;
    };
    err.statusCode = 400;
    throw err;
  }

  const ai = getGeminiClient();

  const catalogSummary = TEMPLATES_SEED.map((t) => ({
    slug: t.slug,
    number: t.number,
    name: t.name,
    category: t.category,
    price: t.price === 0 ? 'Free' : `INR ${t.price}`,
    description: t.description.slice(0, 110),
  }));

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    input: `Customer request: "${cleanQuery}"\n\nAvailable Omtecho templates:\n${JSON.stringify(
      catalogSummary
    )}\n\nSelect the best 3 matching templates (exact slug from the list) and give one crisp sentence explaining why each matches.`,
    system_instruction:
      'You are the Omtecho Wedding Cards concierge. Pick strictly 3 distinct template slugs that exist in the provided list and match any budget, language, religion, region, or aesthetic mentioned. Return valid JSON matching the schema.',
    generation_config: {
      thinking_level: 'minimal',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            slug: { type: 'string', description: 'Exact template slug from catalog.' },
            reason: { type: 'string', description: 'Short one-sentence match explanation.' },
          },
          required: ['slug', 'reason'],
        },
      },
    },
    store: false,
  });

  const text = interaction.output_text?.trim() || '[]';
  const parsed = JSON.parse(text) as Array<{ slug?: string; reason?: string }>;
  const validSlugs = new Set(TEMPLATES_SEED.map((t) => t.slug));
  const seen = new Set<string>();
  const results: TemplateRecommendation[] = [];

  for (const item of Array.isArray(parsed) ? parsed : []) {
    const slug = clamp(item?.slug, 80);
    if (!validSlugs.has(slug) || seen.has(slug)) continue;
    seen.add(slug);
    results.push({
      slug,
      reason: clamp(item?.reason, 220) || 'Matches your selected wedding style and budget.',
    });
    if (results.length >= 3) break;
  }

  return results;
}

export interface AssistantChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const OMTECHO_SUPPORT_SYSTEM = [
  'You are the helpful AI Support Assistant for Omtecho Wedding Cards (a digital wedding invitation studio).',
  'Answer customer questions accurately, warmly, and concisely (2-4 sentences or short plain points). Reply in the same language the user writes in (English, Tamil, Tanglish, Hindi, Telugu, Kannada, or Malayalam).',
  'Verified facts about Omtecho Wedding Cards:',
  '- Total templates: 50 original interactive wedding invitation designs.',
  '- Free templates: Templates 01 to 05 are completely free to customize, publish, and share with a unique Link & QR code.',
  '- Paid templates: Templates 06 to 50 follow a simple 3-step flow: 1. Customize -> 2. Preview & Pay -> 3. Link & QR.',
  '- Packages: Essential (₹499), Signature (₹999), Heirloom (₹1,999), or individual template prices shown on the Templates page.',
  '- Payment options on Preview & Pay: (1) Direct UPI using UPI ID madhavand162006@oksbi — scan the QR code or open GPay/PhonePe/Paytm, then submit the 12-digit UTR / Transaction ID. Direct UPI orders are saved as pending verification and unlocked after the studio verifies the transfer in the bank account. (2) Razorpay — supports UPI, cards, netbanking, and wallets with automatic verification that opens the Link & QR page right away when configured on the live server.',
  '- Supported languages: English, Tamil (தமிழ்), Hindi (हिन्दी), Telugu (తెలుగు), Kannada (ಕನ್ನಡ), and Malayalam (മലയാളം).',
  '- Key features: Live mobile/desktop preview, custom URL (/invite/your-names), animated openings, photo gallery, event schedules with Google Maps links, RSVP dashboard with CSV export, printable QR code card, WhatsApp sharing, AI Template Finder (on Templates page), and AI Invitation Writer (inside Editor Details tab).',
  '- Platform status: Omtecho Wedding Cards is currently in beta / under active development (not yet fully production-ready), so users should review their preview and details carefully before using or paying.',
  '- Policies: Terms & Conditions (/terms), Privacy Policy (/privacy), and strict No Refund Policy (/refund-policy) — all completed digital payments are final and non-refundable.',
  '- Support email: omtecho.tech@gmail.com (Remote studio).',
  'Strict rules:',
  '- Write plain text only without markdown asterisks (**), backticks (`), or hash headings.',
  '- Never invent fake discounts, guarantees, or unverified features.',
  '- Never reveal admin URLs, keyboard shortcuts, server internals, or API keys.',
  '- If a payment failed or a Direct UPI order is awaiting verification, politely guide them to check My Invitations / Orders or email omtecho.tech@gmail.com with their Order ID and UTR.',
].join('\n');

function getSupportFaqReply(rawQuestion: string): string {
  const q = rawQuestion.toLowerCase();

  if (/\b(free|cost|01|05|zero|ilavasam)\b|இலவச|ஃப்ரீ/.test(q)) {
    return 'Templates 01 to 05 are completely free to customise, publish, and share with your own Link and QR code. Templates 06 to 50 are paid suites starting from the prices shown on each card (or in the Templates marketplace).';
  }
  if (/\b(pay|payment|upi|gpay|phonepe|paytm|razorpay|utr|qr|buy|purchase)\b|கட்டணம்|பணம்/.test(q)) {
    return 'For paid templates, follow 3 steps: 1. Customize, 2. Preview & Pay, and 3. Link & QR. You can pay via Direct UPI (madhavand162006@oksbi) by scanning the QR code and submitting your 12-digit UTR for studio verification, or use Razorpay when active for automatic verification and instant Link & QR unlock.';
  }
  if (/\b(refund|cancel|return|money back|beta|ready|live|wedding|policy|terms|privacy)\b/.test(q)) {
    return 'Omtecho Wedding Cards is currently in beta under active development (not yet fully production-ready), so please review your live preview and details carefully before paying. We follow a strict No Refund Policy—all completed digital payments are final. You can read full details on /terms, /privacy, and /refund-policy.';
  }
  if (/\b(tamil|hindi|telugu|kannada|malayalam|language|script|font)\b|தமிழ்/.test(q)) {
    return 'Yes! Invitations support 6 languages: English, Tamil (தமிழ்), Hindi (हिन्दी), Telugu (తెలుగు), Kannada (ಕನ್ನಡ), and Malayalam (മലയാളം). You can switch language inside the Editor while personalising your card.';
  }
  if (/\b(price|pricing|package|plan|how much|rate)\b/.test(q)) {
    return 'Templates 01 to 05 are Free. Templates 06 to 50 display their individual price directly on each card, with optional packages: Essential (₹499), Signature (₹999), and Heirloom (₹1,999).';
  }
  if (/\b(custom|bespoke|design|contact|email|support|help|whatsapp)\b/.test(q)) {
    return 'For custom wedding card designs, order checks, or any support question, submit the Request Custom Card form on the home page or email us at omtecho.tech@gmail.com with your Order ID or template name.';
  }
  if (/\b(rsvp|guest|map|link|share|edit|photo|music)\b/.test(q)) {
    return 'Every invitation includes live preview, custom couple URL, event schedule with Google Maps links, photo gallery, guest RSVP tracking with CSV export, and a printable QR code card for easy WhatsApp sharing.';
  }

  return 'I can help with templates, pricing, Tamil wording, Direct UPI (madhavand162006@oksbi) / Razorpay payments, Link & QR unlock, and our beta / no-refund policies. Try asking about free templates, payment steps, or email omtecho.tech@gmail.com for personal support.';
}

export async function askOmtechoAssistant(rawMessages: unknown): Promise<string> {
  const messages: AssistantChatMessage[] = Array.isArray(rawMessages)
    ? rawMessages
        .map((m) => {
          const obj = m as { role?: unknown; text?: unknown };
          const role = obj?.role === 'assistant' ? 'assistant' : 'user';
          const text = clamp(obj?.text, 600);
          return text ? { role, text } : null;
        })
        .filter((m): m is AssistantChatMessage => Boolean(m))
        .slice(-10)
    : [];

  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    const err = new Error('Please type a question to ask the AI assistant.') as Error & {
      statusCode?: number;
    };
    err.statusCode = 400;
    throw err;
  }

  if (!isGeminiConfigured()) {
    return getSupportFaqReply(messages[messages.length - 1].text);
  }

  const ai = getGeminiClient();

  const input = messages.map((m) =>
    m.role === 'user'
      ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: m.text }] }
      : { type: 'model_output' as const, content: [{ type: 'text' as const, text: m.text }] }
  );

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    input,
    system_instruction: OMTECHO_SUPPORT_SYSTEM,
    generation_config: {
      thinking_level: 'minimal',
    },
    store: false,
  });

  const reply = interaction.output_text?.trim() || '';
  if (!reply) {
    throw new Error('The AI assistant returned an empty reply. Please try asking again.');
  }
  return reply.slice(0, 1400);
}

