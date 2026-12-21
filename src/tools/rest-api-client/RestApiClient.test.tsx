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

  it('opens history, import, code snippet, webhook signer, environment modals, and loads sample requests', async () => {
    render(
      <MemoryRouter>
        <RestApiClientTool />
      </MemoryRouter>
    );

    await waitFor(() => expect(storageMocks.getHistoryItems).toHaveBeenCalled());

    // Add assertion via Tests tab and execute Send to trigger assertion evaluation
    fireEvent.click(screen.getByRole('button', { name: /Tests \(/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Status is 200' }));
    fireEvent.change(screen.getByPlaceholderText(/https:\/\/api\.example\.com/i), {
      target: { value: 'https://api.example.com/status' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(storageMocks.saveHistoryItem).toHaveBeenCalled());

    // Open History drawer, clear history, and close it
    fireEvent.click(screen.getByRole('button', { name: /History/i }));
    expect(screen.getByText('RECENT REQUESTS')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Clear All/i }));
    await waitFor(() => expect(storageMocks.clearHistory).toHaveBeenCalled());
    fireEvent.click(
      screen.getByRole('button', { name: /Collections \(/i }).parentElement!.nextElementSibling!
    );

    // Import single cURL command
    fireEvent.click(screen.getByRole('button', { name: /^Import$/i }));
    fireEvent.change(screen.getByPlaceholderText(/Paste cURL command/i), {
      target: { value: 'curl -X POST https://api.example.com/imported' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Parse & Import/i }));
    await waitFor(() => {
      expect(
        (screen.getByPlaceholderText(/https:\/\/api\.example\.com/i) as HTMLInputElement).value
      ).toContain('https://api.example.com/imported');
    });

    // Open and close Code Snippet, Sign Webhook, and Environment modals
    fireEvent.click(screen.getByRole('button', { name: /Code/i }));
    fireEvent.click(
      screen.getByText('Generate Client Code Snippet').parentElement!.nextElementSibling!
    );

    fireEvent.click(screen.getByRole('button', { name: /Webhook/i }));
    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));

    fireEvent.click(screen.getByTitle('Manage environments'));
    fireEvent.click(screen.getByText('ENVIRONMENTS').nextElementSibling!);
    await waitFor(() => expect(storageMocks.saveEnvironments).toHaveBeenCalled());
    fireEvent.click(
      screen.getByText('Manage Environments & Secrets').parentElement!.nextElementSibling!
    );

    // Select sample request
    const selects = screen.getAllByRole('combobox');
    const sampleSelect = selects[1] as HTMLSelectElement;
    const firstOption = Array.from(sampleSelect.options).find((o) => o.value && !o.disabled);
    if (firstOption) {
      fireEvent.change(sampleSelect, { target: { value: firstOption.value } });
    }
  });
});
