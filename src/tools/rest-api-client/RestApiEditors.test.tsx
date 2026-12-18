import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryParamsEditor } from './QueryParamsEditor';
import { WebhookSignerModal } from './WebhookSignerModal';
import { BodyEditor } from './BodyEditor';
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

describe('BodyEditor', () => {
  it('switches body types, prettifies valid JSON, flags invalid JSON, and edits form fields', () => {
    const onBodyTypeChange = vi.fn();
    const onBodyContentChange = vi.fn();
    const onFormParamsChange = vi.fn();

    const { container, rerender } = render(
      <BodyEditor
        bodyType="none"
        bodyContent=""
        formParams={[]}
        onBodyTypeChange={onBodyTypeChange}
        onBodyContentChange={onBodyContentChange}
        onFormParamsChange={onFormParamsChange}
      />
    );

    expect(screen.getByText(/No request body will be sent/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'JSON' }));
    expect(onBodyTypeChange).toHaveBeenCalledWith('json');

    rerender(
      <BodyEditor
        bodyType="json"
        bodyContent='{"a":1}'
        formParams={[]}
        onBodyTypeChange={onBodyTypeChange}
        onBodyContentChange={onBodyContentChange}
        onFormParamsChange={onFormParamsChange}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Prettify JSON/i }));
    expect(onBodyContentChange).toHaveBeenCalledWith('{\n  "a": 1\n}');

    rerender(
      <BodyEditor
        bodyType="json"
        bodyContent="{invalid"
        formParams={[]}
        onBodyTypeChange={onBodyTypeChange}
        onBodyContentChange={onBodyContentChange}
        onFormParamsChange={onFormParamsChange}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Prettify JSON/i }));
    expect(container.querySelector('.text-red-500')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '{"b":2}' } });
    expect(onBodyContentChange).toHaveBeenCalledWith('{"b":2}');

    rerender(
      <BodyEditor
        bodyType="form"
        bodyContent=""
        formParams={[{ id: 'f1', key: 'user', value: 'alice', enabled: true }]}
        onBodyTypeChange={onBodyTypeChange}
        onBodyContentChange={onBodyContentChange}
        onFormParamsChange={onFormParamsChange}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Add Field/i }));
    expect(onFormParamsChange).toHaveBeenCalledWith([
      { id: 'f1', key: 'user', value: 'alice', enabled: true },
      expect.objectContaining({ key: '', value: '', enabled: true }),
    ]);

    fireEvent.click(screen.getByRole('checkbox'));
    expect(onFormParamsChange).toHaveBeenLastCalledWith([
      { id: 'f1', key: 'user', value: 'alice', enabled: false },
    ]);

    fireEvent.change(screen.getByPlaceholderText('Field Name'), { target: { value: 'role' } });
    fireEvent.change(screen.getByPlaceholderText('Field Value'), { target: { value: 'admin' } });
    fireEvent.click(
      container.querySelectorAll('button')[container.querySelectorAll('button').length - 1]
    );
    expect(onFormParamsChange).toHaveBeenLastCalledWith([]);
  });
});
