import React from 'react';
import { Sparkles, Shield, Cpu, Zap } from 'lucide-react';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { HeroSearchBar } from './HeroSearchBar';

interface HeroSectionProps {
  onOpenCommandPalette: (initialQuery?: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenCommandPalette }) => {
  return (
    <section className="relative z-30 space-y-6 pt-2 pb-12 text-center sm:space-y-8 sm:pt-8 sm:pb-16 md:pt-12 lg:pt-14">
      {/* Glow orb background - isolated in its own overflow container so the section itself does not clip dropdowns */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute top-1/2 left-1/2 h-[300px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[100px]" />
      </div>

      {/* Pill Announcement Badge */}
      <div className="glass-dock inline-flex items-center gap-2 rounded-full border border-outline-variant/60 px-3.5 py-1.5 font-mono text-xs text-on-surface-variant shadow-xs transition-colors hover:border-primary/40">
        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
        <span className="font-semibold text-on-surface">LOCAL ENGINE ACTIVE</span>
        <span className="text-outline">/</span>
        <span className="font-medium text-primary">{ALL_TOOLS.length} UTILITIES READY</span>
      </div>

      {/* Hero Headline */}
      <div className="mx-auto max-w-4xl space-y-4 sm:space-y-5">
        <h1 className="text-3xl leading-tight font-black tracking-tight text-on-surface sm:text-5xl sm:leading-[1.18] lg:text-6xl lg:leading-[1.15]">
          Useful tools. One workspace.{' '}
          <span className="mt-1 block bg-gradient-to-r from-primary via-indigo-400 to-sky-400 bg-clip-text pb-1 text-transparent sm:mt-1.5 sm:pb-2">
            Right in your browser.
          </span>
        </h1>
        <p className="mx-auto max-w-2xl pt-1 text-sm leading-relaxed text-on-surface-variant sm:text-base lg:text-lg">
          Fast, privacy-first developer essentials with distraction-free standalone workspaces. Zero
          telemetry, zero cloud latency, completely open-source.
        </p>
      </div>

      {/* Modern Focal Search Bar with Live Suggestions */}
      <HeroSearchBar onOpenCommandPalette={onOpenCommandPalette} />

      {/* Trust & Performance Metrics Strip */}
      <div className="relative z-0 mx-auto grid max-w-3xl grid-cols-2 gap-3 pt-4 sm:grid-cols-4">
        {[
          { icon: Zap, label: '0ms Cloud Latency', detail: 'Instant WebCrypto & WASM' },
          { icon: Shield, label: 'Air-Gapped Privacy', detail: 'Zero data leaves machine' },
          { icon: Cpu, label: 'Standalone Fullscreen', detail: 'Distraction-free canvas' },
          { icon: Sparkles, label: 'Offline Ready PWA', detail: 'Works without internet' },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="glass-card space-y-1 rounded-xl p-3 text-left transition-colors hover:border-outline"
            >
              <div className="flex items-center gap-2 text-primary">
                <Icon className="h-4 w-4" />
                <span className="text-xs font-bold text-on-surface">{item.label}</span>
              </div>
              <p className="line-clamp-1 text-[11px] text-outline">{item.detail}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
