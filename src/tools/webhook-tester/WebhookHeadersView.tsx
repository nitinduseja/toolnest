import React, { useState } from 'react';
import { Copy, Check, Terminal, ShieldCheck } from 'lucide-react';
import { WebhookSignatureResult } from './types';
import { generateCurlCommand } from './webhookLogic';
import { copyToClipboard } from '@/lib/clipboard';

interface WebhookHeadersViewProps {
  signatureResult: WebhookSignatureResult | null;
  targetUrl: string;
  payload: string;
}

export const WebhookHeadersView: React.FC<WebhookHeadersViewProps> = ({
  signatureResult,
  targetUrl,
  payload,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!signatureResult) return null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    [signatureResult.headerName]: signatureResult.headerValue,
  };
  if (signatureResult.timestamp) {
    headers['X-Timestamp'] = String(signatureResult.timestamp);
  }

  const curlCommand = generateCurlCommand(
    targetUrl || 'https://your-api.com/webhook',
    headers,
    payload
  );

  const handleCopy = async (text: string, key: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant bg-surface-container-low p-4">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          <h3 className="text-xs font-bold tracking-wider text-outline uppercase">
            Computed Signature &amp; HTTP Headers
          </h3>
        </div>
      </div>

      {/* Headers Table */}
      <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface">
        <table className="w-full text-left font-mono text-xs">
          <thead className="border-b border-outline-variant bg-surface-container-high/60 text-[11px] text-outline">
            <tr>
              <th className="px-3 py-2">Header Name</th>
              <th className="px-3 py-2">Header Value</th>
              <th className="px-3 py-2 text-right">Copy</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/40">
            {Object.entries(headers).map(([key, value]) => (
              <tr key={key} className="transition-colors hover:bg-surface-container/30">
                <td className="px-3 py-2.5 font-semibold text-primary">{key}</td>
                <td className="max-w-sm truncate px-3 py-2.5 text-[11px] text-on-surface">
                  {value}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleCopy(value, key)}
                    className="cursor-pointer rounded p-1 text-outline transition-colors hover:text-primary"
                  >
                    {copiedKey === key ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* cURL Command Stage */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-outline">
            <Terminal className="h-3.5 w-3.5 text-primary" />
            <span>Ready-to-run cURL Command</span>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(curlCommand, 'curl')}
            className="flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline"
          >
            {copiedKey === 'curl' ? (
              <Check className="h-3 w-3 text-emerald-500" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            <span>{copiedKey === 'curl' ? 'Copied' : 'Copy cURL'}</span>
          </button>
        </div>
        <pre className="max-h-48 overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-3.5 font-mono text-[11px] text-on-surface">
          <code>{curlCommand}</code>
        </pre>
      </div>
    </div>
  );
};
