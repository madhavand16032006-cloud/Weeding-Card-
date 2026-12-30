import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import type { TemplateConfig } from '../types/index.ts';
import { formatINR } from '../utils/format.ts';
import { TemplateCardThumbnail } from './TemplateCardThumbnail.tsx';

const SOFT_BACKDROPS = [
  'bg-[radial-gradient(circle_at_50%_40%,#F4EFE4_0%,#E6DDD0_100%)]', // warm sand
  'bg-[radial-gradient(circle_at_50%_40%,#F7EFEF_0%,#EBDCDC_100%)]', // soft blush
  'bg-[radial-gradient(circle_at_50%_40%,#EEF2EC_0%,#DDE4D8_100%)]', // sage mist
  'bg-[radial-gradient(circle_at_50%_40%,#F5EFE9_0%,#E8DCD3_100%)]', // parchment ivory
];

const SCREEN_BG_OVERRIDES: Record<string, string> = {
  'thanjavur-vimanam': '#2B2016',
  'kanchi-curtain': '#6C1222',
  'srirangam-prakaram': '#18213B',
  'railway-express': '#231B16',
  'wedding-passport': '#182942',
  'architect-blueprint': '#133658',
  'celestial-observatory': '#090F1D',
  'festival-pass': '#123633',
  'athangudi-tilework': '#F4ECDA',
  'valavu-mansion': '#EFE6D5',
  'kalyana-virundhu': '#193520',
  'koorai-pattu': '#7A1F2B',
  'thinnai-ledger': '#F9F2DF',
  'pillayarpatti-gopuram': '#221C18',
  'manjal-pathirigai': '#FFF8E5',
  'seervaisai-chests': '#3B241A',
  'kaikudai-kolam': '#7D2F26',
  'karaikudi-postcards': '#FAF4E8',
  'panchangam-calendar': '#FFF9EE',
  'carnatic-sabha': '#FAF3E6',
  'lantern-sky': '#0F1A2E',
  'chettinad-heritage': '#163029',
  'thirumana-mangalyam': '#4E1B24',
  'maharaja-royale': '#2C0E16',
};

const LIGHT_ARTWORK_SLUGS = new Set([
  'floral-romance',
  'shore-sunrise',
  'palani-hilltop',
  'rameswaram-corridor',
  'glasshouse-conservatory',
  'tasting-menu',
  'gallery-retrospective',
  'storybook-atlas',
  'madras-broadsheet',
  'boarding-pass',
  'botanical-herbarium',
  'kochi-backwaters',
  'magazine-issue',
  'athangudi-tilework',
  'valavu-mansion',
  'karaikudi-postcards',
  'our-love-story',
]);

function isHexLight(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 152;
}

const PHONE_CANVAS_W = 240;
const PHONE_CANVAS_H = 504; // exact 9:18.9 edge-to-edge mobile screen
const THUMB_W = 240;
const THUMB_H = 320; // exact 3:4 aspect matching TemplateCardThumbnail

interface TemplatePhoneCardProps {
  template: TemplateConfig;
  index?: number;
  creating?: boolean;
  onPersonalise: (template: TemplateConfig) => void;
}

export function TemplatePhoneCard({
  template,
  index = 0,
  creating = false,
  onPersonalise,
}: TemplatePhoneCardProps) {
  const screenRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.45);

  useLayoutEffect(() => {
    const el = screenRef.current;
    if (!el) return;

    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / PHONE_CANVAS_W);
    };
    update();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isFree = template.price <= 0;
  const backdropClass = SOFT_BACKDROPS[Math.abs(index) % SOFT_BACKDROPS.length];
  const screenBg = SCREEN_BG_OVERRIDES[template.slug] || template.palette.background || '#F8F4EC';
  const heroImage = template.artworkUrl || (template.slug === 'our-love-story' ? template.previewImageUrl : undefined);
  const hasFullArt = Boolean(heroImage);
  const isLightTheme = hasFullArt
    ? LIGHT_ARTWORK_SLUGS.has(template.slug)
    : isHexLight(screenBg);

  const inkPrimary = isLightTheme ? '#2C1B1E' : '#FAF3E6';
  const inkAccent = isLightTheme ? '#702C38' : '#E7C77C';
  const frameBorder = isLightTheme ? 'rgba(112, 44, 56, 0.28)' : 'rgba(229, 198, 127, 0.45)';

  return (
    <article className="group flex flex-col">
      {/* Soft radial pastel backdrop with centered edge-to-edge smartphone mockup */}
      <Link
        to={`/templates/${template.slug}`}
        aria-label={`View demo of ${template.name}`}
        className={`relative flex aspect-[1/1.1] w-full min-w-0 items-center justify-center overflow-hidden rounded-[18px] px-3 py-3 sm:rounded-[22px] sm:px-5 sm:py-4 ${backdropClass}`}
      >
        {isFree && (
          <span className="absolute left-2.5 top-2 z-20 text-[10px] font-semibold tracking-[0.06em] uppercase text-[#702C38]/90 sm:left-3.5 sm:top-3">
            Free
          </span>
        )}

        {/* Titanium-rimmed smartphone chassis */}
        <div className="relative h-full max-h-full max-w-full min-h-0 min-w-0 aspect-[9/18.9] shrink-0 rounded-[20px] bg-gradient-to-b from-[#55504B] via-[#221F1D] to-[#3E3935] p-[3px] shadow-[0_16px_30px_-10px_rgba(23,23,23,0.42),0_2px_6px_rgba(23,23,23,0.16)] transition-transform duration-300 ease-out group-hover:-translate-y-1 sm:rounded-[25px] sm:p-[3.5px]">
          {/* Subtle hardware side buttons */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[1.5px] top-[20%] h-4 w-[2px] rounded-l bg-[#4B4642]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[1.5px] top-[30%] h-6 w-[2px] rounded-l bg-[#4B4642]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[1.5px] top-[26%] h-7 w-[2px] rounded-r bg-[#4B4642]"
          />

          {/* Edge-to-edge inner mobile screen */}
          <div
            ref={screenRef}
            className="relative h-full w-full min-h-0 min-w-0 overflow-hidden rounded-[17px] bg-[#171615] sm:rounded-[21.5px]"
          >
            {/* Dynamic Island pill floating cleanly over the invitation */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[5px] z-30 h-[5.5px] w-[26px] -translate-x-1/2 rounded-full bg-[#171615] shadow-[0_0_0_0.5px_rgba(255,255,255,0.12)] sm:top-[6px] sm:h-[6.5px] sm:w-[32px]"
            />

            {/* Scaled full-height 240x504 mobile invitation canvas */}
            <div
              className="pointer-events-none absolute left-0 top-0 origin-top-left"
              style={{
                width: `${PHONE_CANVAS_W}px`,
                height: `${PHONE_CANVAS_H}px`,
                transform: `scale(${scale})`,
                backgroundColor: screenBg,
              }}
            >
              {hasFullArt && heroImage ? (
                <div className="relative h-full w-full overflow-hidden">
                  {/* Full-bleed edge-to-edge wedding artwork */}
                  <img
                    src={heroImage}
                    alt={template.name}
                    className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />

                  {/* Soft atmospheric top/bottom scrim keeping invitation text crisp & artwork vivid */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: isLightTheme
                        ? 'linear-gradient(180deg, rgba(252,248,242,0.88) 0%, rgba(252,248,242,0.62) 28%, rgba(252,248,242,0.08) 54%, rgba(252,248,242,0.12) 76%, rgba(252,248,242,0.82) 100%)'
                        : 'linear-gradient(180deg, rgba(20,10,12,0.78) 0%, rgba(20,10,12,0.42) 32%, rgba(20,10,12,0.06) 56%, rgba(20,10,12,0.16) 76%, rgba(20,10,12,0.80) 100%)',
                    }}
                  />

                  {/* Delicate inner heirloom card border spanning the full screen */}
                  <div
                    className="absolute inset-[10px] rounded-[20px] border"
                    style={{ borderColor: frameBorder }}
                  />

                  {/* Authentic mobile invitation header below the Dynamic Island */}
                  <div className="absolute inset-x-5 top-[44px] text-center">
                    <p
                      className="text-[8px] font-semibold tracking-[0.26em] uppercase"
                      style={{ color: inkAccent }}
                    >
                      The Wedding Of
                    </p>
                    <p
                      className="font-editorial mt-2 text-[27px] font-medium leading-[1.06]"
                      style={{
                        color: inkPrimary,
                        textShadow: isLightTheme
                          ? '0 1px 10px rgba(255,255,255,0.85)'
                          : '0 2px 14px rgba(0,0,0,0.55)',
                      }}
                    >
                      Madhavan
                      <span
                        className="mx-1.5 font-normal italic"
                        style={{ color: inkAccent }}
                      >
                        &amp;
                      </span>
                      Priya
                    </p>
                    <p
                      className="mt-2.5 text-[9px] font-medium tracking-[0.14em]"
                      style={{ color: isLightTheme ? '#4A312D' : '#EFE2C5' }}
                    >
                      14 Feb 2027 · Chennai
                    </p>
                  </div>

                  {/* Subtle bottom suite signature */}
                  <div className="absolute inset-x-5 bottom-[24px] text-center">
                    <div
                      className="mx-auto mb-2 h-px w-10"
                      style={{ backgroundColor: inkAccent, opacity: 0.7 }}
                    />
                    <p
                      className="font-tamil-script text-[10px] font-medium"
                      style={{ color: isLightTheme ? '#4A312D' : '#F3E3BD' }}
                    >
                      {template.tamilName}
                    </p>
                    <p
                      className="mt-0.5 text-[7.5px] uppercase tracking-[0.22em] opacity-75"
                      style={{ color: inkPrimary }}
                    >
                      {template.category}
                    </p>
                  </div>
                </div>
              ) : (
                /* Full-height framed canvas for illustrated / typographic templates */
                <div
                  className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden pb-6 pt-11"
                  style={{
                    background: isLightTheme
                      ? `linear-gradient(180deg, ${screenBg} 0%, #FFFFFF40 50%, ${screenBg} 100%)`
                      : `linear-gradient(180deg, ${screenBg} 0%, rgba(0,0,0,0.18) 100%)`,
                  }}
                >
                  <div
                    className="pointer-events-none absolute inset-[10px] rounded-[20px] border"
                    style={{ borderColor: frameBorder }}
                  />

                  {/* Top couple masthead */}
                  <div className="relative z-10 px-4 text-center">
                    <p
                      className="text-[8px] font-semibold tracking-[0.26em] uppercase"
                      style={{ color: inkAccent }}
                    >
                      The Wedding Of
                    </p>
                    <p
                      className="font-editorial mt-1.5 text-[24px] font-medium leading-[1.06]"
                      style={{ color: inkPrimary }}
                    >
                      Madhavan <span className="italic" style={{ color: inkAccent }}>&amp;</span> Priya
                    </p>
                  </div>

                  {/* Seamless full-width original template motif */}
                  <div
                    className="relative z-10 overflow-hidden"
                    style={{ width: `${THUMB_W}px`, height: `${THUMB_H}px` }}
                  >
                    <TemplateCardThumbnail template={template} />
                  </div>

                  {/* Bottom date line */}
                  <div className="relative z-10 px-4 text-center">
                    <p
                      className="text-[8.5px] font-medium tracking-[0.16em]"
                      style={{ color: inkAccent }}
                    >
                      14 Feb 2027 · Chennai
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Subtle glass screen highlight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-br from-white/10 via-transparent to-black/10"
            />
          </div>
        </div>
      </Link>

      {/* Clean minimalist card footer */}
      <div className="mt-3 flex flex-1 flex-col sm:mt-3.5">
        <Link
          to={`/templates/${template.slug}`}
          className="font-editorial truncate text-[19px] font-medium leading-tight text-[#171717] transition-colors group-hover:text-[#702C38] sm:text-[22px]"
          title={`${template.number}. ${template.name}`}
        >
          {template.name}
        </Link>

        <p
          className={`mt-1 tabular-nums text-[15px] font-bold sm:text-base ${
            isFree ? 'text-[#702C38]' : 'text-[#6A5248]'
          }`}
        >
          {isFree ? 'Free' : formatINR(template.price)}
        </p>

        <div className="mt-auto pt-3">
          <button
            type="button"
            disabled={creating}
            onClick={() => onPersonalise(template)}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-[#6E3642] px-3 py-2.5 text-[12.5px] font-semibold text-[#F8F4EC] shadow-sm transition-colors hover:bg-[#521E28] disabled:opacity-55 sm:py-2.5 sm:text-[13px]"
          >
            {creating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Opening...
              </>
            ) : (
              'Personalise'
            )}
          </button>

          <div className="mt-2.5 text-center">
            <Link
              to={`/templates/${template.slug}`}
              className="inline-block text-[12px] font-semibold text-[#6E3642] underline decoration-[#6E3642]/65 decoration-[1.5px] underline-offset-4 transition-colors hover:text-[#171717] sm:text-[13px]"
            >
              View demo
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
