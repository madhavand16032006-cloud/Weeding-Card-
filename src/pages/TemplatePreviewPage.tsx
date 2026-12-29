import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Monitor, Palette, Pause, Play, RotateCcw, Smartphone } from 'lucide-react';
import { ColorThemePanel } from '../components/ColorThemePanel.tsx';
import { TEMPLATES_SEED, buildDemoContent, isFreeTemplateSlug } from '../config/templates.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../services/api.ts';
import { OpeningExperience } from '../templates/shared/OpeningExperience.tsx';
import { TemplateRenderer } from '../templates/TemplateRenderer.tsx';
import type { InvitationContent, InvitationLanguage, TemplateConfig } from '../types/index.ts';
import { isThemeModified } from '../utils/colorThemes.ts';
import { formatINR } from '../utils/format.ts';

const BESPOKE_OPENING_SLUGS = new Set<string>([
  'thirumana-mangalyam',
  'maharaja-royale',
  'floral-romance',
  'eternal-elegance',
  'divine-blessings',
  'chettinad-heritage',
  'sacred-vows',
  'noor-nikah',
  'our-love-story',
  'grand-celebration',
  'madurai-gopuram',
  'thanjavur-vimanam',
  'teppakulam-lotus',
  'rameswaram-corridor',
  'kanchi-curtain',
  'srirangam-prakaram',
  'shore-sunrise',
  'chidambaram-arch',
  'palani-hilltop',
  'deepam-gallery',
]);

function localizeDemoContent(base: InvitationContent, lang: InvitationLanguage): InvitationContent {
  if (lang !== 'ta') return base;
  return {
    ...base,
    blessingLine: 'பெரியோர்களின் ஆசியுடனும் இறையருளுடனும்',
    greetingHeading: 'எங்கள் திருமண விழாவிற்கு அன்புடன் அழைக்கிறோம்',
    invitationMessage:
      'இரு குடும்பத்தினரின் ஆசீர்வாதத்துடன் நடைபெறும் எங்கள் இல்லறத் தொடக்க விழாவில் தாங்களும் தங்கள் குடும்பத்தினருடன் கலந்துகொண்டு மணமக்களை வாழ்த்த அன்புடன் அழைக்கிறோம்.',
    muhurthamNote: 'சுப முகூர்த்தம்: காலை 7:45 மணி முதல் 8:30 மணி வரை',
    events: base.events.map((ev) => ({
      ...ev,
      title: ev.tamilTitle || ev.title,
    })),
  };
}

export function TemplatePreviewPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const fallbackTpl = TEMPLATES_SEED.find((t) => t.slug === slug) || TEMPLATES_SEED[0];
  const [template, setTemplate] = useState<TemplateConfig>(fallbackTpl);
  const [baseContent, setBaseContent] = useState<InvitationContent>(() =>
    buildDemoContent(fallbackTpl.slug)
  );
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [language, setLanguage] = useState<InvitationLanguage>('en');
  const [isOpened, setIsOpened] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [forceSkip, setForceSkip] = useState(false);
  const [autoReel, setAutoReel] = useState(false);
  const hasBespokeOpening = BESPOKE_OPENING_SLUGS.has(template.slug);
  const colorMenuRef = useRef<HTMLDivElement | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [colorOpen, setColorOpen] = useState(false);
  const [customColors, setCustomColors] = useState<{
    backgroundColor: string;
    textColor: string;
    accentColor: string;
  } | null>(null);

  useEffect(() => {
    if (!autoReel || (!isOpened && !hasBespokeOpening)) return;
    let rafId = 0;
    const step = () => {
      const el = scrollRef.current;
      if (!el) return;
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) {
        setAutoReel(false);
        return;
      }
      el.scrollTop += 0.85;
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [autoReel, isOpened]);

  useEffect(() => {
    if (!colorOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (colorMenuRef.current && !colorMenuRef.current.contains(e.target as Node)) {
        setColorOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setColorOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [colorOpen]);

  useEffect(() => {
    if (!slug) return;
    setIsOpened(false);
    setForceSkip(false);
    setReplayKey((k) => k + 1);
    setAutoReel(false);
    setCustomColors(null);
    setColorOpen(false);
    scrollRef.current?.scrollTo({ top: 0 });
    api
      .getTemplate(slug)
      .then((res) => {
        setTemplate(res.template);
        setBaseContent(res.demoContent);
      })
      .catch(() => {
        const local = TEMPLATES_SEED.find((t) => t.slug === slug);
        if (local) {
          setTemplate(local);
          setBaseContent(buildDemoContent(local.slug));
        }
      });
  }, [slug]);

  const content = localizeDemoContent(baseContent, language);
  const theme = {
    backgroundColor: customColors?.backgroundColor ?? template.palette.background,
    textColor: customColors?.textColor ?? template.palette.text,
    accentColor: customColors?.accentColor ?? template.palette.accent,
    headingFont: language === 'ta' ? ('tamil' as const) : template.headingFont,
    bodyFont: language === 'ta' ? ('tamil' as const) : template.bodyFont,
  };
  const hasCustomColors = isThemeModified(theme, template.palette);

  const handleReplay = () => {
    scrollRef.current?.scrollTo({ top: 0 });
    setAutoReel(false);
    if (hasBespokeOpening) {
      setForceSkip(false);
      setReplayKey((k) => k + 1);
    } else {
      setIsOpened(false);
    }
  };

  const handleUseTemplate = async () => {
    setError('');
    if (!user) {
      navigate(`/auth?next=${encodeURIComponent(`/templates/${template.slug}`)}`);
      return;
    }
    setCreating(true);
    try {
      const res = await api.createInvitation({
        templateSlug: template.slug,
        language,
      });
      if (hasCustomColors) {
        await api.updateInvitation(res.invitation.id, { theme });
      }
      navigate(`/editor/${res.invitation.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start invitation');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#E9E4DA]">
      {/* Preview Toolbar */}
      <header className="z-50 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#171717]/12 bg-[#F8F4EC] px-4 py-3 lg:px-8">
        <div className="flex items-center gap-4">
          <Link
            to="/templates"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717]/75 hover:text-[#171717]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Marketplace
          </Link>
          <span className="hidden text-[#171717]/20 sm:inline">|</span>
          <div className="hidden sm:block">
            <p className="font-editorial text-xl font-medium leading-none text-[#171717]">
              {template.number}. {template.name}
            </p>
            <p className="mt-0.5 text-[11px] text-[#171717]/55">
              Demo preview · {template.category} ·{' '}
              {isFreeTemplateSlug(template.slug) ? 'Free' : formatINR(template.price)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center border border-[#171717]/15 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
                viewport === 'desktop' ? 'bg-[#171717] text-[#F8F4EC]' : 'text-[#171717]/70'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
                viewport === 'mobile' ? 'bg-[#171717] text-[#F8F4EC]' : 'text-[#171717]/70'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Mobile
            </button>
          </div>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as InvitationLanguage)}
            aria-label="Preview language"
            className="border border-[#171717]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#171717]"
          >
            <option value="en">English</option>
            <option value="ta">தமிழ் (Tamil)</option>
            <option value="hi">हिन्दी (Hindi)</option>
            <option value="te">తెలుగు (Telugu)</option>
            <option value="kn">ಕನ್ನಡ (Kannada)</option>
            <option value="ml">മലയാളം (Malayalam)</option>
          </select>

          <div ref={colorMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setColorOpen((prev) => !prev)}
              aria-expanded={colorOpen}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
                colorOpen || hasCustomColors
                  ? 'border-[#702C38] bg-[#702C38]/8 text-[#702C38]'
                  : 'border-[#171717]/15 bg-white text-[#171717] hover:border-[#171717]'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              Colour
              <span
                className="h-3 w-3 rounded-full border border-black/20"
                style={{ backgroundColor: theme.accentColor }}
              />
            </button>

            {colorOpen && (
              <div className="absolute left-0 top-full z-50 mt-2 w-[min(310px,calc(100vw-2rem))] border border-[#171717]/15 bg-[#FCFAF6] p-4 shadow-2xl sm:left-auto sm:right-0">
                <ColorThemePanel
                  templatePalette={template.palette}
                  value={{
                    backgroundColor: theme.backgroundColor,
                    textColor: theme.textColor,
                    accentColor: theme.accentColor,
                  }}
                  onChange={(next) => {
                    if (isThemeModified(next, template.palette)) {
                      setCustomColors(next);
                    } else {
                      setCustomColors(null);
                    }
                  }}
                  compact
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (hasBespokeOpening && !forceSkip) {
                setForceSkip(true);
                setReplayKey((k) => k + 1);
              } else if (!isOpened) {
                setIsOpened(true);
              }
              setAutoReel((prev) => !prev);
            }}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
              autoReel
                ? 'border-[#702C38] bg-[#702C38] text-[#F8F4EC]'
                : 'border-[#171717]/15 bg-white text-[#171717] hover:border-[#171717]'
            }`}
          >
            {autoReel ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {autoReel ? 'Pause Reel' : 'Play Reel'}
          </button>

          <button
            type="button"
            onClick={() => {
              setAutoReel(false);
              if (hasBespokeOpening) {
                handleReplay();
              } else if (isOpened) {
                handleReplay();
              } else {
                setIsOpened(true);
              }
            }}
            className="inline-flex items-center gap-1.5 border border-[#171717]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#171717] hover:border-[#171717]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {hasBespokeOpening ? 'Replay Opening' : isOpened ? 'Replay Seal' : 'Skip Seal'}
          </button>

          <button
            type="button"
            disabled={creating}
            onClick={handleUseTemplate}
            className="bg-[#702C38] px-5 py-2 text-xs font-semibold text-[#F8F4EC] transition-colors hover:bg-[#521E28] disabled:opacity-50"
          >
            {creating ? 'Opening Editor...' : 'Customise Template'}
          </button>
        </div>
      </header>

      {error && (
        <div className="bg-red-50 px-6 py-2 text-center text-xs text-red-700" role="alert">
          {error}
        </div>
      )}

      {/* Viewport-Locked Interactive Preview Stage */}
      <div className="flex flex-1 items-center justify-center overflow-hidden p-3 sm:p-6">
        <div
          className={`omtecho-preview-frame relative isolate h-full w-full overflow-hidden bg-white shadow-2xl transition-all duration-300 [transform:translateZ(0)] ${
            viewport === 'mobile'
              ? 'max-w-[400px] rounded-[28px] border-[8px] border-[#171717]'
              : 'max-w-[1180px] border border-[#171717]/15'
          }`}
        >
          {/* Generic Opening Experience is used only for templates without a bespoke built-in opening */}
          {!hasBespokeOpening && (
            <OpeningExperience
              isOpen={isOpened}
              onOpen={() => setIsOpened(true)}
              style={template.openingStyle}
              monogram={content.monogram}
              brideName={content.brideName}
              groomName={content.groomName}
              weddingDate={content.weddingDate}
              language={language}
              theme={theme}
              artworkUrl={template.artworkUrl}
              embedded
            />
          )}

          {/* Scrollable Template Content */}
          <div
            ref={scrollRef}
            onWheel={() => autoReel && setAutoReel(false)}
            onTouchStart={() => autoReel && setAutoReel(false)}
            className={`h-full w-full omtecho-scroll ${
              hasBespokeOpening || isOpened ? 'overflow-y-auto' : 'overflow-hidden'
            }`}
          >
            <TemplateRenderer
              key={`${template.slug}-${language}-${replayKey}`}
              template={template}
              content={content}
              theme={theme}
              language={language}
              mode="preview"
              skipOpening={hasBespokeOpening ? forceSkip : true}
              publicWishes={[
                {
                  id: 'demo-w1',
                  guestName: 'Meera & Aravind',
                  message:
                    language === 'ta'
                      ? 'மணமக்களுக்கு எல்லா வளமும் நலமும் கிடைக்க மனமார்ந்த வாழ்த்துகள்!'
                      : 'Wishing you both endless joy and a lifetime of shared mornings.',
                  createdAt: new Date().toISOString(),
                },
                {
                  id: 'demo-w2',
                  guestName: 'Sundaram Family',
                  message:
                    language === 'ta'
                      ? 'விழாவில் அனைவரையும் சந்திக்க ஆவலாக உள்ளோம்.'
                      : 'Looking forward to celebrating together with everyone.',
                  createdAt: new Date().toISOString(),
                },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
