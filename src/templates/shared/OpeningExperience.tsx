import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { getLocaleStrings } from '../../config/i18n.ts';
import type { InvitationLanguage, InvitationThemeConfig, TemplateConfig } from '../../types/index.ts';
import { formatReadableDate, getHeadingFontClass } from '../../utils/format.ts';

interface OpeningExperienceProps {
  isOpen: boolean;
  onOpen: () => void;
  style: TemplateConfig['openingStyle'];
  monogram: string;
  brideName: string;
  groomName: string;
  weddingDate: string;
  language: InvitationLanguage;
  theme: InvitationThemeConfig;
  artworkUrl?: string;
  embedded?: boolean;
}

export function OpeningExperience({
  isOpen,
  onOpen,
  style,
  monogram,
  brideName,
  groomName,
  weddingDate,
  language,
  theme,
  artworkUrl,
  embedded = false,
}: OpeningExperienceProps) {
  const reduced = useReducedMotion();
  const t = getLocaleStrings(language);
  const headingClass = getHeadingFontClass(theme.headingFont);

  useEffect(() => {
    if (embedded || isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [embedded, isOpen]);

  const posClass = embedded
    ? 'absolute inset-0 z-30 h-full w-full'
    : 'fixed inset-0 z-50 h-dvh w-screen';

  const isLight = (() => {
    const hex = theme.backgroundColor.replace('#', '');
    if (hex.length !== 6) return false;
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 > 145;
  })();

  const panelBg = theme.backgroundColor;
  const accent = theme.accentColor;
  const textColor = theme.textColor;

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="opening-overlay"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            pointerEvents: 'none',
            transition: { duration: reduced ? 0.12 : 0.72, ease: [0.16, 1, 0.3, 1] },
          }}
          className={`${posClass} flex items-center justify-center overflow-hidden`}
          style={{ backgroundColor: panelBg, color: textColor }}
        >
          {/* Subtle atmospheric artwork backdrop on cover */}
          {artworkUrl && (
            <div className="pointer-events-none absolute inset-0">
              <img
                src={artworkUrl}
                alt=""
                aria-hidden="true"
                className="h-full w-full object-cover opacity-35"
                referrerPolicy="no-referrer"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(circle at center, ${panelBg}cc 0%, ${panelBg}eb 68%, ${panelBg} 100%)`,
                }}
              />
            </div>
          )}

          {/* Split panels for doors / curtain */}
          {(style === 'doors' || style === 'curtain') && (
            <>
              <motion.div
                exit={reduced ? { opacity: 0 } : { x: '-102%' }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 border-r"
                style={{
                  backgroundColor: `${panelBg}e6`,
                  borderColor: `${accent}66`,
                  boxShadow: style === 'doors' ? 'inset -24px 0 60px rgba(0,0,0,0.24)' : undefined,
                }}
              />
              <motion.div
                exit={reduced ? { opacity: 0 } : { x: '102%' }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 right-0 w-1/2 border-l"
                style={{
                  backgroundColor: `${panelBg}e6`,
                  borderColor: `${accent}66`,
                  boxShadow: style === 'doors' ? 'inset 24px 0 60px rgba(0,0,0,0.24)' : undefined,
                }}
              />
            </>
          )}

          {/* Envelope triangular flap */}
          {style === 'envelope' && (
            <motion.div
              exit={reduced ? { opacity: 0 } : { y: '-48%', opacity: 0 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[52%]"
              style={{
                background: isLight
                  ? 'linear-gradient(180deg, rgba(23,23,23,0.06) 0%, transparent 100%)'
                  : 'linear-gradient(180deg, rgba(255,255,255,0.07) 0%, transparent 100%)',
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                borderBottom: `1px solid ${accent}55`,
              }}
            />
          )}

          {/* Decorative corner frame lines */}
          <div
            className="pointer-events-none absolute inset-4 sm:inset-8 border"
            style={{ borderColor: `${accent}44` }}
          />

          {/* Centered Seal & Names */}
          <motion.div
            initial={reduced ? undefined : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex w-full max-w-md flex-col items-center px-6 py-8 text-center"
          >
            <div className="mb-5 h-px w-20" style={{ backgroundColor: `${accent}aa` }} />
            <p className="text-[11px] font-medium tracking-[0.24em] uppercase" style={{ color: accent }}>
              {t.weddingOf}
            </p>
            <h2
              className={`${headingClass} mt-3 text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl`}
              style={{ color: textColor }}
            >
              {groomName}
              <span
                className="mx-3 block text-2xl font-normal italic sm:inline"
                style={{ color: accent }}
              >
                &
              </span>
              {brideName}
            </h2>
            <p className="mt-3 text-xs tracking-wide opacity-80 sm:text-sm" style={{ color: textColor }}>
              {formatReadableDate(weddingDate)}
            </p>

            {/* Interactive Wax Seal Button */}
            <button
              type="button"
              onClick={onOpen}
              aria-label={t.openInvitation}
              className="group relative mt-8 flex h-24 w-24 cursor-pointer items-center justify-center rounded-full transition-transform duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 active:scale-95 sm:h-28 sm:w-28"
              style={{
                background: `radial-gradient(circle at 35% 30%, ${accent}, ${accent}cc 65%, ${accent}99)`,
                boxShadow:
                  '0 14px 36px rgba(0,0,0,0.34), inset 0 2px 6px rgba(255,255,255,0.4), inset 0 -4px 10px rgba(0,0,0,0.28)',
                color: isLight ? '#FFFFFF' : '#171717',
              }}
            >
              <span
                className="absolute inset-2 rounded-full border border-dashed opacity-55"
                style={{ borderColor: isLight ? '#FFFFFF' : '#171717' }}
              />
              <span className={`${headingClass} text-lg font-semibold tracking-wider sm:text-xl`}>
                {monogram || `${groomName.charAt(0)}&${brideName.charAt(0)}`}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpen}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 border px-6 py-2.5 text-xs font-medium tracking-[0.14em] uppercase transition-opacity hover:opacity-85"
              style={{
                borderColor: `${accent}aa`,
                backgroundColor: `${panelBg}aa`,
                color: textColor,
              }}
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: accent }} />
              {t.openInvitation}
            </button>
            <p className="mt-2.5 text-[11px] opacity-65" style={{ color: textColor }}>
              {t.tapSealHint}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
