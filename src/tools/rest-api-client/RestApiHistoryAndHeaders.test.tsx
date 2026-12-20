import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HeadersEditor } from './HeadersEditor';
import { HistoryDrawer } from './HistoryDrawer';
import type { ApiRequest, HistoryItem, KeyValueItem } from './types';

function makeRequest(overrides: Partial<ApiRequest> = {}): ApiRequest {
  return {
    id: 'req-1',
    name: 'Get Profile',
    collectionName: 'Users',
    method: 'GET',
    url: 'https://api.example.com/me',
    params: [],
    headers: [],
    auth: { type: 'none' },
    bodyType: 'none',
    bodyContent: '',
    formParams: [],
    ...overrides,
  };
}

describe('HeadersEditor', () => {
  it('renders empty state, adds via button and quick preset, edits, toggles, and deletes headers', () => {
    const onChange = vi.fn();
    const { rerender } = render(<HeadersEditor headers={[]} onChange={onChange} />);

    expect(screen.getByText('No custom request headers configured.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Add Header/i }));
    expect(onChange).toHaveBeenCalledWith([
      expect.objectContaining({ key: '', value: '', enabled: true }),
    ]);

    fireEvent.click(screen.getByRole('button', { name: '+Content-Type' }));
    expect(onChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ key: 'Content-Type', value: '', enabled: true }),
    ]);

    const headers: KeyValueItem[] = [
      { id: 'h1', key: 'Accept', value: 'application/json', enabled: true },
    ];
    rerender(<HeadersEditor headers={headers} onChange={onChange} />);
    expect(screen.getByText('REQUEST HEADERS (1)')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenLastCalledWith([
      { id: 'h1', key: 'Accept', value: 'application/json', enabled: false },
    ]);

    fireEvent.change(screen.getByPlaceholderText('Header Name'), {
      target: { value: 'Authorization' },
    });
    fireEvent.change(screen.getByPlaceholderText('Value'), { target: { value: 'Bearer xyz' } });
    fireEvent.click(screen.getByTitle('Delete header'));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });
});

describe('HistoryDrawer', () => {
  const baseReq = makeRequest();
  const history: HistoryItem[] = [
    { id: 'hist-1', timestamp: 1_700_000_000_000, request: baseReq },
    {
      id: 'hist-2',
      timestamp: 1_700_000_005_000,
      request: makeRequest({ id: 'req-2', method: 'POST', url: 'https://api.example.com/orders' }),
    },
  ];

  it('filters history, loads a request, clears history, and switches to collections tab', () => {
    const callbacks = {
      onClose: vi.fn(),
      onSelectRequest: vi.fn(),
      onClearHistory: vi.fn(),
      onSaveToCollection: vi.fn(),
      onDeleteFromCollection: vi.fn(),
      onDeleteCollection: vi.fn(),
      onRenameCollection: vi.fn(),
      onDuplicateRequest: vi.fn(),
      onRunCollection: vi.fn(),
      onExportCollection: vi.fn(),
      onExportAll: vi.fn(),
    };

    const { container, rerender } = render(
      <HistoryDrawer
        isOpen={false}
        history={history}
        collections={[baseReq]}
        currentRequest={baseReq}
        {...callbacks}
      />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <HistoryDrawer
        isOpen
        history={history}
        collections={[baseReq]}
        currentRequest={baseReq}
        {...callbacks}
      />
    );

    const filterInput = screen.getByPlaceholderText('Filter history...');
    fireEvent.change(filterInput, { target: { value: 'orders' } });
    expect(screen.queryByText('https://api.example.com/me')).not.toBeInTheDocument();
    expect(screen.getByText('https://api.example.com/orders')).toBeInTheDocument();

    fireEvent.change(filterInput, { target: { value: 'nomatch' } });
    expect(screen.getByText('No matching history found.')).toBeInTheDocument();

    fireEvent.change(filterInput, { target: { value: '' } });
    fireEvent.click(screen.getByText('https://api.example.com/me'));
    expect(callbacks.onSelectRequest).toHaveBeenCalledWith(baseReq);
    expect(callbacks.onClose).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Clear All/i }));
    expect(callbacks.onClearHistory).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Collections \(1\)/i }));
    expect(screen.getByText('Save Current Request')).toBeInTheDocument();
  });
});
