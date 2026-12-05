import React from 'react';
import { ShieldCheck, Columns2, Command, WifiOff, Sparkles } from 'lucide-react';
import { ALL_TOOLS } from '@/registry/tool-registry';

export const ArchitectureBentoSection: React.FC = () => {
  return (
    <section className="relative z-10 space-y-6 pt-4">
      <div>
        <div className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          <span>The Toolnest Standard</span>
        </div>
        <h2 className="text-xl font-black tracking-tight text-on-surface sm:text-2xl">
          Engineered for Speed, Privacy & Focus
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: Privacy by Architecture (Span 2) */}
        <div className="glass-card relative space-y-4 overflow-hidden rounded-2xl p-6 md:col-span-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-500">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="max-w-xl space-y-1.5">
            <h3 className="text-lg font-bold text-on-surface">
              100% Client-Side Engine (Zero Cloud Latency)
            </h3>
            <p className="text-xs leading-relaxed text-on-surface-variant sm:text-sm">
              Every cryptographic digest, regular expression, JSON parse, and document conversion
              executes directly within your browser memory using the native Web Crypto API and
              WebAssembly. No requests leave your device — safe for confidential tokens, proprietary
              schemas, and private production logs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2 font-mono text-[11px] text-outline">
            <span className="rounded-md border border-outline-variant bg-surface px-2.5 py-1">
              ✓ Zero Analytics
            </span>
            <span className="rounded-md border border-outline-variant bg-surface px-2.5 py-1">
              ✓ Zero Trackers
            </span>
            <span className="rounded-md border border-outline-variant bg-surface px-2.5 py-1">
              ✓ Zero Backend Databases
            </span>
          </div>
        </div>

        {/* Card 2: Dual Split View (Span 1) */}
        <div className="glass-card flex flex-col justify-between space-y-4 rounded-2xl p-6">
          <div className="space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary-container/10 text-primary">
              <Columns2 className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-on-surface">Dual Split-View Canvas</h3>
            <p className="text-xs leading-relaxed text-on-surface-variant">
              Work with two utilities side-by-side using the <kbd className="font-mono">Alt+S</kbd>{' '}
              hotkey. Test an API in the REST Client while formatting JSON payloads in parallel.
            </p>
          </div>
          <span className="font-mono text-[11px] font-semibold text-primary">
            Press Alt+S inside any tool →
          </span>
        </div>

        {/* Card 3: Command Palette (Span 1) */}
        <div className="glass-card flex flex-col justify-between space-y-4 rounded-2xl p-6">
          <div className="space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/20 bg-sky-500/10 text-sky-500">
              <Command className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-on-surface">Universal Command Palette</h3>
            <p className="text-xs leading-relaxed text-on-surface-variant">
              Search all {ALL_TOOLS.length} tools, filter categories, and execute actions with
              sub-millisecond response times via <kbd className="font-mono">⌘K</kbd> or{' '}
              <kbd className="font-mono">Ctrl+K</kbd>.
            </p>
          </div>
          <span className="font-mono text-[11px] font-semibold text-sky-500">
            Global hotkey ⌘K available everywhere →
          </span>
        </div>

        {/* Card 4: Offline PWA (Span 2) */}
        <div className="glass-card space-y-4 rounded-2xl p-6 md:col-span-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-500">
            <WifiOff className="h-5 w-5" />
          </div>
          <div className="max-w-xl space-y-1.5">
            <h3 className="text-lg font-bold text-on-surface">
              Offline-First Progressive Web App (PWA)
            </h3>
            <p className="text-xs leading-relaxed text-on-surface-variant sm:text-sm">
              Install Toolnest to your desktop dock or mobile home screen. Service workers cache
              core assets and lazy-loaded utilities so your workstation continues operating
              flawlessly on airplanes, remote trains, or during internet outages.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
