import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { HarmonyMode, HarmonicColor } from './types';
import { generateHarmonies } from './paletteLogic';

interface HarmonicPaletteGeneratorProps {
  onColorsGenerated: (colors: string[]) => void;
}

const HARMONY_MODES: Array<{ mode: HarmonyMode; label: string; desc: string }> = [
  { mode: 'complementary', label: 'Complementary', desc: 'Opposite on color wheel (180°)' },
  { mode: 'analogous', label: 'Analogous', desc: 'Neighboring hues (±30°)' },
  { mode: 'triadic', label: 'Triadic', desc: 'Equilateral triangle (120°)' },
  { mode: 'tetradic', label: 'Tetradic', desc: 'Double complementary (90°)' },
  { mode: 'split-complementary', label: 'Split-Comp', desc: 'Base + two adjacent to complement' },
  { mode: 'monochromatic', label: 'Monochromatic', desc: 'Single hue with varied tints & shades' },
];

export const HarmonicPaletteGenerator: React.FC<HarmonicPaletteGeneratorProps> = ({
  onColorsGenerated,
}) => {
  const [baseHex, setBaseHex] = useState<string>('#635bff');
  const [activeMode, setActiveMode] = useState<HarmonyMode>('triadic');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const harmonies: HarmonicColor[] = generateHarmonies(baseHex, activeMode);

  const handleModeChange = (mode: HarmonyMode) => {
    setActiveMode(mode);
    const newHarmonies = generateHarmonies(baseHex, mode);
    onColorsGenerated(newHarmonies.map((h) => h.hex));
  };

  const handleBaseChange = (hex: string) => {
    setBaseHex(hex);
    if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
      const newHarmonies = generateHarmonies(hex, activeMode);
      onColorsGenerated(newHarmonies.map((h) => h.hex));
    }
  };

  const handleCopy = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Base Color Picker & Mode Selector */}
      <div className="space-y-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-xs sm:p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center">
              <input
                type="color"
                value={baseHex}
                onChange={(e) => handleBaseChange(e.target.value)}
                className="h-10 w-10 cursor-pointer rounded-xl border border-outline-variant/80 bg-surface p-0.5"
              />
            </div>
            <div>
              <label
                htmlFor="base-hex-input"
                className="block text-[11px] font-semibold tracking-wider text-outline uppercase"
              >
                Base Color
              </label>
              <input
                id="base-hex-input"
                type="text"
                value={baseHex}
                onChange={(e) => handleBaseChange(e.target.value)}
                maxLength={7}
                className="w-20 bg-transparent font-mono text-sm font-bold text-on-surface uppercase focus:outline-none"
              />
            </div>
          </div>

          {/* Quick Base Color Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            {['#635bff', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#3b82f6'].map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => handleBaseChange(hex)}
                className="h-6 w-6 rounded-lg border border-black/10 shadow-2xs transition-transform hover:scale-110 dark:border-white/10"
                style={{ backgroundColor: hex }}
                title={`Set base ${hex}`}
              />
            ))}
          </div>
        </div>

        {/* Harmony Mode Pills */}
        <div className="grid grid-cols-2 gap-2 border-t border-outline-variant/40 pt-2 sm:grid-cols-3 lg:grid-cols-6">
          {HARMONY_MODES.map(({ mode, label, desc }) => (
            <button
              key={mode}
              type="button"
              onClick={() => handleModeChange(mode)}
              title={desc}
              className={`rounded-xl border p-2.5 text-left transition-all ${
                activeMode === mode
                  ? 'border-primary bg-primary text-white shadow-xs'
                  : 'border-outline-variant/50 bg-surface text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              <div className="text-xs leading-tight font-bold">{label}</div>
              <div
                className={`mt-0.5 truncate text-[9px] ${
                  activeMode === mode ? 'text-white/80' : 'text-outline'
                }`}
              >
                {desc.split('(')[1]?.replace(')', '') || desc}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Generated Harmonies Swatches */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {harmonies.map((c) => (
          <div
            key={c.hex + c.label}
            onClick={() => handleCopy(c.hex)}
            className="group cursor-pointer overflow-hidden rounded-2xl border border-outline-variant/60 bg-surface shadow-xs transition-all hover:shadow-md"
          >
            <div
              className="relative flex h-28 items-end p-2.5 transition-transform group-hover:scale-[1.02] sm:h-32"
              style={{ backgroundColor: c.hex }}
            >
              <span className="rounded-md bg-black/45 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                {c.label}
              </span>
              <button
                type="button"
                className="absolute top-2.5 right-2.5 rounded-md bg-black/40 p-1 text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100"
                title="Copy Hex"
              >
                {copiedHex === c.hex ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="space-y-1 p-3">
              <div className="flex justify-between font-mono text-xs font-bold text-on-surface uppercase">
                <span>{c.hex}</span>
                <span className="text-[10px] font-normal text-outline">H: {c.hsl.h}°</span>
              </div>
              <div className="font-mono text-[10px] text-outline">
                RGB({c.rgb.r}, {c.rgb.g}, {c.rgb.b})
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
