import React, { useState, useMemo, useEffect } from 'react';
import { Copy, Check, Trash2, KeyRound, AlertTriangle, Clock } from 'lucide-react';
import { parseJwt, getSampleJwt, verifyJwtSignature } from './jwtLogic';
import { copyToClipboard } from '@/lib/clipboard';
import { CrossToolHandoffButton } from '@/components/molecules/CrossToolHandoffButton';
import { useToolHandoff } from '@/lib/handoff/crossToolHandoff';
import { JwtSignatureVerifier } from './JwtSignatureVerifier';

const HANDOFF_TARGETS = [
  {
    toolId: 'jwt-studio',
    label: 'Edit in JWT Studio',
    description: 'Edit claims, resign token, or modify expiration',
  },
];

export const JwtDecoderTool: React.FC = () => {
  const [tokenInput, setTokenInput] = useState<string>(getSampleJwt());
  const [secretKey, setSecretKey] = useState<string>('');
  const [sigStatus, setSigStatus] = useState<'idle' | 'valid' | 'invalid' | 'error'>('idle');
  const [sigError, setSigError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useToolHandoff('jwt-decoder', (payload) => {
    if (payload) setTokenInput(payload);
  });

  const parsed = useMemo(() => parseJwt(tokenInput), [tokenInput]);

  const hasSecret = Boolean(secretKey.trim() && parsed.valid);

  useEffect(() => {
    let isCancelled = false;
    if (!hasSecret) return;

    verifyJwtSignature(tokenInput, secretKey)
      .then((res) => {
        if (isCancelled) return;
        setSigStatus(res.error ? 'error' : res.verified ? 'valid' : 'invalid');
        setSigError(res.error || (res.verified ? null : 'Signature does not match secret key'));
      })
      .catch((err: unknown) => {
        if (isCancelled) return;
        setSigStatus('error');
        setSigError(err instanceof Error ? err.message : 'Verification failed');
      });

    return () => {
      isCancelled = true;
    };
  }, [tokenInput, secretKey, hasSecret]);

  const effectiveSigStatus = hasSecret ? sigStatus : 'idle';
  const effectiveSigError = hasSecret ? sigError : null;

  const handleCopy = async (text: string, key: string) => {
    if (!text) return;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const formattedHeader = parsed.header ? JSON.stringify(parsed.header, null, 2) : '';
  const formattedPayload = parsed.payload ? JSON.stringify(parsed.payload, null, 2) : '';

  return (
    <div className="space-y-6">
      {/* Notice Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 shrink-0 text-primary" />
          <span>
            <strong>Zero Network Transmission:</strong> JWTs are decoded and verified completely in
            your browser memory via native Web Crypto. Secrets are never transmitted.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <CrossToolHandoffButton
            sourceToolId="jwt-decoder"
            targets={HANDOFF_TARGETS}
            getData={() => tokenInput}
            disabled={!tokenInput}
          />
          <button
            type="button"
            onClick={() => {
              setTokenInput(getSampleJwt());
              setSecretKey('');
            }}
            className="rounded-lg bg-surface-container px-2.5 py-1 font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            Load Sample
          </button>
          <button
            type="button"
            onClick={() => {
              setTokenInput('');
              setSecretKey('');
            }}
            disabled={!tokenInput}
            className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-red-400 disabled:opacity-40"
            title="Clear Token"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Token Input Area */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <label className="text-xs font-semibold tracking-wider text-outline uppercase">
            Encoded JWT Token
          </label>
          <span className="font-mono text-[11px] text-outline">
            {tokenInput.length} chars • {tokenInput ? tokenInput.split('.').length : 0}/3 parts
          </span>
        </div>
        <textarea
          value={tokenInput}
          onChange={(e) => setTokenInput(e.target.value)}
          placeholder="Paste JWT string (header.payload.signature) here..."
          className="h-32 w-full resize-y rounded-xl border border-outline-variant bg-surface-container-low p-3 font-mono text-xs text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary-container focus:outline-none sm:h-28"
        />
      </div>

      {/* Validation / Status Indicator */}
      {parsed.error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{parsed.error}</span>
        </div>
      )}

      {parsed.valid && parsed.claimsSummary && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 text-xs ${
            parsed.claimsSummary.isExpired
              ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
          }`}
        >
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0" />
            <span className="font-semibold">
              {parsed.claimsSummary.isExpired ? 'Token Expired' : 'Active Token'}
            </span>
            <span>—</span>
            <span>{parsed.claimsSummary.timeRemainingText || 'No expiration set'}</span>
          </div>
          {parsed.claimsSummary.expirationDate && (
            <span className="font-mono text-[11px]">
              Exp: {parsed.claimsSummary.expirationDate.toLocaleString()}
            </span>
          )}
        </div>
      )}

      {/* Decoded Output Panels (Header & Payload) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Header Panel */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-wider text-outline uppercase">
                Header
              </span>
              {Boolean(parsed.header?.alg) && (
                <span className="rounded bg-primary-container/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                  {String(parsed.header?.alg)}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => handleCopy(formattedHeader, 'header')}
              disabled={!formattedHeader}
              className="flex items-center gap-1 text-[11px] text-outline hover:text-on-surface disabled:opacity-40"
            >
              {copiedKey === 'header' ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === 'header' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="h-64 w-full overflow-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-4 font-mono text-xs text-on-surface">
            {formattedHeader || '// Decoded header JSON will appear here'}
          </pre>
        </div>

        {/* Payload Panel */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-wider text-outline uppercase">
                Payload (Claims)
              </span>
              {parsed.claimsSummary?.subject && (
                <span className="max-w-[150px] truncate rounded bg-surface-container px-2 py-0.5 font-mono text-[10px] text-on-surface-variant">
                  sub: {parsed.claimsSummary.subject}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => handleCopy(formattedPayload, 'payload')}
              disabled={!formattedPayload}
              className="flex items-center gap-1 text-[11px] text-outline hover:text-on-surface disabled:opacity-40"
            >
              {copiedKey === 'payload' ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === 'payload' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="h-64 w-full overflow-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-4 font-mono text-xs text-on-surface">
            {formattedPayload || '// Decoded payload JSON will appear here'}
          </pre>
        </div>
      </div>

      <JwtSignatureVerifier
        signature={parsed.signature}
        secretKey={secretKey}
        sigStatus={effectiveSigStatus}
        sigError={effectiveSigError}
        isCopied={copiedKey === 'signature'}
        onSecretChange={setSecretKey}
        onCopySignature={() => handleCopy(parsed.signature, 'signature')}
      />
    </div>
  );
};

export default JwtDecoderTool;
