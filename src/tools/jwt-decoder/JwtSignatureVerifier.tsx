import React from 'react';
import { Copy, Check, ShieldCheck, ShieldAlert, Key } from 'lucide-react';

interface JwtSignatureVerifierProps {
  signature: string;
  secretKey: string;
  sigStatus: 'idle' | 'valid' | 'invalid' | 'error';
  sigError: string | null;
  isCopied: boolean;
  onSecretChange: (secret: string) => void;
  onCopySignature: () => void;
}

export const JwtSignatureVerifier: React.FC<JwtSignatureVerifierProps> = ({
  signature,
  secretKey,
  sigStatus,
  sigError,
  isCopied,
  onSecretChange,
  onCopySignature,
}) => {
  return (
    <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Key className="h-4 w-4 shrink-0 text-primary" />
          <span className="text-xs font-semibold text-on-surface">
            HMAC-SHA256 Signature Verification
          </span>
        </div>
        <button
          type="button"
          onClick={onCopySignature}
          disabled={!signature}
          className="flex items-center gap-1 text-[11px] text-outline hover:text-on-surface disabled:opacity-40"
        >
          {isCopied ? (
            <Check className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          <span>{isCopied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="jwt-secret" className="text-xs font-medium text-outline">
          Secret Key (for HS256 validation):
        </label>
        <input
          id="jwt-secret"
          type="password"
          value={secretKey}
          onChange={(e) => onSecretChange(e.target.value)}
          placeholder="Enter secret key to verify signature..."
          className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 font-mono text-xs text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary-container focus:outline-none"
        />
      </div>

      {sigStatus === 'valid' && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-400">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span className="font-semibold">
            Signature Verified: Valid secret key for this token.
          </span>
        </div>
      )}
      {sigStatus === 'invalid' && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-400">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span className="font-semibold">
            {sigError || 'Signature Invalid: Secret key does not match.'}
          </span>
        </div>
      )}

      <div className="rounded-lg border border-outline-variant/50 bg-surface-container-lowest p-2.5 font-mono text-xs break-all text-outline">
        {signature || '// Token signature string'}
      </div>
    </div>
  );
};
