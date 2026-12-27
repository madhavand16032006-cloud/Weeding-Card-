import { useEffect, useState } from 'react';
import { Check, Moon, RotateCcw, Sun } from 'lucide-react';
import type { InvitationThemeConfig, TemplateColorPalette } from '../types/index.ts';
import {
  WEDDING_COLOR_PRESETS,
  flipLightDarkTheme,
  isDarkHex,
  isThemeModified,
  normalizeHex,
} from '../utils/colorThemes.ts';

interface ColorThemePanelProps {
  templatePalette: TemplateColorPalette;
  value: Pick<InvitationThemeConfig, 'backgroundColor' | 'textColor' | 'accentColor'>;
  onChange: (next: Pick<InvitationThemeConfig, 'backgroundColor' | 'textColor' | 'accentColor'>) => void;
  compact?: boolean;
}

function HexColorInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  const [draft, setDraft] = useState(normalizeHex(value));

  useEffect(() => {
    setDraft(normalizeHex(value));
  }, [value]);

  const handleTextChange = (raw: string) => {
    const cleaned = raw.startsWith('#') ? raw : `#${raw}`;
    setDraft(cleaned.slice(0, 7));
    if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) {
      onChange(cleaned.toUpperCase());
    }
  };

  return (
    <div className="space-y-1">
      <span className="block text-[11px] font-medium text-[#171717]/65">{label}</span>
      <div className="flex items-center border border-[#171717]/15 bg-white">
        <label className="relative h-8 w-8 shrink-0 cursor-pointer border-r border-[#171717]/12">
          <input
            type="color"
            value={normalizeHex(value)}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            aria-label={`${label} colour picker`}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
          <span
            className="block h-full w-full"
            style={{ backgroundColor: normalizeHex(value) }}
          />
        </label>
        <input
          type="text"
          value={draft}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={() => setDraft(normalizeHex(value))}
          aria-label={`${label} hex value`}
          className="w-full min-w-0 bg-transparent px-2 py-1 font-mono text-[11px] uppercase text-[#171717] focus:outline-none"
        />
      </div>
    </div>
  );
}

export function ColorThemePanel({
  templatePalette,
  value,
  onChange,
  compact = false,
}: ColorThemePanelProps) {
  const modified = isThemeModified(value, templatePalette);
  const currentlyDark = isDarkHex(value.backgroundColor);

  const isPresetActive = (bg: string, text: string, accent: string) =>
    normalizeHex(value.backgroundColor) === normalizeHex(bg) &&
    normalizeHex(value.textColor) === normalizeHex(text) &&
    normalizeHex(value.accentColor) === normalizeHex(accent);

  const handleReset = () => {
    onChange({
      backgroundColor: normalizeHex(templatePalette.background),
      textColor: normalizeHex(templatePalette.text),
      accentColor: normalizeHex(templatePalette.accent),
    });
  };

  const handleFlip = () => {
    onChange(flipLightDarkTheme(value));
  };

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#171717]">Colour Theme</p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleFlip}
            title={currentlyDark ? 'Switch to light tone' : 'Switch to dark tone'}
            className="inline-flex items-center gap-1 border border-[#171717]/15 bg-white px-2 py-1 text-[10px] font-medium text-[#171717]/80 transition-colors hover:border-[#171717] hover:text-[#171717]"
          >
            {currentlyDark ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
            {currentlyDark ? 'Light' : 'Dark'}
          </button>
          {modified && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 border border-[#702C38]/30 bg-[#702C38]/5 px-2 py-1 text-[10px] font-medium text-[#702C38] transition-colors hover:bg-[#702C38]/10"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Original Template Palette */}
      <button
        type="button"
        onClick={handleReset}
        className={`flex w-full items-center justify-between border px-3 py-2 text-left transition-colors ${
          !modified
            ? 'border-[#702C38] bg-[#F8F4EC]'
            : 'border-[#171717]/15 bg-white hover:border-[#171717]/40'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className="flex -space-x-1">
            {[templatePalette.background, templatePalette.primary, templatePalette.accent].map(
              (c, idx) => (
                <span
                  key={idx}
                  className="h-4 w-4 rounded-full border border-black/15"
                  style={{ backgroundColor: c }}
                />
              )
            )}
          </span>
          <div>
            <p className="text-xs font-medium text-[#171717] leading-tight">Original Suite</p>
            <p className="text-[10px] text-[#171717]/55">Designer signature colours</p>
          </div>
        </div>
        {!modified && <Check className="h-3.5 w-3.5 text-[#702C38]" />}
      </button>

      {/* Curated Wedding Palettes */}
      <div className="grid grid-cols-2 gap-1.5">
        {WEDDING_COLOR_PRESETS.map((preset) => {
          const active = isPresetActive(
            preset.backgroundColor,
            preset.textColor,
            preset.accentColor
          );
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onChange({
                  backgroundColor: preset.backgroundColor,
                  textColor: preset.textColor,
                  accentColor: preset.accentColor,
                })
              }
              className={`flex items-center justify-between gap-1.5 border px-2.5 py-2 text-left transition-colors ${
                active
                  ? 'border-[#702C38] bg-[#F8F4EC]'
                  : 'border-[#171717]/12 bg-white hover:border-[#171717]/40'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                    style={{ backgroundColor: preset.backgroundColor }}
                  />
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                    style={{ backgroundColor: preset.accentColor }}
                  />
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                    style={{ backgroundColor: preset.textColor }}
                  />
                </div>
                <p className="mt-1 truncate text-[11px] font-medium text-[#171717]">
                  {preset.name}
                </p>
              </div>
              {active && <Check className="h-3 w-3 shrink-0 text-[#702C38]" />}
            </button>
          );
        })}
      </div>

      {/* Custom Exact Colour Pickers */}
      <div className="border-t border-[#171717]/10 pt-3">
        <p className="mb-2 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#171717]/55">
          Custom Colours
        </p>
        <div className={`grid gap-2 ${compact ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-3'}`}>
          <HexColorInput
            label="Background"
            value={value.backgroundColor}
            onChange={(hex) => onChange({ ...value, backgroundColor: hex })}
          />
          <HexColorInput
            label="Text"
            value={value.textColor}
            onChange={(hex) => onChange({ ...value, textColor: hex })}
          />
          <HexColorInput
            label="Accent"
            value={value.accentColor}
            onChange={(hex) => onChange({ ...value, accentColor: hex })}
          />
        </div>
      </div>
    </div>
  );
}
