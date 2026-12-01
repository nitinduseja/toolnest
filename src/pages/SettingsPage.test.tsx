import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@/features/theme/ThemeProvider';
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

describe('SettingsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders appearance, privacy guarantee, and resets local data cleanly', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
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

    fireEvent.click(screen.getByRole('button', { name: 'Reset Data' }));
    expect(screen.getByText('All local storage reset successfully.')).toBeInTheDocument();
  });
});
