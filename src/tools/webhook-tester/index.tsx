import React, { useState, useEffect } from 'react';
import { Send, Sparkles, RefreshCw } from 'lucide-react';
import { WebhookProvider, WebhookSignatureResult } from './types';
import { WEBHOOK_TEMPLATES } from './webhookTemplates';
import { generateProviderSignature } from './webhookLogic';
import { WebhookHeadersView } from './WebhookHeadersView';

export const WebhookTesterTool: React.FC = () => {
  const [provider, setProvider] = useState<WebhookProvider>('github');
  const [secret, setSecret] = useState<string>('whsec_my_super_secret_key_123');
  const [showSecret, setShowSecret] = useState<boolean>(false);
  const [targetUrl, setTargetUrl] = useState<string>('https://httpbin.org/post');
  const [payload, setPayload] = useState<string>(WEBHOOK_TEMPLATES[0].payload);
  const [signatureResult, setSignatureResult] = useState<WebhookSignatureResult | null>(null);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [sendResult, setSendResult] = useState<{ status: number; text: string } | null>(null);

  useEffect(() => {
    let isCancelled = false;
    generateProviderSignature({
      provider,
      payload,
      secret,
    }).then((res) => {
      if (!isCancelled) setSignatureResult(res);
    });
    return () => {
      isCancelled = true;
    };
  }, [provider, payload, secret]);

  const handleApplyTemplate = (templateId: string) => {
    const tmpl = WEBHOOK_TEMPLATES.find((t) => t.id === templateId);
    if (tmpl) {
      setProvider(tmpl.provider);
      setPayload(tmpl.payload);
      setSendResult(null);
    }
  };

  const handleSendTest = async () => {
    if (!signatureResult || !targetUrl) return;
    setIsSending(true);
    setSendResult(null);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        [signatureResult.headerName]: signatureResult.headerValue,
      };
      const res = await fetch(targetUrl, {
        method: 'POST',
        headers,
        body: payload,
      });
      const text = await res.text();
      setSendResult({ status: res.status, text: text.slice(0, 1000) });
    } catch (err) {
      setSendResult({
        status: 0,
        text:
          err instanceof Error
            ? err.message
            : 'Network / CORS error. Use cURL for direct localhost calls.',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-outline-variant bg-surface-container-low p-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-on-surface">
              Webhook Payload Generator &amp; Signer
            </h2>
            <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
              Studio Tool
            </span>
          </div>
          <p className="mt-0.5 text-xs text-outline">
            Craft simulated webhooks, compute provider HMAC-SHA256 signatures, and inspect
            verification headers.
          </p>
        </div>

        {/* Template Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 flex items-center gap-1 text-xs font-medium text-outline">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Events:
          </span>
          {WEBHOOK_TEMPLATES.map((tmpl) => (
            <button
              key={tmpl.id}
              type="button"
              onClick={() => handleApplyTemplate(tmpl.id)}
              className="cursor-pointer rounded-lg border border-outline-variant bg-surface px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container"
            >
              {tmpl.name}
            </button>
          ))}
        </div>
      </div>

      {/* Configuration Inputs */}
      <div className="space-y-4 rounded-2xl border border-outline-variant bg-surface-container-low p-4">
        <h3 className="text-xs font-bold tracking-wider text-outline uppercase">
          Signing Parameters
        </h3>

        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
          {/* Provider */}
          <div>
            <label className="text-[11px] font-medium text-outline">Provider Format</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as WebhookProvider)}
              className="mt-1 w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-on-surface"
            >
              <option value="github">GitHub (sha256=hex)</option>
              <option value="stripe">Stripe (t=ts,v1=hex)</option>
              <option value="shopify">Shopify (base64)</option>
              <option value="slack">Slack (v0=hex)</option>
              <option value="custom">Generic (raw hex)</option>
            </select>
          </div>

          {/* Secret Key */}
          <div>
            <label className="flex items-center justify-between text-[11px] font-medium text-outline">
              <span>Webhook Secret</span>
              <button
                type="button"
                onClick={() => setShowSecret(!showSecret)}
                className="cursor-pointer text-[10px] text-primary hover:underline"
              >
                {showSecret ? 'Hide' : 'Show'}
              </button>
            </label>
            <div className="relative mt-1">
              <input
                type={showSecret ? 'text' : 'password'}
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 font-mono text-on-surface"
              />
            </div>
          </div>

          {/* Target URL */}
          <div>
            <label className="text-[11px] font-medium text-outline">Target URL Endpoint</label>
            <input
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="mt-1 w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 font-mono text-on-surface"
            />
          </div>
        </div>
      </div>

      {/* Payload Editor */}
      <div className="space-y-1.5">
        <label className="px-1 text-xs font-semibold text-outline">
          JSON WEBHOOK PAYLOAD (BODY)
        </label>
        <textarea
          rows={10}
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          placeholder="Paste JSON webhook payload..."
          className="w-full rounded-xl border border-outline-variant bg-surface-container-low p-3.5 font-mono text-xs text-on-surface focus:border-primary focus:outline-hidden"
        />
      </div>

      {/* Signature & Header View */}
      <WebhookHeadersView
        signatureResult={signatureResult}
        targetUrl={targetUrl}
        payload={payload}
      />

      {/* Direct Test Dispatcher */}
      <div className="space-y-3 rounded-2xl border border-outline-variant bg-surface-container-low p-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold tracking-wider text-outline uppercase">
            Test Dispatch
          </div>
          <button
            type="button"
            onClick={handleSendTest}
            disabled={isSending}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow-xs transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isSending ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>{isSending ? 'Sending Webhook...' : 'Send Test Webhook'}</span>
          </button>
        </div>

        {sendResult && (
          <div className="space-y-1 rounded-xl border border-outline-variant bg-surface p-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-on-surface">Response:</span>
              <span
                className={`font-mono font-bold ${
                  sendResult.status >= 200 && sendResult.status < 300
                    ? 'text-emerald-500'
                    : 'text-amber-500'
                }`}
              >
                Status {sendResult.status || 'Client Error'}
              </span>
            </div>
            <pre className="max-h-40 overflow-x-auto rounded-lg bg-surface-container-lowest p-2.5 font-mono text-[11px] text-on-surface">
              <code>{sendResult.text}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebhookTesterTool;
