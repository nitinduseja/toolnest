import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryParamsEditor } from './QueryParamsEditor';
import { WebhookSignerModal } from './WebhookSignerModal';
import type { KeyValueItem } from './types';

describe('QueryParamsEditor', () => {
  it('renders empty state, adds, updates, toggles, and deletes query parameters', () => {
    const onChange = vi.fn();
    const { rerender } = render(<QueryParamsEditor params={[]} onChange={onChange} />);

    expect(screen.getByText(/No query parameters added/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Add Parameter/i }));
    expect(onChange).toHaveBeenCalledWith([
      expect.objectContaining({ key: '', value: '', enabled: true }),
    ]);

    const params: KeyValueItem[] = [{ id: 'p1', key: 'page', value: '1', enabled: true }];
    rerender(<QueryParamsEditor params={params} onChange={onChange} />);
    expect(screen.getByText('QUERY PARAMETERS (1)')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenLastCalledWith([
      { id: 'p1', key: 'page', value: '1', enabled: false },
    ]);

    fireEvent.change(screen.getByPlaceholderText('Key'), { target: { value: 'limit' } });
    expect(onChange).toHaveBeenLastCalledWith([
      { id: 'p1', key: 'limit', value: '1', enabled: true },
    ]);

    fireEvent.change(screen.getByPlaceholderText('Value'), { target: { value: '50' } });
    expect(onChange).toHaveBeenLastCalledWith([
      { id: 'p1', key: 'page', value: '50', enabled: true },
    ]);

    fireEvent.click(screen.getByTitle('Delete parameter'));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });
});

describe('WebhookSignerModal', () => {
  it('returns null when closed and signs/updates webhook signature header when open', async () => {
    const onClose = vi.fn();
    const onApplyHeader = vi.fn();

    const { container, rerender } = render(
      <WebhookSignerModal
        isOpen={false}
        payload='{"event":"ping"}'
        headers={[]}
        onClose={onClose}
        onApplyHeader={onApplyHeader}
      />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <WebhookSignerModal
        isOpen
        payload='{"event":"ping"}'
        headers={[{ id: 'h0', key: 'Content-Type', value: 'application/json', enabled: true }]}
        onClose={onClose}
        onApplyHeader={onApplyHeader}
      />
    );

    const applyBtn = screen.getByRole('button', { name: /Calculate & Apply Header/i });
    expect(applyBtn).toBeDisabled();

    fireEvent.change(container.querySelector('select')!, { target: { value: 'stripe' } });
    fireEvent.change(screen.getByPlaceholderText('whsec_...'), {
      target: { value: 'my_webhook_secret' },
    });
    expect(applyBtn).toBeEnabled();

    fireEvent.click(applyBtn);
    await waitFor(() => expect(onApplyHeader).toHaveBeenCalled());
    expect(onApplyHeader).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ key: 'Stripe-Signature', enabled: true })])
    );
    expect(onClose).toHaveBeenCalled();

    // Existing header update path (GitHub)
    rerender(
      <WebhookSignerModal
        isOpen
        payload='{"event":"push"}'
        headers={[{ id: 'h_gh', key: 'X-Hub-Signature-256', value: 'old', enabled: false }]}
        onClose={onClose}
        onApplyHeader={onApplyHeader}
      />
    );
    fireEvent.change(container.querySelector('select')!, { target: { value: 'github' } });
    fireEvent.click(screen.getByRole('button', { name: /Calculate & Apply Header/i }));
    await waitFor(() =>
      expect(onApplyHeader).toHaveBeenLastCalledWith([
        expect.objectContaining({
          id: 'h_gh',
          key: 'X-Hub-Signature-256',
          enabled: true,
        }),
      ])
    );
  });
});
