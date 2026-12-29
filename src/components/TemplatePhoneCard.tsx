import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { isFreeTemplateSlug } from '../config/templates.ts';
import type { TemplateConfig } from '../types/index.ts';
import { formatINR } from '../utils/format.ts';
import { TemplateCardThumbnail } from './TemplateCardThumbnail.tsx';

const SOFT_BACKDROPS = [
  'bg-[#EAE2D3]', // warm sand
  'bg-[#F1E4E4]', // soft blush
  'bg-[#E4EAE0]', // sage mist
  'bg-[#ECE3DC]', // parchment ivory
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
  'karnatic-sabha': '#FAF3E6',
  'carnatic-sabha': '#FAF3E6',
  'lantern-sky': '#0F1A2E',
  'chettinad-heritage': '#163029',
  'thirumana-mangalyam': '#4E1B24',
  'maharaja-royale': '#2C0E16',
};

const DESIGN_WIDTH = 280;
const DESIGN_HEIGHT = Math.round((DESIGN_WIDTH * 4) / 3); // 373px matching TemplateCardThumbnail aspect-[3/4]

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
  const [scale, setScale] = useState(0.36);

  useLayoutEffect(() => {
    const el = screenRef.current;
    if (!el) return;

    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / DESIGN_WIDTH);
    };
    update();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isFree = isFreeTemplateSlug(template.slug);
  const backdropClass = SOFT_BACKDROPS[Math.abs(index) % SOFT_BACKDROPS.length];
  const screenBg = SCREEN_BG_OVERRIDES[template.slug] || template.palette.background || '#F8F4EC';

  return (
    <article className="group flex flex-col">
      {/* Soft pastel showcase tile with centered realistic smartphone frame */}
      <Link
        to={`/templates/${template.slug}`}
        aria-label={`View demo of ${template.name}`}
        className={`relative flex aspect-[1/1.08] w-full items-center justify-center overflow-hidden rounded-[18px] px-3 py-2.5 transition-colors sm:rounded-[22px] sm:px-5 sm:py-4 ${backdropClass}`}
      >
        {isFree && (
          <span className="absolute left-2.5 top-2 z-10 text-[10px] font-semibold tracking-[0.06em] uppercase text-[#702C38]/90 sm:left-3.5 sm:top-3">
            Free
          </span>
        )}

        {/* Smartphone mockup frame */}
        <div className="relative h-full aspect-[9/16.8] rounded-[18px] border-[3px] border-[#1A1817] bg-[#1A1817] shadow-[0_14px_28px_-10px_rgba(23,23,23,0.36)] ring-1 ring-black/15 transition-transform duration-300 ease-out group-hover:-translate-y-1 sm:rounded-[24px] sm:border-[4px]">
          {/* Dynamic island notch */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[5px] z-20 h-[5px] w-[24px] -translate-x-1/2 rounded-full bg-[#1A1817] sm:top-[6px] sm:h-[7px] sm:w-[32px]"
          />

          {/* Screen viewport */}
          <div
            ref={screenRef}
            className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[14px] sm:rounded-[19px]"
            style={{ backgroundColor: screenBg }}
          >
            {template.artworkUrl && (
              <img
                src={template.artworkUrl}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-[3px]"
              />
            )}

            {/* Crisp scaled TemplateCardThumbnail keeping exact typography & layout */}
            <div
              className="pointer-events-none relative z-10 shrink-0 origin-center"
              style={{
                width: `${DESIGN_WIDTH}px`,
                height: `${DESIGN_HEIGHT}px`,
                transform: `scale(${scale})`,
              }}
            >
              <TemplateCardThumbnail template={template} />
            </div>

            {/* Subtle top glass reflection sheen */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-br from-white/12 via-transparent to-black/10"
            />
          </div>
        </div>
      </Link>

      {/* Clean minimalist footer matching mobile-friendly reference */}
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
