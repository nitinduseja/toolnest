import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { WebhookTesterTool } from './index';

describe('WebhookTester Component', () => {
  it('renders provider templates and computes HMAC signature headers', async () => {
    render(<WebhookTesterTool />);
    expect(screen.getByText('Webhook Payload Generator & Signer')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('X-Hub-Signature-256')).toBeInTheDocument();
    });
    expect(screen.getByText(/curl -X POST/)).toBeInTheDocument();
  });

  it('switches template event to Stripe and updates header format', async () => {
    render(<WebhookTesterTool />);
    fireEvent.click(screen.getByText('Stripe: payment_intent.succeeded'));

    await waitFor(() => {
      expect(screen.getByText('Stripe-Signature')).toBeInTheDocument();
    });
  });

  it('toggles webhook secret visibility and copies cURL snippet', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<WebhookTesterTool />);

    await waitFor(() => {
      expect(screen.getByText('Copy cURL')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Show'));
    expect(screen.getByText('Hide')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Copy cURL'));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });

  it('updates provider, secret, payload, and dispatches test webhooks via fetch', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        status: 200,
        text: async () => '{"received":true}',
      } as Response)
      .mockRejectedValueOnce(new Error('Network blocked'));

    const { container } = render(<WebhookTesterTool />);

    await waitFor(() => expect(screen.getByText('X-Hub-Signature-256')).toBeInTheDocument());

    fireEvent.change(container.querySelector('select')!, { target: { value: 'shopify' } });
    await waitFor(() => expect(screen.getByText('X-Shopify-Hmac-Sha256')).toBeInTheDocument());

    const secretInput = container.querySelector('input[type="password"]')!;
    fireEvent.change(secretInput, { target: { value: 'whsec_updated' } });

    const urlInput = container.querySelector('input[type="url"]')!;
    fireEvent.change(urlInput, { target: { value: 'https://example.org/hook' } });

    const payloadArea = screen.getByPlaceholderText(/Paste JSON webhook payload/i);
    fireEvent.change(payloadArea, { target: { value: '{"event":"order.paid"}' } });

    fireEvent.click(screen.getByRole('button', { name: /Send Test Webhook/i }));
    await screen.findByText('Status 200');
    expect(screen.getByText('{"received":true}')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Send Test Webhook/i }));
    await screen.findByText('Status Client Error');
    expect(screen.getByText('Network blocked')).toBeInTheDocument();

    fetchSpy.mockRestore();
  });
});
