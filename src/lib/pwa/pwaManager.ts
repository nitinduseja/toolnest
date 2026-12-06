import { useState, useEffect, useCallback } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface PwaState {
  isOnline: boolean;
  isInstalled: boolean;
  isInstallable: boolean;
  isUpdateAvailable: boolean;
  promptInstall: () => Promise<boolean>;
  applyUpdate: () => void;
  checkForUpdates: () => Promise<void>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let updateWaitingWorker: ServiceWorker | null = null;
let activeRegistration: ServiceWorkerRegistration | null = null;
let installedApp = false;
let isInitialized = false;
let cleanupWindowListeners: (() => void) | null = null;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

function detectStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const standaloneMedia =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  const iosStandalone = Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  return Boolean(standaloneMedia || iosStandalone || installedApp);
}

function attachUpdateListeners(reg: ServiceWorkerRegistration): void {
  reg.addEventListener('updatefound', () => {
    const newWorker = reg.installing;
    if (!newWorker) return;

    newWorker.addEventListener('statechange', () => {
      if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
        updateWaitingWorker = newWorker;
        notifyListeners();
      }
    });
  });

  if (reg.waiting) {
    updateWaitingWorker = reg.waiting;
    notifyListeners();
  }
}

export function registerPwaServiceWorker(): void {
  if (typeof window === 'undefined') return;
  if (isInitialized) return;
  isInitialized = true;

  installedApp = detectStandaloneMode();

  const onBeforeInstall = (e: Event) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  };
  const onAppInstalled = () => {
    deferredPrompt = null;
    installedApp = true;
    notifyListeners();
  };

  window.addEventListener('beforeinstallprompt', onBeforeInstall);
  window.addEventListener('appinstalled', onAppInstalled);

  const standaloneQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(display-mode: standalone)')
      : null;
  const onStandaloneChange = (e: MediaQueryListEvent) => {
    installedApp = e.matches;
    notifyListeners();
  };
  standaloneQuery?.addEventListener('change', onStandaloneChange);

  cleanupWindowListeners = () => {
    window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    window.removeEventListener('appinstalled', onAppInstalled);
    standaloneQuery?.removeEventListener('change', onStandaloneChange);
  };

  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

  const hadController = Boolean(navigator.serviceWorker.controller);
  const startRegistration = () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        activeRegistration = reg;
        attachUpdateListeners(reg);
      })
      .catch(() => {
        // Registration ignored cleanly
      });
  };

  if (document.readyState === 'complete') {
    startRegistration();
  } else {
    window.addEventListener('load', startRegistration, { once: true });
  }

  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });

  let lastCheck = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - lastCheck > 60 * 60 * 1000) {
      lastCheck = Date.now();
      void activeRegistration?.update().catch(() => {});
    }
  });
}

export async function getOfflineCacheAssetCount(): Promise<number> {
  if (typeof caches === 'undefined') return 0;
  try {
    const names = await caches.keys();
    let total = 0;
    for (const name of names) {
      const cache = await caches.open(name);
      const keys = await cache.keys();
      total += keys.length;
    }
    return total;
  } catch {
    return 0;
  }
}

export async function warmOfflineCache(): Promise<{ ok: boolean; cachedCount: number }> {
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    const reg = await navigator.serviceWorker.getRegistration().catch(() => undefined);
    const active = reg?.active || navigator.serviceWorker.controller;
    if (active && typeof MessageChannel !== 'undefined') {
      return new Promise((resolve) => {
        const channel = new MessageChannel();
        const timer = setTimeout(() => resolve({ ok: false, cachedCount: 0 }), 5000);
        channel.port1.onmessage = (event) => {
          clearTimeout(timer);
          resolve({
            ok: true,
            cachedCount: Number(event.data?.cachedCount || 0),
          });
        };
        active.postMessage({ type: 'WARM_OFFLINE_CACHE' }, [channel.port2]);
      });
    }
  }
  const count = await getOfflineCacheAssetCount();
  return { ok: count > 0, cachedCount: count };
}

export function resetPwaTestState(): void {
  cleanupWindowListeners?.();
  cleanupWindowListeners = null;
  deferredPrompt = null;
  updateWaitingWorker = null;
  activeRegistration = null;
  installedApp = false;
  isInitialized = false;
}

export function usePwa(): PwaState {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [, setTick] = useState(0);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const onChange = () => setTick((t) => t + 1);
    listeners.add(onChange);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      listeners.delete(onChange);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (choice.outcome === 'accepted') {
        installedApp = true;
      }
      notifyListeners();
      return choice.outcome === 'accepted';
    } catch {
      return false;
    }
  }, []);

  const applyUpdate = useCallback(() => {
    if (updateWaitingWorker) {
      updateWaitingWorker.postMessage({ type: 'SKIP_WAITING' });
    }
  }, []);

  const checkForUpdates = useCallback(async () => {
    if (activeRegistration) {
      await activeRegistration.update().catch(() => {});
    }
  }, []);

  return {
    isOnline,
    isInstalled: detectStandaloneMode(),
    isInstallable: Boolean(deferredPrompt),
    isUpdateAvailable: Boolean(updateWaitingWorker),
    promptInstall,
    applyUpdate,
    checkForUpdates,
  };
}
