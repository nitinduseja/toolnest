import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { RestApiClientTool } from './index';

const storageMocks = vi.hoisted(() => ({
  saveHistoryItem: vi.fn().mockResolvedValue(undefined),
  getHistoryItems: vi.fn().mockResolvedValue([]),
  clearHistory: vi.fn().mockResolvedValue(undefined),
  getCollectionItems: vi.fn().mockResolvedValue([]),
  saveCollectionItem: vi.fn().mockResolvedValue(undefined),
  saveCollectionItems: vi.fn().mockResolvedValue(undefined),
  deleteCollectionItem: vi.fn().mockResolvedValue(undefined),
  saveEnvironments: vi.fn().mockResolvedValue(undefined),
  getEnvironments: vi.fn().mockResolvedValue([]),
}));

vi.mock('./apiStorage', () => storageMocks);

const executorMock = vi.hoisted(() =>
  vi.fn().mockResolvedValue({
    status: 200,
    statusText: 'OK',
    timeMs: 42,
    sizeBytes: 24,
    headers: { 'content-type': 'application/json' },
    body: '{"ok":true}',
  })
);

vi.mock('./requestExecutorLogic', () => ({
  executeApiRequest: executorMock,
}));

describe('RestApiClientTool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads workspace, switches request configuration tabs, and executes Send', async () => {
    render(
      <MemoryRouter>
        <RestApiClientTool />
      </MemoryRouter>
    );

    await waitFor(() => expect(storageMocks.getHistoryItems).toHaveBeenCalled());

    fireEvent.click(screen.getByRole('button', { name: /Headers \(/i }));
    fireEvent.click(screen.getByRole('button', { name: /Body \(/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tests \(/i }));
    fireEvent.click(screen.getByRole('button', { name: /Auth \(/i }));

    fireEvent.change(screen.getByPlaceholderText(/https:\/\/api\.example\.com/i), {
      target: { value: 'https://api.example.com/health' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    await waitFor(() => expect(executorMock).toHaveBeenCalled());
    await waitFor(() => expect(storageMocks.saveHistoryItem).toHaveBeenCalled());
  });
});
