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
    <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Key className="w-4 h-4 text-primary shrink-0" />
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
            <Check className="w-3.5 h-3.5 text-emerald-500" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          <span>{isCopied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="jwt-secret" className="text-xs text-outline font-medium">
          Secret Key (for HS256 validation):
        </label>
        <input
          id="jwt-secret"
          type="password"
          value={secretKey}
          onChange={(e) => onSecretChange(e.target.value)}
          placeholder="Enter secret key to verify signature..."
          className="w-full px-3 py-2 rounded-xl bg-surface border border-outline-variant font-mono text-xs text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container"
        />
      </div>

      {sigStatus === 'valid' && (
        <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-xs text-emerald-400">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span className="font-semibold">
            Signature Verified: Valid secret key for this token.
          </span>
        </div>
      )}
      {sigStatus === 'invalid' && (
        <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center gap-2 text-xs text-red-400">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span className="font-semibold">
            {sigError || 'Signature Invalid: Secret key does not match.'}
          </span>
        </div>
      )}

      <div className="p-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/50 font-mono text-xs text-outline break-all">
        {signature || '// Token signature string'}
      </div>
    </div>
  );
};
