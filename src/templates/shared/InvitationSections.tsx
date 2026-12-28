import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Copy, ExternalLink, MapPin, MessageCircle, Volume2, VolumeX } from 'lucide-react';
import { getLocaleStrings } from '../../config/i18n.ts';
import { api } from '../../services/api.ts';
import type { InvitationContent, InvitationLanguage, InvitationThemeConfig } from '../../types/index.ts';
import {
  buildWhatsappShareUrl,
  getTimeRemaining,
  safeExternalHref,
} from '../../utils/format.ts';
import { getPublicInvitationUrl } from '../../utils/shareUrl.ts';

export function SafeReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      initial={{ opacity: 0.92, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function CountdownBlock({
  weddingDate,
  language,
  accent,
  textColor,
  surfaceBorder,
  headingClass,
}: {
  weddingDate: string;
  language: InvitationLanguage;
  accent: string;
  textColor: string;
  surfaceBorder?: string;
  headingClass: string;
}) {
  const t = getLocaleStrings(language);
  const [remaining, setRemaining] = useState(() => getTimeRemaining(weddingDate));

  useEffect(() => {
    setRemaining(getTimeRemaining(weddingDate));
    const timer = window.setInterval(() => {
      setRemaining(getTimeRemaining(weddingDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [weddingDate]);

  const items = [
    { label: t.days, value: remaining.days },
    { label: t.hours, value: remaining.hours },
    { label: t.minutes, value: remaining.minutes },
    { label: t.seconds, value: remaining.seconds },
  ];

  return (
    <div className="text-center">
      <p
        className="text-xs tracking-[0.2em] uppercase opacity-80"
        style={{ color: accent }}
      >
        {remaining.isPast ? t.saveTheDate : t.countingDown}
      </p>
      <div className="mx-auto mt-6 grid max-w-lg grid-cols-4 gap-3 sm:gap-5">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex flex-col items-center py-4 px-2 border"
            style={{ borderColor: surfaceBorder || `${accent}44` }}
          >
            <span
              className={`${headingClass} tabular-nums text-3xl font-semibold sm:text-4xl`}
              style={{ color: textColor }}
            >
              {String(item.value).padStart(2, '0')}
            </span>
            <span
              className="mt-1 text-[11px] tracking-[0.16em] uppercase opacity-75"
              style={{ color: accent }}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RsvpBlock({
  content,
  language,
  theme,
  invitationSlug,
  mode,
  headingClass,
  onRsvpSubmitted,
}: {
  content: InvitationContent;
  language: InvitationLanguage;
  theme: InvitationThemeConfig;
  invitationSlug?: string;
  mode: 'live' | 'preview' | 'editor';
  headingClass: string;
  onRsvpSubmitted?: (guestName: string) => void;
}) {
  const t = getLocaleStrings(language);
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [attendanceStatus, setAttendanceStatus] = useState<'attending' | 'declined' | 'pending'>('attending');
  const [guestCount, setGuestCount] = useState(2);
  const [dietaryPreferences, setDietaryPreferences] = useState('');
  const [message, setMessage] = useState('');
  const [eventResponses, setEventResponses] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const ev of content.events) init[ev.id] = true;
    return init;
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const isLight = (() => {
    const hex = theme.backgroundColor.replace('#', '');
    if (hex.length !== 6) return false;
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 > 145;
  })();

  const inputClass =
    'w-full border bg-transparent px-4 py-3 text-sm transition-colors focus:outline-none';
  const inputStyle = {
    borderColor: `${theme.accentColor}55`,
    color: theme.textColor,
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (guestName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (mode !== 'live' || !invitationSlug) {
      setSubmitted(true);
      onRsvpSubmitted?.(guestName.trim());
      return;
    }

    setSubmitting(true);
    try {
      await api.submitRsvp(invitationSlug, {
        guestName: guestName.trim(),
        phone: phone.trim() || undefined,
        attendanceStatus,
        guestCount: attendanceStatus === 'declined' ? 1 : guestCount,
        eventResponses,
        dietaryPreferences: dietaryPreferences.trim() || undefined,
        message: message.trim() || undefined,
      });
      setSubmitted(true);
      onRsvpSubmitted?.(guestName.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send your RSVP right now.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        className="mx-auto max-w-lg border p-8 text-center"
        style={{ borderColor: `${theme.accentColor}66` }}
      >
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
          style={{ backgroundColor: `${theme.accentColor}26`, color: theme.accentColor }}
        >
          <Check className="h-6 w-6" />
        </div>
        <h3 className={`${headingClass} mt-4 text-3xl font-medium`} style={{ color: theme.textColor }}>
          {guestName}
        </h3>
        <p className="mt-2 text-sm opacity-80" style={{ color: theme.textColor }}>
          {t.rsvpThankYou}
        </p>
        {mode !== 'live' && (
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mt-5 text-xs underline underline-offset-4 opacity-70 hover:opacity-100"
            style={{ color: theme.accentColor }}
          >
            Preview form again
          </button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-5 text-left">
      <div className="text-center">
        <h3 className={`${headingClass} text-3xl font-medium sm:text-4xl`} style={{ color: theme.textColor }}>
          {t.rsvpHeading}
        </h3>
        <p className="mt-2 text-sm opacity-75" style={{ color: theme.textColor }}>
          {t.rsvpSubcopy}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs opacity-80" style={{ color: theme.textColor }}>
            {t.guestName} *
          </label>
          <input
            type="text"
            required
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
            style={inputStyle}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs opacity-80" style={{ color: theme.textColor }}>
            {t.phoneOptional}
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98400 00000"
            className={inputClass}
            style={inputStyle}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {([
          { value: 'attending', label: t.attending },
          { value: 'pending', label: t.maybe },
          { value: 'declined', label: t.declined },
        ] as const).map((opt) => {
          const active = attendanceStatus === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setAttendanceStatus(opt.value)}
              className="border px-3 py-2.5 text-xs font-medium transition-colors"
              style={{
                borderColor: active ? theme.accentColor : `${theme.accentColor}44`,
                backgroundColor: active ? theme.accentColor : 'transparent',
                color: active ? (isLight ? '#FFFFFF' : '#171717') : theme.textColor,
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {attendanceStatus !== 'declined' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs opacity-80" style={{ color: theme.textColor }}>
              {t.guestCount}
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={guestCount}
              onChange={(e) => setGuestCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
              className={`${inputClass} tabular-nums`}
              style={inputStyle}
            />
          </div>
          {content.askDietary && (
            <div>
              <label className="mb-1.5 block text-xs opacity-80" style={{ color: theme.textColor }}>
                {t.dietaryLabel}
              </label>
              <input
                type="text"
                value={dietaryPreferences}
                onChange={(e) => setDietaryPreferences(e.target.value)}
                placeholder="Vegetarian, Jain, etc."
                className={inputClass}
                style={inputStyle}
              />
            </div>
          )}
        </div>
      )}

      {attendanceStatus !== 'declined' && content.events.length > 0 && (
        <div>
          <span className="mb-2 block text-xs opacity-80" style={{ color: theme.textColor }}>
            Events attending
          </span>
          <div className="flex flex-wrap gap-3">
            {content.events.map((ev) => {
              const checked = eventResponses[ev.id] !== false;
              return (
                <label
                  key={ev.id}
                  className="inline-flex cursor-pointer items-center gap-2 border px-3 py-2 text-xs"
                  style={{ borderColor: `${theme.accentColor}44`, color: theme.textColor }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setEventResponses((prev) => ({ ...prev, [ev.id]: e.target.checked }))
                    }
                    className="accent-current"
                  />
                  <span>{ev.title}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-xs opacity-80" style={{ color: theme.textColor }}>
          {t.wishesHeading}
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t.wishesPlaceholder}
          className={inputClass}
          style={inputStyle}
        />
      </div>

      {error && (
        <p className="text-xs font-medium text-red-500" role="alert">
          {error}
        </p>
      )}

      <div className="text-center">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-w-[200px] items-center justify-center px-8 py-3.5 text-xs font-semibold tracking-[0.16em] uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{
            backgroundColor: theme.accentColor,
            color: isLight ? '#FFFFFF' : '#171717',
          }}
        >
          {submitting ? 'Sending...' : t.submitRsvp}
        </button>
      </div>
    </form>
  );
}

export function MusicToggle({
  musicUrl,
  language,
  accent,
  bg,
}: {
  musicUrl?: string;
  language: InvitationLanguage;
  accent: string;
  bg: string;
}) {
  const t = getLocaleStrings(language);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const safeUrl = safeExternalHref(musicUrl);
  if (!safeUrl) return null;

  const toggle = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      try {
        await el.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <audio ref={audioRef} src={safeUrl} loop preload="none" />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? t.musicPause : t.musicPlay}
        className="flex h-11 w-11 items-center justify-center rounded-full border shadow-lg transition-transform hover:scale-105"
        style={{ backgroundColor: bg, borderColor: accent, color: accent }}
      >
        {playing ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function ShareStrip({
  slug,
  content,
  language,
  accent,
  textColor,
}: {
  slug?: string;
  content: InvitationContent;
  language: InvitationLanguage;
  accent: string;
  textColor: string;
}) {
  const t = getLocaleStrings(language);
  const [copied, setCopied] = useState(false);
  const shareUrl = slug
    ? getPublicInvitationUrl(slug)
    : typeof window !== 'undefined'
    ? window.location.href
    : '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const whatsappUrl = buildWhatsappShareUrl(
    shareUrl,
    content.brideName,
    content.groomName,
    content.weddingDate
  );

  return (
    <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 border px-4 py-2 text-xs font-medium transition-opacity hover:opacity-80"
        style={{ borderColor: `${accent}66`, color: textColor }}
      >
        <MessageCircle className="h-3.5 w-3.5" style={{ color: accent }} />
        {t.shareWhatsapp}
      </a>
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center gap-2 border px-4 py-2 text-xs font-medium transition-opacity hover:opacity-80"
        style={{ borderColor: `${accent}66`, color: textColor }}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5" style={{ color: accent }} />
        ) : (
          <Copy className="h-3.5 w-3.5" style={{ color: accent }} />
        )}
        {copied ? 'Link Copied' : t.copyLink}
      </button>
    </div>
  );
}

export function VenueMapLink({
  url,
  label,
  accent,
  textColor,
}: {
  url?: string;
  label: string;
  accent: string;
  textColor: string;
}) {
  const safe = safeExternalHref(url);
  if (!safe) return null;
  return (
    <a
      href={safe}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-4 inline-flex items-center gap-2 border px-5 py-2.5 text-xs font-medium tracking-wider uppercase transition-opacity hover:opacity-85"
      style={{ borderColor: accent, color: textColor }}
    >
      <MapPin className="h-3.5 w-3.5" style={{ color: accent }} />
      {label}
      <ExternalLink className="h-3 w-3 opacity-60" />
    </a>
  );
}
