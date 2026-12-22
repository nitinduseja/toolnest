import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PrivacyStorageDashboard } from './PrivacyStorageDashboard';

const logicMocks = vi.hoisted(() => ({
  runStorageAudit: vi.fn().mockResolvedValue({
    localKeys: [
      {
        key: 'toolnest_theme',
        label: 'Theme Preference',
        category: 'preferences',
        bytes: 128,
        itemCount: null,
      },
    ],
    totalLocalBytes: 128,
    indexedDb: { scannerDocuments: 2, apiCollections: 1, apiEnvironments: 0, apiHistory: 3 },
    cacheNames: ['toolnest-v2'],
    swActive: true,
  }),
  formatBytes: vi.fn((b: number) => `${b} B`),
  purgeStorageKey: vi.fn(),
  purgeDocumentScannerDb: vi.fn().mockResolvedValue(undefined),
  purgeRestApiClientDb: vi.fn().mockResolvedValue(undefined),
  purgeAllToolnestStorage: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('./storageAuditLogic', () => logicMocks);

describe('PrivacyStorageDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('audits browser storage metrics and invokes Purge All when confirmed', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const onDataPurged = vi.fn();

    render(<PrivacyStorageDashboard onDataPurged={onDataPurged} />);

    await screen.findByText('Service Worker Active');
    expect(screen.getAllByText('128 B').length).toBeGreaterThan(0);
    expect(screen.getByText('1 active keys')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Refresh Audit' }));
    await waitFor(() => expect(logicMocks.runStorageAudit).toHaveBeenCalledTimes(2));

    fireEvent.click(screen.getByRole('button', { name: 'Purge All' }));
    await waitFor(() => expect(logicMocks.purgeAllToolnestStorage).toHaveBeenCalledTimes(1));
    expect(onDataPurged).toHaveBeenCalled();
  });

  it('purges individual localStorage keys, IndexedDB stores, and offline caches', async () => {
    const deleteCache = vi.fn().mockResolvedValue(true);
    Object.defineProperty(globalThis, 'caches', {
      configurable: true,
      value: {
        keys: vi.fn().mockResolvedValue(['toolnest-v2']),
        delete: deleteCache,
      },
    });
    const onDataPurged = vi.fn();

    render(<PrivacyStorageDashboard onDataPurged={onDataPurged} />);
    await screen.findByText('Theme Preference');

    fireEvent.click(screen.getByRole('button', { name: 'Purge Theme Preference' }));
    await waitFor(() => expect(logicMocks.purgeStorageKey).toHaveBeenCalledWith('toolnest_theme'));

    fireEvent.click(screen.getByRole('button', { name: /Clear Offline Caches \(1\)/i }));
    await waitFor(() => expect(deleteCache).toHaveBeenCalledWith('toolnest-v2'));

    fireEvent.click(screen.getByRole('button', { name: 'Purge Document Scanner Database' }));
    await waitFor(() => expect(logicMocks.purgeDocumentScannerDb).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole('button', { name: 'Purge REST API Database' }));
    await waitFor(() => expect(logicMocks.purgeRestApiClientDb).toHaveBeenCalledTimes(1));
    expect(onDataPurged).toHaveBeenCalledTimes(4);
  });
});
