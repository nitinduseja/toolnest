import React, { useState } from 'react';
import { ShieldCheck, X, KeyRound, Check } from 'lucide-react';
import { WebhookProvider, generateWebhookSignature } from './webhookLogic';
import { KeyValueItem } from './types';

export interface WebhookSignerModalProps {
  isOpen: boolean;
  payload: string;
  headers: KeyValueItem[];
  onClose: () => void;
  onApplyHeader: (newHeaders: KeyValueItem[]) => void;
}

const PROVIDERS: { id: WebhookProvider; label: string; header: string }[] = [
  { id: 'github', label: 'GitHub (X-Hub-Signature-256)', header: 'X-Hub-Signature-256' },
  { id: 'stripe', label: 'Stripe (Stripe-Signature)', header: 'Stripe-Signature' },
  { id: 'shopify', label: 'Shopify (X-Shopify-Hmac-Sha256)', header: 'X-Shopify-Hmac-Sha256' },
  { id: 'slack', label: 'Slack (X-Slack-Signature)', header: 'X-Slack-Signature' },
  { id: 'custom', label: 'Custom SHA256', header: 'X-Signature-SHA256' },
];

export const WebhookSignerModal: React.FC<WebhookSignerModalProps> = ({
  isOpen,
  payload,
  headers,
  onClose,
  onApplyHeader,
}) => {
  const [provider, setProvider] = useState<WebhookProvider>('github');
  const [secret, setSecret] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSign = async () => {
    if (!secret.trim()) return;
    setIsGenerating(true);
    try {
      const res = await generateWebhookSignature(provider, secret.trim(), payload || '');
      const existingIdx = headers.findIndex(
        (h) => h.key.toLowerCase() === res.headerName.toLowerCase()
      );

      let nextHeaders: KeyValueItem[];
      if (existingIdx > -1) {
        nextHeaders = headers.map((h, i) =>
          i === existingIdx ? { ...h, value: res.headerValue, enabled: true } : h
        );
      } else {
        nextHeaders = [
          ...headers,
          { id: `h_sig_${Date.now()}`, key: res.headerName, value: res.headerValue, enabled: true },
        ];
      }
      onApplyHeader(nextHeaders);
      onClose();
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="flex w-full max-w-md flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant p-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            <span className="text-sm font-semibold text-on-surface">
              Sign Webhook Payload (HMAC)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-3 p-4 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-outline">Webhook Provider</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as WebhookProvider)}
              className="w-full rounded-lg border border-outline-variant bg-surface-container p-2 text-on-surface focus:outline-hidden"
            >
              {PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-outline">Webhook Secret</label>
            <div className="flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-container p-2">
              <KeyRound className="h-4 w-4 shrink-0 text-primary" />
              <input
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="whsec_..."
                className="w-full bg-transparent font-mono text-on-surface focus:outline-hidden"
              />
            </div>
            <p className="mt-1 text-[11px] text-outline">
              Secret is processed purely in your browser via Web Crypto API. Never transmitted.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-outline-variant bg-surface-container-lowest p-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSign}
            disabled={!secret.trim() || isGenerating}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow-xs hover:bg-primary/90 disabled:opacity-40"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Calculate & Apply Header</span>
          </button>
        </div>
      </div>
    </div>
  );
};
