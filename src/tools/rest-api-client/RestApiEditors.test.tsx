import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryParamsEditor } from './QueryParamsEditor';
import { WebhookSignerModal } from './WebhookSignerModal';
import { BodyEditor } from './BodyEditor';
import { AssertionsEditor } from './AssertionsEditor';
import { generateWebhookSignature } from './webhookLogic';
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

  it('AssertionsEditor adds presets, toggles, edits targetValue, and deletes assertions', () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <AssertionsEditor assertions={[]} onChange={onChange} />
    );

    expect(
      screen.getByText(/Add tests above to automatically assert status codes/i)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Status is 200' }));
    expect(onChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ type: 'status-200', enabled: true }),
    ]);

    fireEvent.click(screen.getByRole('button', { name: 'Time < 500ms' }));
    expect(onChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ type: 'time-under', targetValue: '500', enabled: true }),
    ]);

    fireEvent.click(screen.getByRole('button', { name: 'Is Valid JSON' }));
    expect(onChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ type: 'is-json', enabled: true }),
    ]);

    const assertions = [
      { id: 'a1', type: 'body-contains' as const, targetValue: 'id', enabled: true },
    ];
    rerender(<AssertionsEditor assertions={assertions} onChange={onChange} />);

    fireEvent.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenLastCalledWith([
      { id: 'a1', type: 'body-contains', targetValue: 'id', enabled: false },
    ]);

    fireEvent.change(screen.getByPlaceholderText('Substring to match'), {
      target: { value: 'token' },
    });
    expect(onChange).toHaveBeenLastCalledWith([
      { id: 'a1', type: 'body-contains', targetValue: 'token', enabled: true },
    ]);

    fireEvent.click(
      container.querySelectorAll('button')[container.querySelectorAll('button').length - 1]
    );
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('generateWebhookSignature produces valid headers across all webhook providers', async () => {
    const github = await generateWebhookSignature('github', 'sec', '{"ok":1}');
    expect(github.headerName).toBe('X-Hub-Signature-256');
    expect(github.headerValue).toMatch(/^sha256=[0-9a-f]{64}$/);

    const stripe = await generateWebhookSignature('stripe', 'sec', '{"ok":1}');
    expect(stripe.headerName).toBe('Stripe-Signature');
    expect(stripe.headerValue).toMatch(/^t=\d+,v1=[0-9a-f]{64}$/);

    const shopify = await generateWebhookSignature('shopify', 'sec', '{"ok":1}');
    expect(shopify.headerName).toBe('X-Shopify-Hmac-Sha256');
    expect(shopify.headerValue.length).toBeGreaterThan(20);

    const slack = await generateWebhookSignature('slack', 'sec', '{"ok":1}');
    expect(slack.headerName).toBe('X-Slack-Signature');
    expect(slack.headerValue).toMatch(/^v0=[0-9a-f]{64}$/);

    const custom = await generateWebhookSignature('custom', 'sec', '{"ok":1}');
    expect(custom.headerName).toBe('X-Signature-SHA256');
    expect(custom.headerValue).toMatch(/^[0-9a-f]{64}$/);
  });
});
