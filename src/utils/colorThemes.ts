import type { InvitationThemeConfig, TemplateColorPalette } from '../types/index.ts';

export interface ColorThemePreset {
  id: string;
  name: string;
  swatchLabel: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
}

/**
 * Curated luxury palettes tuned for South Indian, royal, floral, and modern weddings.
 * Every preset maintains comfortable reading contrast between background and text.
 */
export const WEDDING_COLOR_PRESETS: ColorThemePreset[] = [
  {
    id: 'royal-maroon',
    name: 'Royal Maroon',
    swatchLabel: 'Ivory · Maroon · Gold',
    backgroundColor: '#F8F4EC',
    textColor: '#2A181B',
    accentColor: '#702C38',
  },
  {
    id: 'temple-sandal',
    name: 'Temple Sandal',
    swatchLabel: 'Sandal · Bronze · Gold',
    backgroundColor: '#FBF4E4',
    textColor: '#2C1A10',
    accentColor: '#9E5820',
  },
  {
    id: 'peacock-emerald',
    name: 'Peacock Emerald',
    swatchLabel: 'Mint · Emerald · Gold',
    backgroundColor: '#F2F7F5',
    textColor: '#122623',
    accentColor: '#0F5E53',
  },
  {
    id: 'kanchi-crimson',
    name: 'Kanchi Crimson',
    swatchLabel: 'Silk · Crimson · Zari',
    backgroundColor: '#FFF5F1',
    textColor: '#2D1418',
    accentColor: '#A61C3C',
  },
  {
    id: 'lotus-rose',
    name: 'Lotus Rose',
    swatchLabel: 'Blush · Rose · Copper',
    backgroundColor: '#FDF4F6',
    textColor: '#331E26',
    accentColor: '#B55374',
  },
  {
    id: 'turmeric-saffron',
    name: 'Haldi Saffron',
    swatchLabel: 'Warm · Saffron · Amber',
    backgroundColor: '#FEF8E8',
    textColor: '#2E1E0A',
    accentColor: '#C46D12',
  },
  {
    id: 'peacock-sapphire',
    name: 'Peacock Sapphire',
    swatchLabel: 'Ivory · Sapphire · Gold',
    backgroundColor: '#F3F6FA',
    textColor: '#1A2B44',
    accentColor: '#1F4E79',
  },
  {
    id: 'heritage-emerald',
    name: 'Heritage Emerald',
    swatchLabel: 'Cream · Emerald · Gold',
    backgroundColor: '#F5F4EE',
    textColor: '#17342C',
    accentColor: '#1B5E4B',
  },
];

/**
 * Templates 01-10 read `theme.backgroundColor`, `theme.textColor`, and `theme.accentColor`
 * directly across their entire layouts, so they recolor natively without any CSS filter.
 */
export const NATIVE_THEMED_SLUGS = new Set<string>([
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
]);

export function normalizeHex(hex: string, fallback = '#702C38'): string {
  const cleaned = (hex || '').trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  return fallback.toUpperCase();
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const n = normalizeHex(hex).slice(1);
  return {
    r: parseInt(n.slice(0, 2), 16),
    g: parseInt(n.slice(2, 4), 16),
    b: parseInt(n.slice(4, 6), 16),
  };
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  return { h, s, l };
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHsl(r, g, b);
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linear = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function isDarkHex(hex: string): boolean {
  return getRelativeLuminance(hex) < 0.32;
}

export function isThemeModified(
  theme: Pick<InvitationThemeConfig, 'backgroundColor' | 'textColor' | 'accentColor'>,
  palette: TemplateColorPalette
): boolean {
  return (
    normalizeHex(theme.backgroundColor) !== normalizeHex(palette.background) ||
    normalizeHex(theme.textColor) !== normalizeHex(palette.text) ||
    normalizeHex(theme.accentColor) !== normalizeHex(palette.accent)
  );
}

function shortestHueDelta(fromHue: number, toHue: number): number {
  let delta = ((toHue - fromHue) % 360 + 540) % 360 - 180;
  if (Math.abs(delta) < 1) delta = 0;
  return Math.round(delta);
}

export interface ComputedThemeFilter {
  outerFilter: string;
  imgCounterFilter: string;
  isInverted: boolean;
}

/**
 * Computes a harmonious CSS filter transform for bespoke templates (11-50) whose inner markup
 * uses rich custom palettes, along with an inverse counter-filter so photos stay natural.
 * Returns null for native-themed templates (01-10) or when the original palette is active.
 */
export function getThemeFilterStyles(
  templateSlug: string,
  palette: TemplateColorPalette,
  theme: Pick<InvitationThemeConfig, 'backgroundColor' | 'textColor' | 'accentColor'>
): ComputedThemeFilter | null {
  if (NATIVE_THEMED_SLUGS.has(templateSlug)) {
    return null;
  }
  if (!isThemeModified(theme, palette)) {
    return null;
  }

  const baseBgDark = isDarkHex(palette.background);
  const targetBgDark = isDarkHex(theme.backgroundColor);
  const isInverted = baseBgDark !== targetBgDark;

  const baseAccent = hexToHsl(palette.accent);
  const basePrimary = hexToHsl(palette.primary);
  const sourceHsl = baseAccent.s >= 0.14 ? baseAccent : basePrimary;
  const targetHsl = hexToHsl(theme.accentColor);

  let hueDelta = shortestHueDelta(sourceHsl.h, targetHsl.h);
  // If user selected a dark↔light flip with the same accent, invert(1) hue-rotate(180deg) preserves hues.
  const satRatio = sourceHsl.s > 0.08 ? Math.max(0.45, Math.min(1.65, targetHsl.s / sourceHsl.s)) : 1;
  const satRounded = Number(satRatio.toFixed(2));

  const targetBgL = hexToHsl(theme.backgroundColor).l;
  const baseBgL = hexToHsl(palette.background).l;
  const rawBriDiff = isInverted ? 0 : (targetBgL - baseBgL) * 0.25;
  const briRounded = Number(Math.max(0.88, Math.min(1.12, 1 + rawBriDiff)).toFixed(2));

  // If hue barely changed and only saturation/brightness changed, avoid needless rotation.
  const parts: string[] = [];
  const invParts: string[] = [];

  if (isInverted) {
    parts.push('invert(1) hue-rotate(180deg)');
  }
  if (Math.abs(hueDelta) >= 3) {
    parts.push(`hue-rotate(${hueDelta}deg)`);
  }
  if (Math.abs(satRounded - 1) >= 0.08) {
    parts.push(`saturate(${satRounded})`);
  }
  if (Math.abs(briRounded - 1) >= 0.03) {
    parts.push(`brightness(${briRounded})`);
  }

  if (parts.length === 0) {
    return null;
  }

  // Inverse order on real photographs so faces, silk sarees, and temple stonework look natural.
  if (Math.abs(briRounded - 1) >= 0.03) {
    invParts.push(`brightness(${Number((1 / briRounded).toFixed(2))})`);
  }
  if (Math.abs(satRounded - 1) >= 0.08) {
    invParts.push(`saturate(${Number((1 / satRounded).toFixed(2))})`);
  }
  if (Math.abs(hueDelta) >= 3) {
    invParts.push(`hue-rotate(${-hueDelta}deg)`);
  }
  if (isInverted) {
    invParts.push('hue-rotate(-180deg) invert(1)');
  }

  return {
    outerFilter: parts.join(' '),
    imgCounterFilter: invParts.join(' '),
    isInverted,
  };
}

/**
 * Generates a paired Light or Dark version of the current theme while preserving the accent color.
 */
export function flipLightDarkTheme(
  theme: Pick<InvitationThemeConfig, 'backgroundColor' | 'textColor' | 'accentColor'>
): Pick<InvitationThemeConfig, 'backgroundColor' | 'textColor' | 'accentColor'> {
  const currentlyDark = isDarkHex(theme.backgroundColor);
  if (currentlyDark) {
    return {
      backgroundColor: '#F8F4EC',
      textColor: '#1E1A18',
      accentColor: normalizeHex(theme.accentColor),
    };
  }
  return {
    backgroundColor: '#4A1923',
    textColor: '#F8F2E4',
    accentColor: normalizeHex(theme.accentColor),
  };
}
