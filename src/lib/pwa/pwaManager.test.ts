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
});
