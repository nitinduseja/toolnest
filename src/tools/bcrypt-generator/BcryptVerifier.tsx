import React, { useState } from 'react';
import { Eye, EyeOff, CheckCircle2, XCircle, Check } from 'lucide-react';
import { verifyBcryptHash } from './bcryptLogic';
import { BcryptVerifyResult } from './types';

const SAMPLE_HASH = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

export const BcryptVerifier: React.FC = () => {
  const [password, setPassword] = useState('secret');
  const [hash, setHash] = useState(SAMPLE_HASH);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BcryptVerifyResult | null>(null);

  const handleVerify = async () => {
    if (!password || !hash) return;
    setLoading(true);
    try {
      const res = await verifyBcryptHash(password, hash);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-5">
      {/* Password Input */}
      <div className="space-y-1.5">
        <label
          htmlFor="verify-password"
          className="text-xs font-bold tracking-wider text-on-surface uppercase"
        >
          Candidate Plain Text Password
        </label>
        <div className="relative">
          <input
            id="verify-password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Type candidate password..."
            className="w-full rounded-xl border border-outline-variant/60 bg-surface-container py-2.5 pr-10 pl-3.5 font-mono text-xs text-on-surface focus:ring-2 focus:ring-primary/40 focus:outline-hidden"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute top-1/2 right-3 -translate-y-1/2 text-outline transition-colors hover:text-on-surface"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Hash Input */}
      <div className="space-y-1.5">
        <label
          htmlFor="verify-hash"
          className="text-xs font-bold tracking-wider text-on-surface uppercase"
        >
          Target Bcrypt Hash ($2a$ or $2b$)
        </label>
        <textarea
          id="verify-hash"
          rows={2}
          value={hash}
          onChange={(e) => setHash(e.target.value)}
          placeholder="Paste $2a$ or $2b$ hash here..."
          className="w-full resize-y rounded-xl border border-outline-variant/60 bg-surface-container px-3.5 py-2.5 font-mono text-xs text-on-surface focus:ring-2 focus:ring-primary/40 focus:outline-hidden"
        />
      </div>

      {/* Verify Button */}
      <button
        type="button"
        disabled={loading || !password || !hash}
        onClick={handleVerify}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-primary/90 disabled:opacity-50"
      >
        <Check className="h-4 w-4" />
        <span>{loading ? 'Verifying Hash...' : 'Verify Password Against Hash'}</span>
      </button>

      {/* Match Result Banner */}
      {result && (
        <div
          data-testid="verify-result-banner"
          className={`animate-in fade-in flex flex-col gap-2 rounded-xl border p-4 duration-150 ${
            result.valid
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-bold">
            {result.valid ? (
              <>
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>Password Matches! (Verification SUCCESS)</span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 shrink-0" />
                <span>Password Does Not Match! (Verification FAILED)</span>
              </>
            )}
          </div>
          <p className="text-xs opacity-90">{result.message}</p>

          {result.details.valid && (
            <div className="flex flex-wrap gap-2 border-t border-current/20 pt-2 font-mono text-[11px]">
              <span className="opacity-80">Algo: {result.details.algorithm}</span>
              <span className="opacity-80">•</span>
              <span className="opacity-80">Cost: {result.details.rounds} rounds</span>
              <span className="opacity-80">•</span>
              <span className="opacity-80">Time: {result.durationMs}ms</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
