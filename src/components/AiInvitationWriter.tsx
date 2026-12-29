import { useState } from 'react';
import { Check, Copy, Loader2, Sparkles } from 'lucide-react';
import { api } from '../services/api.ts';
import type { InvitationContent, InvitationLanguage } from '../types/index.ts';

type CopyTone = 'traditional' | 'royal' | 'modern' | 'poetic';

interface AiInvitationWriterProps {
  content: InvitationContent;
  language: InvitationLanguage;
  onApply: (patch: {
    blessingLine: string;
    greetingHeading: string;
    invitationMessage: string;
    hashtag?: string;
  }) => void;
}

const TONE_OPTIONS: Array<{ id: CopyTone; label: string }> = [
  { id: 'traditional', label: 'Traditional' },
  { id: 'royal', label: 'Royal' },
  { id: 'modern', label: 'Modern' },
  { id: 'poetic', label: 'Poetic' },
];

export function AiInvitationWriter({ content, language, onApply }: AiInvitationWriterProps) {
  const [tone, setTone] = useState<CopyTone>('traditional');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [applied, setApplied] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [draft, setDraft] = useState<{
    blessingLine: string;
    greetingHeading: string;
    invitationMessage: string;
    hashtag: string;
    whatsappCaption: string;
  } | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    setApplied(false);
    try {
      const res = await api.generateAiWeddingCopy({
        groomName: content.groomName,
        brideName: content.brideName,
        groomParents: content.groomParents,
        brideParents: content.brideParents,
        weddingDate: content.weddingDate,
        venueName: content.venueName,
        language,
        tone,
        notes,
      });
      setDraft(res.copy);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate wedding wording right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!draft) return;
    onApply({
      blessingLine: draft.blessingLine,
      greetingHeading: draft.greetingHeading,
      invitationMessage: draft.invitationMessage,
      hashtag: draft.hashtag || undefined,
    });
    setApplied(true);
  };

  const handleCopyCaption = async () => {
    if (!draft?.whatsappCaption) return;
    try {
      await navigator.clipboard.writeText(draft.whatsappCaption);
      setCopiedCaption(true);
      window.setTimeout(() => setCopiedCaption(false), 1800);
    } catch {
      setCopiedCaption(false);
    }
  };

  return (
    <div className="border border-[#D8B878]/65 bg-[#F8F4EC]/75 p-3.5 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#702C38]">
            <Sparkles className="h-3.5 w-3.5" />
            AI Invitation Writer
          </p>
          <p className="mt-0.5 text-[11px] text-[#171717]/65">
            Draft blessings, invitation text &amp; WhatsApp caption in your chosen language.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {TONE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTone(opt.id)}
            className={`border px-2 py-1.5 text-[11px] font-medium transition-colors ${
              tone === opt.id
                ? 'border-[#702C38] bg-[#702C38] text-[#F8F4EC]'
                : 'border-[#171717]/15 bg-white text-[#171717]/75 hover:border-[#702C38]/50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <input
        type="text"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Optional note: e.g. temple wedding, family feast..."
        className="w-full border border-[#171717]/20 bg-white px-2.5 py-2 text-xs focus:border-[#702C38] focus:outline-none"
      />

      <button
        type="button"
        disabled={loading}
        onClick={() => void handleGenerate()}
        className="inline-flex w-full items-center justify-center gap-1.5 bg-[#171717] px-3 py-2 text-xs font-semibold text-[#F8F4EC] hover:bg-[#702C38] disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Writing wording...
          </>
        ) : (
          <>
            <Sparkles className="h-3.5 w-3.5" />
            {draft ? 'Regenerate with AI' : 'Write Wording with AI'}
          </>
        )}
      </button>

      {error && (
        <p className="border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] text-red-700" role="alert">
          {error}
        </p>
      )}

      {draft && (
        <div className="space-y-2 border border-[#171717]/12 bg-white p-3 text-xs">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#702C38]">
              Blessing
            </p>
            <p className="mt-0.5 text-[#171717]">{draft.blessingLine}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#702C38]">
              Invitation Message
            </p>
            <p className="mt-0.5 leading-relaxed text-[#171717]/80">{draft.invitationMessage}</p>
          </div>
          {draft.hashtag && (
            <p className="font-mono text-[11px] font-medium text-[#702C38]">{draft.hashtag}</p>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleApply}
              className="inline-flex flex-1 items-center justify-center gap-1 bg-[#702C38] px-3 py-1.5 text-[11px] font-semibold text-[#F8F4EC] hover:bg-[#521E28]"
            >
              {applied ? (
                <>
                  <Check className="h-3 w-3" />
                  Applied
                </>
              ) : (
                'Apply to Card'
              )}
            </button>
            <button
              type="button"
              onClick={() => void handleCopyCaption()}
              className="inline-flex items-center justify-center gap-1 border border-[#171717]/20 px-3 py-1.5 text-[11px] font-medium text-[#171717] hover:border-[#171717]"
            >
              {copiedCaption ? <Check className="h-3 w-3 text-[#2A5842]" /> : <Copy className="h-3 w-3" />}
              {copiedCaption ? 'Copied' : 'WhatsApp Caption'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
