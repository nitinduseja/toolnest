import React, { useState, useMemo } from 'react';
import { Copy, Check, AlertTriangle, ShieldCheck } from 'lucide-react';
import { parseHex, rgbToHex, rgbToHsl, getRelativeLuminance, getContrastRatio } from './colorLogic';
import { copyToClipboard } from '@/lib/clipboard';

export const ColorConverterTool: React.FC = () => {
  const [hexInput, setHexInput] = useState('#635BFF');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const parsed = useMemo(() => {
    try {
      const rgb = parseHex(hexInput);
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
      const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
      const lum = getRelativeLuminance(rgb.r, rgb.g, rgb.b);

      const contrastWhite = getContrastRatio(lum, 1.0);
      const contrastBlack = getContrastRatio(lum, 0.0);

      return {
        isValid: true,
        hex,
        rgb,
        hsl,
        rgbString: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
        hslString: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
        contrastWhite,
        contrastBlack,
        error: null,
      };
    } catch (err: unknown) {
      return {
        isValid: false,
        hex: '#000000',
        rgb: { r: 0, g: 0, b: 0 },
        hsl: { h: 0, s: 0, l: 0 },
        rgbString: '',
        hslString: '',
        contrastWhite: 1,
        contrastBlack: 1,
        error: err instanceof Error ? err.message : 'Invalid color format',
      };
    }
  }, [hexInput]);

  const handleCopy = async (val: string, key: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Visual Swatch and Direct Color Picker */}
      <div className="flex flex-col items-center gap-6 rounded-2xl border border-outline-variant bg-surface-container-low p-6 shadow-sm md:flex-row">
        <div
          className="group relative flex h-32 w-32 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-white/20 shadow-md transition-all"
          style={{ backgroundColor: parsed.isValid ? parsed.hex : '#222' }}
        >
          <input
            type="color"
            value={parsed.isValid ? parsed.hex : '#000000'}
            onChange={(e) => setHexInput(e.target.value.toUpperCase())}
            aria-label="Color Picker"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
          <span className="rounded bg-black/60 px-2 py-1 font-mono text-[11px] font-semibold text-white backdrop-blur-xs transition-opacity group-hover:opacity-100">
            Click to Pick
          </span>
        </div>

        <div className="flex-1 space-y-2 text-center md:text-left">
          <h2 className="font-mono text-xl font-bold tracking-wide text-on-surface">
            {parsed.isValid ? parsed.hex : 'Invalid Color'}
          </h2>
          <p className="text-xs text-on-surface-variant">
            Adjust the color using the native picker or type any valid HEX, RGB, or HSL value below.
          </p>
        </div>
      </div>

      {parsed.error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{parsed.error}</span>
        </div>
      )}

      {/* Formats Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* HEX */}
        <div className="space-y-2 rounded-xl border border-outline-variant bg-surface-container-low p-4">
          <div className="flex items-center justify-between text-xs text-outline">
            <span className="font-semibold uppercase">HEX Format</span>
            <button
              type="button"
              onClick={() => handleCopy(parsed.hex, 'hex')}
              className="flex items-center gap-1 text-primary hover:underline"
            >
              {copiedKey === 'hex' ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === 'hex' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <input
            type="text"
            value={hexInput}
            onChange={(e) => setHexInput(e.target.value)}
            className="h-10 w-full rounded-lg border border-outline-variant bg-surface px-3 font-mono text-xs text-on-surface focus:ring-2 focus:ring-primary-container focus:outline-none"
          />
        </div>

        {/* RGB */}
        <div className="space-y-2 rounded-xl border border-outline-variant bg-surface-container-low p-4">
          <div className="flex items-center justify-between text-xs text-outline">
            <span className="font-semibold uppercase">RGB Format</span>
            <button
              type="button"
              onClick={() => handleCopy(parsed.rgbString, 'rgb')}
              className="flex items-center gap-1 text-primary hover:underline"
            >
              {copiedKey === 'rgb' ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === 'rgb' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <input
            type="text"
            readOnly
            value={parsed.rgbString}
            className="h-10 w-full rounded-lg border border-outline-variant bg-surface px-3 font-mono text-xs text-on-surface focus:outline-none"
          />
        </div>

        {/* HSL */}
        <div className="space-y-2 rounded-xl border border-outline-variant bg-surface-container-low p-4">
          <div className="flex items-center justify-between text-xs text-outline">
            <span className="font-semibold uppercase">HSL Format</span>
            <button
              type="button"
              onClick={() => handleCopy(parsed.hslString, 'hsl')}
              className="flex items-center gap-1 text-primary hover:underline"
            >
              {copiedKey === 'hsl' ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === 'hsl' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <input
            type="text"
            readOnly
            value={parsed.hslString}
            className="h-10 w-full rounded-lg border border-outline-variant bg-surface px-3 font-mono text-xs text-on-surface focus:outline-none"
          />
        </div>
      </div>

      {/* WCAG 2.2 Accessibility Contrast Analysis */}
      <div className="space-y-4 rounded-xl border border-outline-variant bg-surface-container-low p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <h3 className="text-xs font-semibold tracking-wider text-on-surface uppercase">
            WCAG 2.2 AA / AAA Contrast Analysis
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Contrast with White */}
          <div className="flex items-center justify-between rounded-lg border border-outline-variant bg-surface p-4">
            <div className="space-y-1">
              <span className="text-xs font-medium text-outline">Against White (#FFFFFF)</span>
              <div className="font-mono text-lg font-bold text-on-surface">
                {parsed.contrastWhite}:1
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  parsed.contrastWhite >= 4.5
                    ? 'bg-emerald-500/10 text-emerald-500'
                    : 'bg-red-500/10 text-red-500'
                }`}
              >
                {parsed.contrastWhite >= 4.5 ? 'Passes AA' : 'Fails AA'}
              </span>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  parsed.contrastWhite >= 7.0
                    ? 'bg-emerald-500/10 text-emerald-500'
                    : 'bg-surface-container text-outline'
                }`}
              >
                {parsed.contrastWhite >= 7.0 ? 'Passes AAA' : 'Fails AAA'}
              </span>
            </div>
          </div>

          {/* Contrast with Black */}
          <div className="flex items-center justify-between rounded-lg border border-outline-variant bg-surface p-4">
            <div className="space-y-1">
              <span className="text-xs font-medium text-outline">Against Black (#000000)</span>
              <div className="font-mono text-lg font-bold text-on-surface">
                {parsed.contrastBlack}:1
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  parsed.contrastBlack >= 4.5
                    ? 'bg-emerald-500/10 text-emerald-500'
                    : 'bg-red-500/10 text-red-500'
                }`}
              >
                {parsed.contrastBlack >= 4.5 ? 'Passes AA' : 'Fails AA'}
              </span>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  parsed.contrastBlack >= 7.0
                    ? 'bg-emerald-500/10 text-emerald-500'
                    : 'bg-surface-container text-outline'
                }`}
              >
                {parsed.contrastBlack >= 7.0 ? 'Passes AAA' : 'Fails AAA'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorConverterTool;
