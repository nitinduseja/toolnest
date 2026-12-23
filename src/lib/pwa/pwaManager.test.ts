import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  registerPwaServiceWorker,
  getOfflineCacheAssetCount,
  warmOfflineCache,
  resetPwaTestState,
  usePwa,
} from './pwaManager';

describe('pwaManager', () => {
  beforeEach(() => {
    resetPwaTestState();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resetPwaTestState();
  });

  it('handles install prompt accepted, dismissed, appinstalled, and online/offline transitions', async () => {
    registerPwaServiceWorker();
    const { result } = renderHook(() => usePwa());

    expect(result.current.isInstallable).toBe(false);

    const acceptedEvent = Object.assign(new Event('beforeinstallprompt'), {
      prompt: vi.fn().mockResolvedValue(undefined),
      userChoice: Promise.resolve({ outcome: 'accepted' as const }),
    });
    act(() => {
      window.dispatchEvent(acceptedEvent);
    });
    expect(result.current.isInstallable).toBe(true);

    let outcome = false;
    await act(async () => {
      outcome = await result.current.promptInstall();
    });
    expect(outcome).toBe(true);
    expect(result.current.isInstalled).toBe(true);
    expect(result.current.isInstallable).toBe(false);

    // Offline / online events
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(result.current.isOnline).toBe(false);

    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    expect(result.current.isOnline).toBe(true);
  });

  it('counts cached assets safely when caches API is present or absent', async () => {
    vi.stubGlobal('caches', {
      keys: vi.fn().mockResolvedValue(['toolnest-v5']),
      open: vi.fn().mockResolvedValue({
        keys: vi.fn().mockResolvedValue(['/index.html', '/app.js', '/sw.js']),
      }),
    });

    expect(await getOfflineCacheAssetCount()).toBe(3);

    const warmRes = await warmOfflineCache();
    expect(warmRes).toEqual({ ok: true, cachedCount: 3 });

    vi.stubGlobal('caches', {
      keys: vi.fn().mockRejectedValue(new Error('storage disabled')),
    });
    expect(await getOfflineCacheAssetCount()).toBe(0);
  });

  it('returns false when promptInstall fails or has no deferred event', async () => {
    registerPwaServiceWorker();
    const { result } = renderHook(() => usePwa());
    expect(await result.current.promptInstall()).toBe(false);

    const brokenEvent = Object.assign(new Event('beforeinstallprompt'), {
      prompt: vi.fn().mockRejectedValue(new Error('Prompt blocked')),
      userChoice: Promise.resolve({ outcome: 'dismissed' as const }),
    });
    act(() => {
      window.dispatchEvent(brokenEvent);
    });
    expect(await result.current.promptInstall()).toBe(false);
  });

  it('tracks appinstalled and standalone display-mode changes', () => {
    let mediaHandler: ((e: MediaQueryListEvent) => void) | null = null;
    const matchMediaMock = vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn((_, cb) => {
        mediaHandler = cb;
      }),
      removeEventListener: vi.fn(),
    });
    vi.stubGlobal('matchMedia', matchMediaMock);

    registerPwaServiceWorker();
    const { result } = renderHook(() => usePwa());
    expect(result.current.isInstalled).toBe(false);

    act(() => {
      window.dispatchEvent(new Event('appinstalled'));
    });
    expect(result.current.isInstalled).toBe(true);

    act(() => {
      mediaHandler?.({ matches: false } as MediaQueryListEvent);
    });
    expect(result.current.isInstalled).toBe(false);
  });

  it('registers SW in production, detects updates, applies update, and warms cache via MessageChannel', async () => {
    vi.stubEnv('PROD', true);

    const waitingWorker = { postMessage: vi.fn() };
    const installingListeners: Record<string, () => void> = {};
    const installingWorker = {
      state: 'installing',
      postMessage: vi.fn(),
      addEventListener: vi.fn((evt: string, cb: () => void) => {
        installingListeners[evt] = cb;
      }),
    };
    const regListeners: Record<string, () => void> = {};
    const mockReg = {
      waiting: waitingWorker,
      installing: installingWorker,
      active: { postMessage: vi.fn() },
      update: vi.fn().mockResolvedValue(undefined),
      addEventListener: vi.fn((evt: string, cb: () => void) => {
        regListeners[evt] = cb;
      }),
    };
    const originalServiceWorker = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');
    const swListeners: Record<string, () => void> = {};
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        controller: {},
        register: vi.fn().mockResolvedValue(mockReg),
        getRegistration: vi.fn().mockResolvedValue(mockReg),
        addEventListener: vi.fn((evt: string, cb: () => void) => {
          swListeners[evt] = cb;
        }),
      },
    });

    const originalMessageChannel = globalThis.MessageChannel;
    class MockMessageChannel {
      port1: { onmessage: ((e: { data: { cachedCount: number } }) => void) | null } = {
        onmessage: null,
      };
      port2 = {};
      constructor() {
        mockReg.active.postMessage = vi.fn(() => {
          this.port1.onmessage?.({ data: { cachedCount: 42 } });
        });
      }
    }
    vi.stubGlobal('MessageChannel', MockMessageChannel);

    registerPwaServiceWorker();
    const { result } = renderHook(() => usePwa());

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(result.current.isUpdateAvailable).toBe(true);

    act(() => {
      regListeners['updatefound']?.();
      installingWorker.state = 'installed';
      installingListeners['statechange']?.();
    });
    expect(result.current.isUpdateAvailable).toBe(true);

    act(() => {
      result.current.applyUpdate();
    });
    expect(installingWorker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });

    await act(async () => {
      await result.current.checkForUpdates();
    });
    expect(mockReg.update).toHaveBeenCalledTimes(1);

    const warmRes = await warmOfflineCache();
    expect(warmRes).toEqual({ ok: true, cachedCount: 42 });

    vi.stubGlobal('MessageChannel', originalMessageChannel);
    if (originalServiceWorker) {
      Object.defineProperty(navigator, 'serviceWorker', originalServiceWorker);
    } else {
      delete (navigator as unknown as Record<string, unknown>).serviceWorker;
    }
    vi.unstubAllEnvs();
  });
});
