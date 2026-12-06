import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  usePwa,
  registerPwaServiceWorker,
  resetPwaTestState,
  getOfflineCacheAssetCount,
  warmOfflineCache,
} from './pwaManager';

describe('pwaManager and usePwa hook', () => {
  beforeEach(() => {
    resetPwaTestState();
  });
  it('returns initial online status based on navigator.onLine', () => {
    const { result } = renderHook(() => usePwa());
    expect(typeof result.current.isOnline).toBe('boolean');
    expect(result.current.isOnline).toBe(true);
  });

  it('updates online status when online and offline events fire', () => {
    const { result } = renderHook(() => usePwa());

    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(result.current.isOnline).toBe(false);

    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    expect(result.current.isOnline).toBe(true);
  });

  it('provides promptInstall returning false when no deferredPrompt is active', async () => {
    const { result } = renderHook(() => usePwa());
    let res = false;
    await act(async () => {
      res = await result.current.promptInstall();
    });
    expect(res).toBe(false);
  });

  it('provides applyUpdate callback without crashing', () => {
    const { result } = renderHook(() => usePwa());
    expect(() => {
      act(() => {
        result.current.applyUpdate();
      });
    }).not.toThrow();
  });

  it('safely queries offline cache count and warmOfflineCache without CacheStorage', async () => {
    const count = await getOfflineCacheAssetCount();
    expect(count).toBeGreaterThanOrEqual(0);

    const warmRes = await warmOfflineCache();
    expect(typeof warmRes.ok).toBe('boolean');
    expect(typeof warmRes.cachedCount).toBe('number');
  });

  it('tracks installability, appinstalled state, and waiting SW updates', async () => {
    registerPwaServiceWorker();
    const { result } = renderHook(() => usePwa());

    const promptMock = vi.fn().mockResolvedValue(undefined);
    const installEvent = new Event('beforeinstallprompt') as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
    };
    installEvent.prompt = promptMock;
    installEvent.userChoice = Promise.resolve({ outcome: 'accepted' });

    act(() => {
      window.dispatchEvent(installEvent);
    });
    expect(result.current.isInstallable).toBe(true);

    let installed = false;
    await act(async () => {
      installed = await result.current.promptInstall();
    });
    expect(installed).toBe(true);
    expect(result.current.isInstallable).toBe(false);
    expect(result.current.isInstalled).toBe(true);
    expect(typeof result.current.checkForUpdates).toBe('function');
  });
});
