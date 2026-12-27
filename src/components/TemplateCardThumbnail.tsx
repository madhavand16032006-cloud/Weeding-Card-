import { Disc3, Flame, Plane } from 'lucide-react';
import type { TemplateConfig } from '../types/index.ts';
import {
  ArtDecoCrest,
  CathedralArchMotif,
  GaneshaEmblem,
  IslamicGeometricStar,
  KolamDivider,
} from '../templates/shared/SvgMotifs.tsx';
import { SafeImage } from './SafeImage.tsx';

export function TemplateCardThumbnail({ template }: { template: TemplateConfig }) {
  // Bespoke miniature previews for the 10 Temple Architecture opening-reveal templates (41–50)
  if (template.slug === 'madurai-gopuram' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#1A0D0E] p-3 text-[#F3C873]">
        <div className="flex justify-between text-[8px] uppercase tracking-[0.18em]">
          <span>Tap to Open Doors</span>
          <span>3D Gate</span>
        </div>
        <div className="my-2 flex-1 overflow-hidden border border-[#D9A74A]/50">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="text-center pb-1">
          <p className="font-editorial text-xl font-medium text-[#FFF6E5]">Madurai Gopuram Doors</p>
          <p className="text-[10px]">Swinging Doors · Tiered Sanctum</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'thanjavur-vimanam' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#2B2016] p-3 text-[#E0B76A]">
        <span className="text-center text-[8px] uppercase tracking-[0.2em]">Sliding Stone Lintel</span>
        <div className="my-2 flex-1 overflow-hidden border border-[#D4A75A]/50">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="text-center pb-1">
          <p className="font-editorial text-xl font-medium text-[#F5EAD5]">Brihadeeswarar Sanctum</p>
          <p className="text-[10px]">Chola Sandstone · Frieze Events</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'teppakulam-lotus') {
    return (
      <div className="flex aspect-[3/4] w-full flex-col items-center justify-between bg-[#0D2E35] p-6 text-center text-[#F7ECEF]">
        <span className="text-[9px] uppercase tracking-[0.22em] text-[#F5C56B]">Unfurling Lotus Gate</span>
        <div className="relative flex h-28 w-28 items-center justify-center">
          {[0, 45, 90, 135].map((deg) => (
            <span key={deg} style={{ transform: `rotate(${deg}deg)` }} className="absolute h-24 w-9 rounded-full border border-[#F4B8C6]/50 bg-[#D96C8C]/50" />
          ))}
          <span className="relative z-10 h-10 w-10 rounded-full bg-[#F5C56B]" />
        </div>
        <div>
          <p className="font-editorial text-2xl">Lotus Teppakulam</p>
          <p className="text-[10px] text-[#F5C56B]">Floating Event Diyas</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'rameswaram-corridor' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#F2E9DA] p-3 text-[#2C2017]">
        <span className="text-center text-[8px] uppercase tracking-[0.2em] text-[#8E3524]">Walk-In Arch Portal</span>
        <div className="my-2 flex-1 overflow-hidden rounded-t-full border-2 border-[#8E3524]/45">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="text-center pb-1">
          <p className="font-editorial text-xl font-medium">Rameswaram Corridor</p>
          <p className="text-[10px] text-[#8E3524]">Zoom Arch · Pillar Bays</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'kanchi-curtain' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#6C1222] p-3 text-[#FFF6E5]">
        <span className="text-center text-[8px] uppercase tracking-[0.22em] text-[#D4A847]">Parting Silk Curtain</span>
        <div className="my-2 flex-1 overflow-hidden border-2 border-[#D4A847]">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="text-center pb-1">
          <p className="font-editorial text-xl font-medium">Kanchipuram Curtain</p>
          <p className="text-[10px] text-[#D4A847]">3 Acts · Silk Swatch Switcher</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'srirangam-prakaram') {
    return (
      <div className="flex aspect-[3/4] w-full flex-col items-center justify-between bg-[#18213B] p-6 text-center text-[#FAF5EB]">
        <span className="text-[9px] uppercase tracking-[0.22em] text-[#D8B263]">Concentric Gateway</span>
        <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-[#D8B263]">
          <div className="h-20 w-20 rounded-full border border-dashed border-[#FAF5EB]/50 flex items-center justify-center">
            <div className="h-10 w-10 rounded-full bg-[#D8B263]" />
          </div>
        </div>
        <div>
          <p className="font-editorial text-2xl">Srirangam Prakaram</p>
          <p className="text-[10px] text-[#D8B263]">4-Direction Gopuram Hub</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'shore-sunrise' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#F7EDE2] p-3 text-[#2B2220]">
        <span className="text-center text-[8px] uppercase tracking-[0.2em] text-[#B85D32]">Sunrise Reveal</span>
        <div className="my-2 flex-1 overflow-hidden border border-[#B85D32]/30">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="text-center pb-1">
          <p className="font-editorial text-xl font-medium">Shore Temple Sunrise</p>
          <p className="text-[10px] text-[#B85D32]">Dawn / Day / Dusk Switcher</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'chidambaram-arch') {
    return (
      <div className="flex aspect-[3/4] w-full flex-col items-center justify-between bg-[#150E0B] p-6 text-center text-[#F7E9CE]">
        <span className="text-[9px] uppercase tracking-[0.22em] text-[#F6CE7B]">Thiruvachi Halo Gate</span>
        <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-[#D9A146]">
          <span className="font-editorial text-xl text-[#F6CE7B]">Gold</span>
        </div>
        <div>
          <p className="font-editorial text-2xl">Chidambaram Arch</p>
          <p className="text-[10px] text-[#F6CE7B]">Bell Chime · Copper Plates</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'palani-hilltop' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#EDF1EE] p-3 text-[#1E2A25]">
        <span className="text-center text-[8px] uppercase tracking-[0.2em] text-[#2A5842]">Cloud-Veil Parting</span>
        <div className="my-2 flex-1 overflow-hidden border border-[#2A5842]/25">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="text-center pb-1">
          <p className="font-editorial text-xl font-medium">Palani Hilltop Ascent</p>
          <p className="text-[10px] text-[#2A5842]">5-Step Climb Journey</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'deepam-gallery') {
    return (
      <div className="flex aspect-[3/4] w-full flex-col items-center justify-between bg-[#160E09] p-6 text-center text-[#FBF0DA]">
        <span className="text-[9px] uppercase tracking-[0.22em] text-[#E3A946]">Tap-to-Light Opening</span>
        <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#E3A946] bg-[#2D1A0E] shadow-[0_0_30px_rgba(227,169,70,0.45)]">
          <Flame className="h-10 w-10 text-[#FFCA62]" />
        </div>
        <div>
          <p className="font-editorial text-2xl">Deepam Gallery</p>
          <p className="text-[10px] text-[#F7CA74]">5 Interactive Wedding Lamps</p>
        </div>
      </div>
    );
  }

  // Bespoke miniature previews for the 10 Grand Interactive templates (31–40)
  if (template.slug === 'railway-express' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#231B16] p-3 text-[#F5EFE2]">
        <div className="flex items-center justify-between font-mono text-[8px] tracking-[0.18em] uppercase text-[#D4A857]">
          <span>First-Class Express</span>
          <span>STN 01–05</span>
        </div>
        <div className="my-2 flex-1 overflow-hidden border border-[#D4A857]/40">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="text-center pb-1">
          <p className="font-editorial text-xl font-medium">Railway Express Ticket</p>
          <p className="text-[10px] text-[#D4A857]">Flip-Board · Route Rail · RSVP</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'glasshouse-conservatory' && template.artworkUrl) {
    return (
      <div className="grid aspect-[3/4] w-full grid-cols-12 overflow-hidden bg-[#F3F6F1] text-[#1D2B22]">
        <div className="col-span-7 overflow-hidden">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="col-span-5 flex flex-col justify-between p-3">
          <span className="text-[8px] uppercase tracking-[0.18em] text-[#2D5A3D]">Glasshouse</span>
          <div>
            <p className="font-editorial text-lg font-medium leading-tight">Botanical Conservatory</p>
            <p className="mt-1.5 text-[9px] text-[#586A5E]">Sun / Dusk / Mist Lighting</p>
          </div>
          <span className="text-[9px] text-[#2D5A3D]">Seed RSVP</span>
        </div>
      </div>
    );
  }

  if (template.slug === 'carnatic-sabha') {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between border-4 border-[#4B121B] bg-[#FAF3E6] p-5 text-center text-[#281316]">
        <span className="text-[9px] uppercase tracking-[0.22em] text-[#7A202E]">December Season</span>
        <div className="space-y-2 border-y border-[#C89D46] py-5">
          <p className="font-tamil-script text-xs text-[#7A202E]">மார்கழி இசை சபா</p>
          <p className="font-editorial text-2xl font-semibold text-[#4B121B]">Carnatic Sabha</p>
          <p className="text-[10px] opacity-75">Raga Switcher · Concert Table</p>
        </div>
        <span className="text-[9px] uppercase tracking-[0.18em] text-[#4B121B]">Front-Row Pass</span>
      </div>
    );
  }

  if (template.slug === 'wedding-passport') {
    return (
      <div className="flex aspect-[3/4] w-full flex-col items-center justify-between border-2 border-[#D8B878]/50 bg-[#182942] p-6 text-center text-[#F5EFE0]">
        <span className="font-mono text-[9px] tracking-[0.24em] text-[#D8B878]">PASSPORT</span>
        <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#D8B878]">
          <span className="font-editorial text-2xl text-[#D8B878]">M &amp; P</span>
        </div>
        <div>
          <p className="font-editorial text-2xl font-medium">Wedding Passport</p>
          <p className="mt-1 text-[10px] text-[#D8B878]/85">4 Spreads · Clickable Stamps</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'architect-blueprint') {
    return (
      <div
        className="flex aspect-[3/4] w-full flex-col justify-between bg-[#133658] p-5 text-[#EEF5FC]"
        style={{ backgroundImage: 'linear-gradient(to right, rgba(238,245,252,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(238,245,252,0.12) 1px, transparent 1px)', backgroundSize: '18px 18px' }}
      >
        <span className="font-mono text-[8px] text-[#B5D6F4]">SHEET A-01 · 1:50</span>
        <div className="border border-[#EEF5FC]/60 p-4 text-center">
          <p className="font-editorial text-2xl font-medium">Blueprint Edition</p>
          <p className="mt-1 font-mono text-[9px] text-[#B5D6F4]">Toggleable Drafting Layers</p>
        </div>
        <span className="font-mono text-[8px] text-right text-[#B5D6F4]">APPROVAL RSVP</span>
      </div>
    );
  }

  if (template.slug === 'celestial-observatory') {
    return (
      <div className="flex aspect-[3/4] w-full flex-col items-center justify-between bg-[#090F1D] p-5 text-center text-[#F1ECE0]">
        <span className="text-[9px] uppercase tracking-[0.24em] text-[#E5C989]">Star Atlas</span>
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(229,201,137,0.3)" strokeDasharray="3 3" />
          <line x1="25" y1="68" x2="60" y2="28" stroke="#E5C989" strokeWidth="1" />
          <line x1="60" y1="28" x2="94" y2="64" stroke="#E5C989" strokeWidth="1" />
          <circle cx="25" cy="68" r="4" fill="#E5C989" />
          <circle cx="60" cy="28" r="5" fill="#E5C989" />
          <circle cx="94" cy="64" r="4" fill="#E5C989" />
        </svg>
        <div>
          <p className="font-editorial text-xl font-medium">Midnight Planetarium</p>
          <p className="text-[10px] text-[#E5C989]">Interactive Star Map</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'tasting-menu' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#FAF8F4] p-4 text-[#221F1A]">
        <span className="text-center text-[8px] uppercase tracking-[0.26em] text-[#6D5B42]">Chef’s Table</span>
        <div className="my-2 flex-1 overflow-hidden border border-[#221F1A]/12 bg-white p-2">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="text-center">
          <p className="font-editorial text-xl font-medium">Fine-Dining Menu</p>
          <p className="text-[10px] text-[#6D5B42]">Course Sequence · Dietary RSVP</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'gallery-retrospective' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-white p-4 text-[#141414]">
        <div className="flex justify-between text-[8px] uppercase tracking-[0.18em] text-[#141414]/55">
          <span>Museum Hall</span>
          <span>Rooms 01–04</span>
        </div>
        <div className="my-2 flex-1 overflow-hidden bg-[#F3F1ED] p-2">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="border-t border-[#141414]/15 pt-2">
          <p className="font-editorial text-xl font-medium">Gallery Retrospective</p>
          <p className="text-[9px] text-[#141414]/60">Curator Note · Guestbook</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'storybook-atlas' && template.artworkUrl) {
    return (
      <div className="grid aspect-[3/4] w-full grid-cols-12 overflow-hidden bg-[#F4EFE5]">
        <div className="col-span-3 flex flex-col justify-between bg-[#2D2219] p-2 text-[#D9B773]">
          <span className="font-mono text-[7px]">CH. 01</span>
          <span className="font-mono text-[7px]">02</span>
          <span className="font-mono text-[7px]">03</span>
          <span className="font-mono text-[7px]">04</span>
        </div>
        <div className="col-span-9 flex flex-col justify-between p-3 text-[#2B2118]">
          <div className="flex-1 overflow-hidden border border-[#2B2118]/12">
            <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
          </div>
          <div className="pt-2.5">
            <p className="font-editorial text-lg font-medium leading-tight">Storybook Chapter</p>
            <p className="text-[9px] text-[#7A2F33]">Sidebar TOC · Drop Caps</p>
          </div>
        </div>
      </div>
    );
  }

  if (template.slug === 'festival-pass' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#123633] p-3 text-[#FAF5EB]">
        <div className="flex items-center justify-between text-[8px] uppercase tracking-[0.18em] text-[#F4B44A]">
          <span>Festival Pass</span>
          <span>Multi-Day</span>
        </div>
        <div className="my-2 flex-1 overflow-hidden border border-[#F4B44A]/45">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="text-center pb-1">
          <p className="font-editorial text-xl font-medium">Festival Pass Hub</p>
          <p className="text-[10px] text-[#F4B44A]">Day Matrix · Wristband RSVP</p>
        </div>
      </div>
    );
  }

  // Bespoke miniature previews for the 10 Karaikudi Heritage templates (21–30)
  if (template.slug === 'athangudi-tilework' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#F4ECDA] p-4 text-[#2B1F17]">
        <p className="text-center text-[9px] font-semibold tracking-[0.2em] uppercase text-[#8E3B2E]">Athangudi Tiles · Karaikudi</p>
        <div className="my-2 grid flex-1 grid-cols-2 gap-1.5 border-4 border-[#8E3B2E] bg-[#FAF5E8] p-1.5">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="col-span-2 h-full w-full object-cover" />
        </div>
        <div className="text-center">
          <p className="font-editorial text-xl font-semibold text-[#1D4B47]">Athangudi Tile Mosaic</p>
          <p className="text-[10px] text-[#8E3B2E]">Interactive 6-Tile Courtyard</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'valavu-mansion' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#EFE6D5] text-[#4A2B1D]">
        <div className="bg-[#4A2B1D] px-3 py-2 text-center text-[9px] tracking-[0.22em] uppercase text-[#C89B49]">
          Mansion Floor Plan Tour
        </div>
        <div className="flex-1 overflow-hidden p-3">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full border-2 border-[#C89B49] object-cover" />
        </div>
        <div className="px-4 pb-4 text-center">
          <p className="font-editorial text-xl font-semibold">Chettinad Valavu Mansion</p>
          <p className="text-[10px] text-[#274739]">Thinnai · Valavu · Mugappu</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'kalyana-virundhu' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#193520] p-4 text-[#FAF7EE]">
        <span className="text-center text-[9px] tracking-[0.22em] uppercase text-[#E5B53A]">Vazhai Ilai Virundhu</span>
        <div className="my-2 flex-1 overflow-hidden rounded-[22px] border-2 border-[#E5B53A]/60">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover" />
        </div>
        <div className="text-center">
          <p className="font-editorial text-xl font-semibold">Kalyana Virundhu Leaf</p>
          <p className="text-[10px] text-[#E5B53A]">Interactive Feast Course Menu</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'koorai-pattu' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#7A1F2B] text-[#FBF4E4]">
        <div className="h-2.5 w-full bg-[#DEB55A]" />
        <div className="flex-1 overflow-hidden p-3">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full border border-[#DEB55A] object-cover" />
        </div>
        <div className="px-4 pb-3 text-center">
          <p className="font-editorial text-xl font-semibold">Koorai Pattu Silk</p>
          <p className="text-[10px] text-[#DEB55A]">Live Kandaangi Swatch Loom</p>
        </div>
        <div className="h-2.5 w-full bg-[#DEB55A]" />
      </div>
    );
  }

  if (template.slug === 'thinnai-ledger') {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between border-[8px] border-[#8B2622] bg-[#F9F2DF] p-4 text-[#1F2D4A]">
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#8B2622]">Kanaku Puthagam</span>
        <div className="my-2 flex flex-1 flex-col items-center justify-center border-y-2 border-[#8B2622]/40 text-center" style={{ backgroundImage: 'repeating-linear-gradient(180deg, transparent 0px, transparent 15px, rgba(130,158,184,0.35) 16px)' }}>
          <div className="flex h-16 w-16 rotate-[-6deg] items-center justify-center rounded-full border-2 border-[#8B2622] font-mono text-[9px] font-bold text-[#8B2622]">
            VERIFIED
          </div>
          <p className="font-editorial mt-4 text-2xl font-semibold">Nagarathar Ledger</p>
        </div>
        <span className="text-center text-[10px] opacity-75">Open Two-Page Account Book</span>
      </div>
    );
  }

  if (template.slug === 'pillayarpatti-gopuram' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#221C18] p-3 text-[#E4CCA3]">
        <div className="flex-1 overflow-hidden border-2 border-[#D9AB52]">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover" />
        </div>
        <div className="pt-3 text-center">
          <p className="font-editorial text-xl font-semibold text-[#D9AB52]">Pillayarpatti Arch</p>
          <p className="text-[10px] opacity-80">4-Ring Prakaram & Temple Bell</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'manjal-pathirigai') {
    return (
      <div className="relative flex aspect-[3/4] w-full flex-col items-center justify-between border-4 border-double border-[#9E2118] bg-[#FFF8E5] p-6 text-center text-[#3B1810]">
        <span className="absolute left-1 top-1 h-6 w-6 rounded-full bg-[#E6B84C]/60 blur-[2px]" />
        <span className="absolute right-1 top-1 h-6 w-6 rounded-full bg-[#E6B84C]/60 blur-[2px]" />
        <span className="text-[10px] font-bold text-[#9E2118]">உ · சுபம்</span>
        <div>
          <p className="font-tamil-script text-xs font-semibold text-[#2E5A36]">மஞ்சள் பத்திரிகை</p>
          <p className="font-editorial mt-2 text-2xl font-bold text-[#9E2118]">Manjal Pathirigai</p>
          <p className="mt-2 text-[10px] opacity-75">3-Fold Gatefold Tamil Card</p>
        </div>
        <span className="text-[10px] font-semibold text-[#2E5A36]">Left & Right Folding Wings</span>
      </div>
    );
  }

  if (template.slug === 'seervaisai-chests' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#3B241A] p-4 text-[#F4EDE0]">
        <span className="text-center text-[9px] uppercase tracking-[0.22em] text-[#CE9C43]">Seervaisai Trousseau</span>
        <div className="my-2 flex-1 overflow-hidden border-2 border-[#CE9C43]">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover" />
        </div>
        <div className="text-center">
          <p className="font-editorial text-xl font-semibold">Heirloom Brass Chests</p>
          <p className="text-[10px] text-[#CE9C43]">6 Clickable Rosewood Drawers</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'kaikudai-kolam') {
    return (
      <div className="flex aspect-[3/4] w-full flex-col items-center justify-between bg-[#7D2F26] p-6 text-center text-[#FAF7F2]">
        <span className="text-[9px] uppercase tracking-[0.22em] text-[#FAD496]">Red-Oxide Courtyard</span>
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <circle cx="60" cy="60" r="50" fill="none" stroke="#FAF7F2" strokeWidth="1.2" strokeDasharray="4 4" />
          <path d="M60 12 L78 42 L108 60 L78 78 L60 108 L42 78 L12 60 L42 42 Z" fill="none" stroke="#FAF7F2" strokeWidth="2" />
          <circle cx="60" cy="60" r="18" fill="none" stroke="#E08E2B" strokeWidth="2" />
        </svg>
        <div>
          <p className="font-editorial text-xl font-semibold">Margazhi Kolam Hub</p>
          <p className="text-[10px] text-[#FAD496]">Radial Interactive Sikku Kolam</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'karaikudi-postcards' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between border-[8px] border-[#EFE4CE] bg-[#FAF4E8] p-4 text-[#3D2B1F]">
        <div className="flex items-center justify-between font-mono text-[8px] font-bold text-[#8E2929]">
          <span>AIR MAIL</span>
          <span>630001</span>
        </div>
        <div className="my-2 flex-1 overflow-hidden border-2 border-white shadow-sm">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover" />
        </div>
        <div className="text-center">
          <p className="font-editorial text-xl font-semibold text-[#1C4E52]">Karaikudi Postcards</p>
          <p className="text-[10px] text-[#8E2929]">Stamped Stack · Flip Reply</p>
        </div>
      </div>
    );
  }

  // Custom bespoke previews for the 10 unique concept templates (11–20)
  if (template.slug === 'madras-broadsheet' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#F3ECE0] p-4 text-[#1A1714]">
        <div className="border-y-2 border-[#1A1714] py-1.5 text-center">
          <p className="text-[8px] tracking-[0.22em] uppercase text-[#8B3A2B]">Special Wedding Edition</p>
          <p className="font-playfair-script text-base font-bold leading-tight">The Wedding Chronicle</p>
        </div>
        <div className="my-2 flex-1 overflow-hidden border border-[#1A1714]/30">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover grayscale contrast-110 transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-[#1A1714]/30 pt-2 text-[9px] leading-tight">
          <span className="font-semibold">3-Column Front Page</span>
          <span className="text-right text-[#8B3A2B]">Clip-Out RSVP</span>
        </div>
      </div>
    );
  }

  if (template.slug === 'boarding-pass' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#F4F6F9] p-4 text-[#13263E]">
        <div className="h-1/2 overflow-hidden border border-[#13263E]/15">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="relative -mt-6 flex flex-1 flex-col justify-between border border-[#13263E]/15 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.18em] text-[#B9935A]">
            <span>Boarding Pass</span>
            <Plane className="h-3.5 w-3.5" />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-editorial text-2xl font-semibold">LOVE</span>
            <span className="h-px flex-1 mx-2 border-t border-dashed border-[#13263E]/35" />
            <span className="font-editorial text-2xl font-semibold">MAA</span>
          </div>
          <p className="border-t border-dashed border-[#13263E]/25 pt-2 text-[10px] text-[#13263E]/65">
            Gate Tabs · Barcode Stub · Check-In
          </p>
        </div>
      </div>
    );
  }

  if (template.slug === 'palm-leaf-olai') {
    return (
      <div className="flex aspect-[3/4] w-full flex-col items-center justify-center bg-[#2D1C12] p-5 text-center">
        <div className="h-2.5 w-full rounded-full bg-gradient-to-b from-[#6B3E23] to-[#3A2010]" />
        <div className="my-2.5 flex w-full flex-1 flex-col items-center justify-between rounded-[18px] border border-[#A6834D] bg-[#E9D3A3] px-4 py-6 text-[#3A2314]">
          <span className="font-tamil-script text-[10px] font-semibold text-[#8F2D1E]">ஓலைச் சுவடி</span>
          <div>
            <p className="font-editorial text-2xl font-semibold leading-tight">Olai Suvadi</p>
            <p className="mt-1 text-[10px] opacity-80">Interactive Flip Leaves</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="h-3 w-3 rounded-full border border-[#6B3E23] bg-[#2D1C12]" />
            <span className="h-px w-10 bg-[#8F2D1E]/55" />
            <span className="h-3 w-3 rounded-full border border-[#6B3E23] bg-[#2D1C12]" />
          </div>
        </div>
        <div className="h-2.5 w-full rounded-full bg-gradient-to-b from-[#6B3E23] to-[#3A2010]" />
      </div>
    );
  }

  if (template.slug === 'cinema-premiere' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#0B0D12] p-4 text-[#E8E4DC]">
        <p className="text-center text-[9px] tracking-[0.28em] uppercase text-[#D6A64F]">Premiere Poster</p>
        <div className="my-2 border-y-4 border-black">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="text-center">
          <p className="font-cinzel-script text-xl tracking-[0.12em]">Cinema Premiere</p>
          <p className="mt-1 text-[9px] font-mono text-[#D6A64F]">35mm Filmstrip · Admit One</p>
        </div>
        <div className="border-t border-dotted border-[#D6A64F]/40 pt-2 text-center text-[9px] opacity-60">
          Cast Credits & Screening Times
        </div>
      </div>
    );
  }

  if (template.slug === 'vinyl-sangeet') {
    return (
      <div className="relative flex aspect-[3/4] w-full flex-col items-center justify-between overflow-hidden bg-[#1E1820] p-5 text-[#F5EEE2]">
        <span className="text-[9px] font-mono tracking-[0.22em] uppercase text-[#E2A25D]">LP Gatefold · Side A/B</span>
        <div className="relative flex h-40 w-40 items-center justify-center rounded-full shadow-xl transition-transform duration-700 group-hover:rotate-45" style={{ background: 'repeating-radial-gradient(circle, #111 0px, #111 3px, #211d26 4px, #111 6px)' }}>
          <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full bg-[#E2A25D] text-[#1E1820]">
            <Disc3 className="h-5 w-5" />
            <span className="mt-0.5 text-[7px] font-bold">SIDE A</span>
          </div>
        </div>
        <div className="text-center">
          <p className="font-playfair-script text-2xl">Vinyl Sangeet</p>
          <p className="mt-1 text-[10px] text-[#E2A25D]/85">Spinning Record & Tracklist</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'botanical-herbarium' && template.artworkUrl) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col justify-between bg-[#F6F7F2] p-4 text-[#2F4538]">
        <div className="flex items-center justify-between font-mono text-[8px] uppercase text-[#6B5848]">
          <span>Plate No. 14</span>
          <span>Herbarium</span>
        </div>
        <div className="relative my-2 border border-[#2F4538]/15 bg-white p-2">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="text-center">
          <p className="font-editorial text-2xl font-medium">Botanical Herbarium</p>
          <p className="mt-1 text-[10px] text-[#6B5848]">70/30 Margin Notes · Postcard</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'kochi-backwaters' && template.artworkUrl) {
    return (
      <div className="grid aspect-[3/4] w-full grid-cols-12 overflow-hidden bg-[#F2F6F4]">
        <div className="relative col-span-7 overflow-hidden">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D3439]/90 to-transparent p-3 text-[#F2F6F4]">
            <p className="font-editorial text-lg leading-tight">Kochi Backwaters</p>
          </div>
        </div>
        <div className="col-span-5 flex flex-col justify-between p-3 text-[#0D3439]">
          <span className="text-[8px] font-medium uppercase tracking-[0.18em] text-[#C98C4E]">50/50 Split</span>
          <div className="space-y-2">
            <div className="h-px w-8 bg-[#C98C4E]" />
            <p className="text-[10px] font-medium leading-snug">Pinned Poster & Scrolling Story</p>
            <div className="h-1 w-full bg-[#0D3439]/12" />
            <div className="h-1 w-3/4 bg-[#0D3439]/12" />
          </div>
          <span className="text-[9px] opacity-60">Lagoon · Lamp</span>
        </div>
      </div>
    );
  }

  if (template.slug === 'lantern-sky') {
    return (
      <div className="relative flex aspect-[3/4] w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#091120] via-[#0F1A2E] to-[#1A2438] p-5 text-[#EEF1F7]">
        <span className="text-[9px] tracking-[0.26em] uppercase text-[#F4B860]">Night Sky Wishes</span>
        <div className="relative flex h-36 w-full items-center justify-center">
          <div className="flex h-16 w-12 flex-col items-center justify-center rounded-t-xl rounded-b-md border border-[#FFE1A6]/70 text-[#2B1606] shadow-[0_0_26px_rgba(244,184,96,0.6)]" style={{ background: 'radial-gradient(circle at 50% 65%, #FFF4D2 0%, #F4B860 65%, #C76E28 100%)' }}>
            <Flame className="h-4 w-4" />
          </div>
          <div className="absolute left-6 top-2 h-8 w-6 rounded-t-lg rounded-b-sm bg-[#F4B860]/75 shadow-[0_0_14px_rgba(244,184,96,0.45)]" />
          <div className="absolute right-8 bottom-3 h-10 w-7 rounded-t-lg rounded-b-sm bg-[#F4B860]/85 shadow-[0_0_18px_rgba(244,184,96,0.5)]" />
        </div>
        <div className="text-center">
          <p className="font-editorial text-2xl">Lantern Sky</p>
          <p className="mt-1 text-[10px] text-[#F4B860]">Release Floating Lanterns</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'magazine-issue' && template.artworkUrl) {
    return (
      <div className="relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden bg-white p-4 text-[#111111]">
        <p className="text-center font-editorial text-2xl font-semibold tracking-[0.26em] uppercase">Atelier</p>
        <div className="my-2 flex-1 overflow-hidden border border-[#111111]/10">
          <SafeImage src={template.artworkUrl} alt={template.name} eager className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="flex items-center justify-between text-[9px] font-medium">
          <span>Tabbed Magazine Issue</span>
          <span className="text-[#9E2A2B]">01–05</span>
        </div>
      </div>
    );
  }

  if (template.slug === 'panchangam-calendar') {
    return (
      <div className="flex aspect-[3/4] w-full flex-col overflow-hidden border-2 border-[#A64212] bg-white text-[#2A1B12]">
        <div className="bg-[#A64212] px-3 py-1.5 text-center text-[9px] font-semibold tracking-[0.18em] uppercase text-white">
          February 2027 · Muhurtham
        </div>
        <div className="flex flex-1 flex-col items-center justify-center bg-[#FFF9EE] p-4 text-center">
          <p className="font-editorial tabular-nums text-7xl font-bold leading-none text-[#A64212]">14</p>
          <p className="mt-1 text-xs font-semibold text-[#1B4D47]">Sunday · Shubham</p>
          <p className="mt-3 text-[10px] opacity-75">Clickable Month Grid</p>
        </div>
        <div className="border-t border-[#A64212]/25 px-3 py-2 text-center font-tamil-script text-[10px] font-medium text-[#1B4D47]">
          பஞ்சாங்கம் நாள்காட்டி
        </div>
      </div>
    );
  }

  if (template.artworkUrl) {
    const isLightArtworkCenter =
      template.slug === 'floral-romance' || template.slug === 'chettinad-heritage';

    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        <SafeImage
          src={template.artworkUrl}
          alt={template.name}
          eager
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          fallbackTitle={template.name}
          fallbackBg={template.palette.background}
          fallbackAccent={template.palette.accent}
        />
        <div
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center"
          style={{
            background: isLightArtworkCenter
              ? 'radial-gradient(circle at 50% 52%, rgba(252,248,244,0.68) 0%, rgba(252,248,244,0.18) 52%, transparent 80%)'
              : 'radial-gradient(circle at 50% 52%, rgba(25,8,12,0.52) 0%, rgba(25,8,12,0.15) 55%, transparent 85%)',
          }}
        >
          <span
            className="text-[10px] font-medium tracking-[0.24em] uppercase"
            style={{
              color: isLightArtworkCenter ? '#5D3D38' : template.palette.accent,
            }}
          >
            {template.number} · {template.category}
          </span>
          <span
            className="font-editorial mt-2 text-[26px] font-semibold leading-tight"
            style={{
              color: isLightArtworkCenter ? '#221817' : '#FAF3E6',
              textShadow: isLightArtworkCenter ? '0 1px 10px rgba(255,255,255,0.65)' : '0 2px 12px rgba(0,0,0,0.45)',
            }}
          >
            {template.name}
          </span>
          <span
            className="font-tamil-script mt-1.5 text-[11px] font-medium"
            style={{
              color: isLightArtworkCenter ? '#4A312D' : '#EEDBA8',
            }}
          >
            {template.tamilName}
          </span>
        </div>
      </div>
    );
  }

  if (template.slug === 'our-love-story' && template.previewImageUrl) {
    return (
      <div
        className="relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden p-5"
        style={{ backgroundColor: template.palette.background }}
      >
        <div className="aspect-[4/3] w-full overflow-hidden border border-[#C49A6C]/45">
          <SafeImage
            src={template.previewImageUrl}
            alt={template.name}
            eager
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            fallbackTitle={template.name}
          />
        </div>
        <div className="pt-4 text-center">
          <p className="text-[10px] tracking-[0.24em] uppercase text-[#7D4245]">
            Chapter I · Keepsake
          </p>
          <p className="font-playfair-script mt-1 text-2xl font-medium text-[#2B1F1E]">
            Our Love Story
          </p>
          <div className="mx-auto mt-3 h-px w-12 bg-[#C49A6C]" />
          <p className="mt-2 text-[11px] text-[#7A625D]">Timeline · Photos · Vows</p>
        </div>
      </div>
    );
  }

  if (template.slug === 'eternal-elegance') {
    return (
      <div className="relative flex aspect-[3/4] w-full flex-col items-center justify-between border border-[#D8B878]/35 bg-[#F8F4EC] p-7 text-center">
        <span className="text-[10px] tracking-[0.28em] uppercase text-[#9E7B3A]">
          No. 04 · Minimal
        </span>
        <div className="flex flex-col items-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#B8924B]/70">
            <span className="font-editorial text-xl italic text-[#171717]">E & E</span>
          </div>
          <p className="font-editorial mt-5 text-3xl font-semibold tracking-tight text-[#171717]">
            Eternal
            <br />
            Elegance
          </p>
          <div className="mt-4 h-px w-14 bg-[#B8924B]" />
        </div>
        <span className="text-[11px] tracking-[0.14em] text-[#6B655B]">
          Ivory & Champagne Gold
        </span>
      </div>
    );
  }

  if (template.slug === 'divine-blessings') {
    return (
      <div className="relative flex aspect-[3/4] w-full flex-col items-center justify-between bg-[#FFF7EA] p-5 text-center">
        <div className="flex h-full w-full flex-col items-center justify-between border border-[#C98A1F]/45 px-4 py-6">
          <span className="text-[10px] font-medium tracking-[0.24em] uppercase text-[#9A3F12]">
            Shubh Vivaah
          </span>
          <div className="flex flex-col items-center">
            <GaneshaEmblem color="#9A3F12" accent="#C98A1F" className="h-20 w-20" />
            <p className="font-cinzel-script mt-4 text-xl font-semibold tracking-wide text-[#3A1F10]">
              Divine Blessings
            </p>
            <KolamDivider color="#C98A1F" className="mt-2 scale-75" />
          </div>
          <span className="text-[11px] text-[#7B5439]">Saffron & Antique Gold</span>
        </div>
      </div>
    );
  }

  if (template.slug === 'sacred-vows') {
    return (
      <div className="relative flex aspect-[3/4] w-full flex-col items-center justify-between bg-[#FAF9F6] p-7 text-center">
        <span className="text-[10px] tracking-[0.24em] uppercase text-[#4A554E]">
          Holy Matrimony
        </span>
        <div className="flex flex-col items-center">
          <CathedralArchMotif color="#C4A876" leafColor="#4A554E" className="h-24 w-32" />
          <p className="font-playfair-script mt-4 text-2xl font-medium text-[#232825]">Sacred Vows</p>
        </div>
        <span className="text-[11px] text-[#6B736E]">Alabaster & Olive Wreath</span>
      </div>
    );
  }

  if (template.slug === 'noor-nikah') {
    return (
      <div className="relative flex aspect-[3/4] w-full flex-col items-center justify-between bg-[#0F2A22] p-5 text-center">
        <div className="flex h-full w-full flex-col items-center justify-between border border-[#DCC07E]/50 px-4 py-6">
          <span className="text-[10px] tracking-[0.24em] uppercase text-[#DCC07E]">
            Bismillah
          </span>
          <div className="flex flex-col items-center">
            <IslamicGeometricStar color="#DCC07E" size={96} />
            <p className="font-cinzel-script mt-4 text-xl tracking-wider text-[#F5EFE1]">
              Noor Nikah
            </p>
          </div>
          <span className="text-[11px] text-[#BAC6BC]">Emerald & Gold Lattice</span>
        </div>
      </div>
    );
  }

  // Grand Celebration (10)
  return (
    <div className="relative flex aspect-[3/4] w-full flex-col items-center justify-between bg-[#111111] p-5 text-center">
      <div className="flex h-full w-full flex-col items-center justify-between border border-[#D8B878]/55 px-4 py-6">
        <span className="text-[10px] tracking-[0.28em] uppercase text-[#D8B878]">
          Black Tie · Gala
        </span>
        <div className="flex flex-col items-center">
          <ArtDecoCrest color="#D8B878" className="scale-95" />
          <p className="font-cinzel-script mt-4 text-xl tracking-[0.12em] text-[#F8F4EC]">
            Grand
            <br />
            Celebration
          </p>
        </div>
        <span className="text-[11px] tracking-[0.14em] text-[#B5AC9B]">
          Obsidian & Burnished Gold
        </span>
      </div>
    </div>
  );
}
