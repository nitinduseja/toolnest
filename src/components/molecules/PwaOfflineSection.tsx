import React, { useState, useEffect } from 'react';
import { Download, HardDriveDownload, CheckCircle2, RefreshCw } from 'lucide-react';
import { usePwa } from '@/lib/pwa/pwaManager';
import { getOfflineCacheAssetCount, warmOfflineCache } from '@/lib/pwa/pwaManager';
import { ALL_TOOLS } from '@/registry/tool-registry';

export const PwaOfflineSection: React.FC = () => {
  const {
    isInstallable: canInstall,
    isInstalled,
    isUpdateAvailable,
    promptInstall: installApp,
    applyUpdate,
  } = usePwa();
  const [cachedCount, setCachedCount] = useState<number>(0);
  const [warming, setWarming] = useState<boolean>(false);
  const [warmStatus, setWarmStatus] = useState<string | null>(null);

  useEffect(() => {
    getOfflineCacheAssetCount()
      .then(setCachedCount)
      .catch(() => {});
  }, []);

  const handleWarmOffline = async () => {
    setWarming(true);
    setWarmStatus(null);
    const res = await warmOfflineCache();
    const updatedCount = res.cachedCount || (await getOfflineCacheAssetCount());
    setCachedCount(updatedCount);
    setWarming(false);
    setWarmStatus(
      res.ok
        ? `Cached ${updatedCount} offline assets cleanly.`
        : 'Offline bundle pre-caching activates on production builds.'
    );
    setTimeout(() => setWarmStatus(null), 4000);
  };

  return (
    <section className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-wider text-on-surface uppercase">
          Progressive Web App &amp; Offline
        </h2>
        <div className="flex items-center gap-2">
          {isInstalled && (
            <span className="rounded border border-primary/25 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
              Installed App
            </span>
          )}
          <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">
            {cachedCount > 0 ? `${cachedCount} Cached Assets` : 'Offline Ready'}
          </span>
        </div>
      </div>
      <p className="text-xs text-on-surface-variant">
        Toolnest runs 100% locally in your browser with service worker precaching for instant
        offline launches across all {ALL_TOOLS.length} tools.
      </p>
      {warmStatus && (
        <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{warmStatus}</span>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={handleWarmOffline}
          disabled={warming}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container disabled:opacity-50"
        >
          <HardDriveDownload className="h-3.5 w-3.5 text-primary" />
          <span>
            {warming ? 'Caching Tools...' : `Cache All ${ALL_TOOLS.length} Tools Offline`}
          </span>
        </button>

        {canInstall && (
          <button
            type="button"
            onClick={installApp}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Install Toolnest to Device</span>
          </button>
        )}

        {isUpdateAvailable && (
          <button
            type="button"
            onClick={applyUpdate}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary-container px-3.5 py-1.5 text-xs font-semibold text-on-primary-container shadow-xs transition-colors hover:opacity-90"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reload to Apply Update</span>
          </button>
        )}
      </div>
    </section>
  );
};
