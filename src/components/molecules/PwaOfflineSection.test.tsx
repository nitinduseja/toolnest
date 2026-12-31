import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PwaOfflineSection } from './PwaOfflineSection';

const pwaMocks = vi.hoisted(() => ({
  usePwa: vi.fn(),
  getOfflineCacheAssetCount: vi.fn(),
  warmOfflineCache: vi.fn(),
}));

vi.mock('@/lib/pwa/pwaManager', () => pwaMocks);

describe('PwaOfflineSection', () => {
  const promptInstall = vi.fn().mockResolvedValue(undefined);
  const applyUpdate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    pwaMocks.usePwa.mockReturnValue({
      isInstallable: true,
      isInstalled: false,
      isUpdateAvailable: true,
      promptInstall,
      applyUpdate,
    });
    pwaMocks.getOfflineCacheAssetCount.mockResolvedValue(12);
    pwaMocks.warmOfflineCache.mockResolvedValue({ ok: true, cachedCount: 64 });
  });

  it('displays cached assets, warms offline cache cleanly, installs, and reloads for update', async () => {
    render(<PwaOfflineSection />);

    await screen.findByText('12 Cached Assets');
    expect(screen.getByRole('button', { name: /Install Toolnest to Device/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reload to Apply Update/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Cache All \d+ Tools Offline/i }));
    await waitFor(() => {
      expect(pwaMocks.warmOfflineCache).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Cached 64 offline assets cleanly.')).toBeInTheDocument();
      expect(screen.getByText('64 Cached Assets')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Install Toolnest to Device/i }));
    expect(promptInstall).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Reload to Apply Update/i }));
    expect(applyUpdate).toHaveBeenCalledTimes(1);
  });

  it('displays Installed App badge and production-only fallback when warm cache fails', async () => {
    pwaMocks.usePwa.mockReturnValue({
      isInstallable: false,
      isInstalled: true,
      isUpdateAvailable: false,
      promptInstall,
      applyUpdate,
    });
    pwaMocks.getOfflineCacheAssetCount.mockResolvedValue(0);
    pwaMocks.warmOfflineCache.mockResolvedValue({ ok: false, cachedCount: 0 });

    render(<PwaOfflineSection />);

    await screen.findByText('Offline Ready');
    expect(screen.getByText('Installed App')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Cache All \d+ Tools Offline/i }));
    await screen.findByText('Offline bundle pre-caching activates on production builds.');
  });
});
