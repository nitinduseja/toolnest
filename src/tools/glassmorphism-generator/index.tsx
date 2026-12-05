import React, { useState, useMemo } from 'react';
import { SlidersHorizontal, Copy, Check, RotateCcw, Sparkles, Palette } from 'lucide-react';
import {
  GlassConfig,
  generateGlassCss,
  generateTailwindClasses,
  getDefaultGlassConfig,
  getGlassPresets,
} from './glassmorphismLogic';
import { GlassControls } from './GlassControls';
import { copyToClipboard } from '@/lib/clipboard';

const PREVIEW_BACKGROUNDS = [
  {
    id: 'mesh',
    name: 'Mesh Gradient',
    className: 'bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-400',
  },
  {
    id: 'sunset',
    name: 'Sunset Glow',
    className: 'bg-gradient-to-br from-rose-500 via-orange-400 to-yellow-300',
  },
  {
    id: 'nebula',
    name: 'Dark Nebula',
    className: 'bg-gradient-to-tr from-slate-900 via-indigo-950 to-blue-900',
  },
  {
    id: 'emerald',
    name: 'Aurora',
    className: 'bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-500',
  },
];

export const GlassmorphismTool: React.FC = () => {
  const [config, setConfig] = useState<GlassConfig>(getDefaultGlassConfig());
  const [activeBg, setActiveBg] = useState(PREVIEW_BACKGROUNDS[0]);
  const [codeTab, setCodeTab] = useState<'css' | 'tailwind'>('css');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const presets = useMemo(() => getGlassPresets(), []);
  const cssOutput = useMemo(() => generateGlassCss(config), [config]);
  const tailwindOutput = useMemo(() => generateTailwindClasses(config), [config]);

  const updateConfig = (key: keyof GlassConfig, val: number | string) => {
    setConfig((prev) => ({ ...prev, [key]: val }));
  };

  const handleCopy = async (text: string, key: string) => {
    if (!text) return;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const glassStyle: React.CSSProperties = {
    background: cssOutput.background,
    backdropFilter: cssOutput.backdropFilter,
    WebkitBackdropFilter: cssOutput.webkitBackdropFilter,
    borderRadius: cssOutput.borderRadius,
    border: cssOutput.border,
    boxShadow: cssOutput.boxShadow,
  };

  return (
    <div className="space-y-6">
      {/* Notice & Reset Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-primary" />
          <span>
            <strong>Modern Glassmorphism & Elevation:</strong> Generate backdrop blur and elevation
            shadows with instant CSS and Tailwind class output.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setConfig(getDefaultGlassConfig())}
          className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Main Workspace: Controls + Live Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls Column (5 cols) */}
        <div className="lg:col-span-5">
          <GlassControls config={config} onUpdate={updateConfig} />
        </div>

        {/* Live Preview Column (7 cols) */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-outline uppercase">
              Live Preview
            </span>
            {/* Background Selector Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              {PREVIEW_BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => setActiveBg(bg)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                    activeBg.id === bg.id
                      ? 'bg-primary-container font-semibold text-on-primary-container shadow-xs'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {bg.name}
                </button>
              ))}
            </div>
          </div>

          {/* Canvas with Backdrop and Glass Card */}
          <div
            className={`relative flex min-h-[340px] w-full items-center justify-center overflow-hidden rounded-2xl p-6 transition-all duration-300 sm:min-h-[380px] sm:p-10 ${activeBg.className}`}
          >
            {/* Decorative background spheres */}
            <div className="pointer-events-none absolute top-6 left-8 h-28 w-28 rounded-full bg-white/40 blur-sm" />
            <div className="pointer-events-none absolute right-8 bottom-6 h-36 w-36 rounded-full bg-cyan-300/40 blur-sm" />
            <div className="pointer-events-none absolute top-1/2 left-1/4 h-20 w-20 -translate-y-1/2 rounded-full bg-amber-300/50 blur-xs" />

            {/* Glass Container Card */}
            <div
              style={glassStyle}
              className="relative z-10 w-full max-w-sm space-y-3 p-6 text-white transition-all duration-150"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 backdrop-blur-md">
                    <Sparkles className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm font-bold tracking-tight text-white drop-shadow-xs">
                    Toolnest Glass
                  </span>
                </div>
                <span className="rounded-full bg-white/25 px-2 py-0.5 font-mono text-[10px] text-white">
                  Live
                </span>
              </div>
              <p className="text-xs leading-relaxed text-white/90 drop-shadow-xs">
                Ultra-smooth frosted glass card with client-side CSS backdrop filtration and dynamic
                lighting.
              </p>
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  className="rounded-lg bg-white/30 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-white/40"
                >
                  Explore Component
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Code Export Section */}
      <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-outline-variant/40 bg-surface-container p-0.5">
              <button
                type="button"
                onClick={() => setCodeTab('css')}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  codeTab === 'css'
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                CSS
              </button>
              <button
                type="button"
                onClick={() => setCodeTab('tailwind')}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  codeTab === 'tailwind'
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Tailwind CSS
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              handleCopy(codeTab === 'css' ? cssOutput.cssBlock : tailwindOutput, codeTab)
            }
            className="flex items-center gap-1.5 rounded-lg bg-surface-container px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            {copiedKey === codeTab ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copiedKey === codeTab ? 'Copied' : `Copy ${codeTab.toUpperCase()}`}</span>
          </button>
        </div>

        <pre className="w-full overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-4 font-mono text-xs text-on-surface">
          {codeTab === 'css' ? cssOutput.cssBlock : tailwindOutput}
        </pre>
      </div>

      {/* Curated Presets */}
      <div className="space-y-2.5">
        <label className="block px-1 text-xs font-semibold tracking-wider text-outline uppercase">
          Curated Glassmorphism Presets
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {presets.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => setConfig(preset.config)}
              className="group rounded-xl border border-outline-variant bg-surface-container-low p-3.5 text-left transition-all hover:bg-surface-container"
            >
              <div className="mb-1 flex items-center gap-1.5">
                <Palette className="h-3.5 w-3.5 text-primary transition-transform group-hover:scale-110" />
                <span className="text-xs font-bold text-on-surface">{preset.name}</span>
              </div>
              <p className="line-clamp-2 text-[11px] text-on-surface-variant">
                {preset.description}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GlassmorphismTool;
