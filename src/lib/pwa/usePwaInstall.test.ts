import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePwaInstall } from './usePwaInstall';
import { registerPwaServiceWorker, resetPwaTestState } from './pwaManager';

describe('usePwaInstall', () => {
  beforeEach(() => {
    resetPwaTestState();
    registerPwaServiceWorker();
  });
  it('handles beforeinstallprompt, triggers installApp, and resets on appinstalled', async () => {
    const { result } = renderHook(() => usePwaInstall());
    expect(result.current.canInstall).toBe(false);
    expect(await result.current.installApp()).toBe(false);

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
    expect(result.current.canInstall).toBe(true);

    let accepted = false;
    await act(async () => {
      accepted = await result.current.installApp();
    });
    expect(promptMock).toHaveBeenCalledTimes(1);
    expect(accepted).toBe(true);
    expect(result.current.canInstall).toBe(false);

    act(() => {
      window.dispatchEvent(installEvent);
      window.dispatchEvent(new Event('appinstalled'));
    });
    expect(result.current.canInstall).toBe(false);
  });
});
