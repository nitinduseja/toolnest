import React, { useState } from 'react';
import { WifiOff, RefreshCw, X, ShieldCheck } from 'lucide-react';
import { usePwa } from '@/lib/pwa/pwaManager';

export const PwaStatusBanner: React.FC = () => {
  const { isOnline, isUpdateAvailable, applyUpdate } = usePwa();
  const [offlineDismissed, setOfflineDismissed] = useState(false);

  // If update is available, prioritize update banner
  if (isUpdateAvailable) {
    return (
      <aside
        aria-label="Application update available"
        className="animate-in slide-in-from-bottom fixed right-4 bottom-4 z-50 flex max-w-sm items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-surface-container-high p-3.5 text-xs shadow-2xl duration-300 select-none"
      >
        <div className="flex items-center gap-2 text-on-surface">
          <RefreshCw className="h-4 w-4 animate-spin text-primary" />
          <span>New version available!</span>
        </div>
        <button
          type="button"
          onClick={applyUpdate}
          className="shrink-0 cursor-pointer rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-xs hover:opacity-95"
        >
          Reload
        </button>
      </aside>
    );
  }

  // If offline and not dismissed, show subtle notice
  if (!isOnline && !offlineDismissed) {
    return (
      <aside
        aria-label="Offline mode indicator"
        className="fixed right-4 bottom-4 z-50 flex max-w-sm items-center justify-between gap-3 rounded-2xl border border-outline-variant bg-surface-container-high p-3 text-xs shadow-2xl select-none"
      >
        <div className="flex items-center gap-2 text-on-surface">
          <WifiOff className="h-4 w-4 shrink-0 text-amber-500" />
          <div>
            <div className="text-xs font-semibold">Offline Mode</div>
            <div className="flex items-center gap-1 text-[11px] text-outline">
              <ShieldCheck className="h-3 w-3 text-emerald-500" />
              <span>All tools work 100% locally</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOfflineDismissed(true)}
          className="cursor-pointer rounded-lg p-1 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </aside>
    );
  }

  return null;
};
