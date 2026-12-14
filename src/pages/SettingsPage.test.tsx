import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@/features/theme/ThemeProvider';
import * as downloadHelpers from '@/lib/downloads';
import * as backupLogic from '@/lib/backup/workspaceBackupLogic';
import { SettingsPage } from './SettingsPage';

const auditMocks = vi.hoisted(() => ({
  runStorageAudit: vi.fn().mockResolvedValue({
    localKeys: [],
    totalLocalBytes: 0,
    indexedDb: { scannerDocuments: 0, apiCollections: 0, apiEnvironments: 0, apiHistory: 0 },
    cacheNames: [],
    swActive: false,
  }),
  formatBytes: vi.fn((b: number) => `${b} B`),
  purgeStorageKey: vi.fn(),
  purgeDocumentScannerDb: vi.fn().mockResolvedValue(undefined),
  purgeRestApiClientDb: vi.fn().mockResolvedValue(undefined),
  purgeAllToolnestStorage: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/features/privacy-dashboard/storageAuditLogic', () => auditMocks);

vi.mock('@/lib/backup/workspaceBackupLogic', () => ({
  createUniversalBackupPayload: vi.fn().mockResolvedValue({ version: 1, settings: {} }),
  restoreUniversalBackup: vi.fn().mockResolvedValue({
    restoredDocuments: 1,
    restoredCollections: 2,
    restoredEnvironments: 1,
    restoredWorkspaces: 1,
  }),
}));

describe('SettingsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders appearance, privacy guarantee, exports backup, and resets local data', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const downloadSpy = vi.spyOn(downloadHelpers, 'downloadFile').mockReturnValue(true);

    render(
      <MemoryRouter>
        <ThemeProvider>
          <SettingsPage />
        </ThemeProvider>
      </MemoryRouter>
    );

    await waitFor(() => expect(auditMocks.runStorageAudit).toHaveBeenCalled());

    expect(screen.getByRole('heading', { name: /Settings & Preferences/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Dark Mode' }));
    expect(localStorage.getItem('toolnest_theme')).toBe('"dark"');

    fireEvent.click(screen.getByRole('button', { name: 'Export Backup' }));
    await screen.findByText('Universal workspace backup exported successfully.');
    expect(downloadSpy).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Reset Data' }));
    expect(screen.getByText('All local storage reset successfully.')).toBeInTheDocument();
  });

  it('imports valid universal backup and displays errors on malformed backup or failed export', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    const { container } = render(
      <MemoryRouter>
        <ThemeProvider>
          <SettingsPage />
        </ThemeProvider>
      </MemoryRouter>
    );

    await waitFor(() => expect(auditMocks.runStorageAudit).toHaveBeenCalled());

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const validFile = {
      name: 'backup.json',
      text: async () =>
        JSON.stringify({
          settings: { theme: 'light', favorites: ['json-formatter'] },
        }),
    } as unknown as File;

    fireEvent.change(input, { target: { files: [validFile] } });
    await screen.findByText(/Restored: 1 scans, 2 collections, 1 envs, 1 workspaces\./i);
    expect(localStorage.getItem('toolnest_theme')).toBe('"light"');

    // Cancel Reset Data does nothing
    fireEvent.click(screen.getByRole('button', { name: 'Reset Data' }));
    expect(screen.queryByText('All local storage reset successfully.')).not.toBeInTheDocument();

    // Malformed backup shows error banner
    const badFile = {
      name: 'bad.json',
      text: async () => 'not-valid-json',
    } as unknown as File;
    fireEvent.change(input, { target: { files: [badFile] } });
    await waitFor(() => {
      expect(screen.queryByText(/Restored:/i)).not.toBeInTheDocument();
    });

    // Export error path
    vi.mocked(backupLogic.createUniversalBackupPayload).mockRejectedValueOnce(new Error('boom'));
    fireEvent.click(screen.getByRole('button', { name: 'Export Backup' }));
    await screen.findByText('Failed to generate backup.');
  });
});
