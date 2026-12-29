import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { Loader2, Send, Sparkles, X } from 'lucide-react';
import { api } from '../services/api.ts';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const STARTER_QUESTIONS = [
  'Which templates are free?',
  'How do I pay and get my QR?',
  'Do you support Tamil invitations?',
];

const HIDDEN_PREFIXES = ['/invite/', '/templates/', '/editor/', '/admin'];

export function AiHelpWidget() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! Have a doubt about templates, pricing, Tamil wording, Direct UPI / Razorpay payment, or your Link & QR code? Ask me anytime.',
    },
  ]);

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const hidden = HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  if (hidden) return null;

  const sendQuestion = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setError('');
    setSending(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== 'welcome')
        .map(({ role, text }) => ({ role, text }));
      const res = await api.askAiAssistant(apiMessages);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach AI Help right now. Please email omtecho.tech@gmail.com.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end print:hidden sm:bottom-5 sm:right-5">
      {open && (
        <div className="ai-gold-border ai-gold-border-panel mb-3 w-[min(360px,calc(100vw-2rem))] shadow-[0_18px_40px_-10px_rgba(23,23,23,0.45),0_0_24px_-4px_rgba(216,184,120,0.45)]">
          <section
            aria-label="Omtecho AI Help"
            className="relative z-[1] flex max-h-[min(500px,calc(100dvh-6rem))] w-full flex-col overflow-hidden bg-[#F8F4EC]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[#D8B878]/45 bg-[#702C38] px-4 py-3 text-[#F8F4EC]">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 font-editorial text-xl font-medium leading-none">
                <Sparkles className="h-4 w-4 text-[#D8B878]" />
                Omtecho AI Help
              </p>
              <p className="mt-1 text-[10px] tracking-[0.14em] uppercase text-[#F8F4EC]/75">
                Instant Wedding Card Support
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Help"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-white/25 text-[#F8F4EC] transition-colors hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="flex-1 space-y-3 overflow-y-auto omtecho-scroll bg-[#FCF9F3] p-4"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#702C38] text-[#F8F4EC]'
                      : 'border border-[#171717]/12 bg-white text-[#171717]'
                  }`}
                >
                  {msg.role === 'assistant'
                    ? msg.text.replace(/\*\*/g, '').replace(/`/g, '')
                    : msg.text}
                </div>
              </div>
            ))}

            {messages.length === 1 && !sending && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/50">
                  Quick questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendQuestion(q)}
                      className="border border-[#702C38]/30 bg-white px-2.5 py-1.5 text-left text-[11px] font-medium text-[#702C38] transition-colors hover:border-[#702C38] hover:bg-[#702C38]/5"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 border border-[#171717]/12 bg-white px-3.5 py-2.5 text-xs text-[#171717]/70">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#702C38]" />
                  Replying...
                </div>
              </div>
            )}

            {error && (
              <p
                className="border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700"
                role="alert"
              >
                {error}
              </p>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#171717]/12 bg-white p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask any doubt in English or Tamil..."
              className="min-w-0 flex-1 border border-[#171717]/15 bg-[#F8F4EC]/50 px-3 py-2 text-xs text-[#171717] focus:border-[#702C38] focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send question"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center bg-[#702C38] text-[#F8F4EC] transition-colors hover:bg-[#521E28] disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
          </section>
        </div>
      )}

      <div
        className={`ai-gold-border transition-transform duration-300 ${
          open ? 'shadow-lg' : 'ai-help-float'
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? 'Close AI Help' : 'Ask AI Help'}
          className="ai-gold-sheen inline-flex items-center gap-2 bg-[#702C38] px-4 py-2.5 text-xs font-semibold text-[#F8F4EC] transition-colors hover:bg-[#521E28]"
        >
          {open ? (
            <X className="h-4 w-4 text-[#F5DFA2]" />
          ) : (
            <Sparkles className="h-4 w-4 text-[#F5DFA2]" />
          )}
          <span>{open ? 'Close Help' : 'AI Help'}</span>
        </button>
      </div>
    </div>
  );
}
