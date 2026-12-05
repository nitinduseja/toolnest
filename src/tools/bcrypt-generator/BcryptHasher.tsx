import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Copy, Check, ShieldCheck, Clock } from 'lucide-react';
import { generateBcryptHash } from './bcryptLogic';
import { BcryptHashResult } from './types';
import { copyToClipboard } from '@/lib/clipboard';

export const BcryptHasher: React.FC = () => {
  const [password, setPassword] = useState('Password123!');
  const [showPassword, setShowPassword] = useState(false);
  const [rounds, setRounds] = useState(10);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BcryptHashResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleHash = async () => {
    if (!password) return;
    setLoading(true);
    try {
      const res = await generateBcryptHash(password, rounds);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    const ok = await copyToClipboard(result.hash);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getRoundsBadge = (r: number) => {
    if (r >= 12) return { label: 'High Security', color: 'text-purple-500 bg-purple-500/10' };
    if (r >= 10) return { label: 'Recommended', color: 'text-emerald-500 bg-emerald-500/10' };
    return { label: 'Fast / Low Security', color: 'text-amber-500 bg-amber-500/10' };
  };

  const badge = getRoundsBadge(rounds);

  return (
    <div className="space-y-5 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-5">
      {/* Password Input */}
      <div className="space-y-1.5">
        <label
          htmlFor="bcrypt-password"
          className="text-xs font-bold tracking-wider text-on-surface uppercase"
        >
          Plain Text Password
        </label>
        <div className="relative">
          <input
            id="bcrypt-password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password to hash..."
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

      {/* Rounds / Cost Factor Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold tracking-wider text-on-surface uppercase">
              Cost Factor (Rounds)
            </span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badge.color}`}>
              {badge.label}
            </span>
          </div>
          <span className="font-mono font-bold text-primary">
            {rounds} (2^{rounds} = {Math.pow(2, rounds)} iterations)
          </span>
        </div>
        <input
          type="range"
          min={4}
          max={12}
          value={rounds}
          onChange={(e) => setRounds(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer rounded-lg bg-surface-container-highest accent-primary"
        />
        <div className="flex justify-between font-mono text-[10px] text-outline">
          <span>4 (Fast)</span>
          <span>8 (Medium)</span>
          <span>10 (Standard)</span>
          <span>12 (Heavy)</span>
        </div>
      </div>

      {/* Generate Button */}
      <button
        type="button"
        disabled={loading || !password}
        onClick={handleHash}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-primary/90 disabled:opacity-50"
      >
        <KeyRound className="h-4 w-4" />
        <span>{loading ? 'Computing Bcrypt Hash...' : 'Generate Bcrypt Hash'}</span>
      </button>

      {/* Result Display */}
      {result && (
        <div className="animate-in fade-in space-y-3 rounded-xl border border-outline-variant/60 bg-surface-container p-4 duration-150">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-on-surface uppercase">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Generated Bcrypt Hash</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 font-mono text-[11px] text-outline">
                <Clock className="h-3 w-3" />
                <span>{result.durationMs}ms</span>
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div
            data-testid="bcrypt-hash-output"
            className="rounded-lg bg-surface-container-highest/80 p-3 font-mono text-xs leading-relaxed break-all text-on-surface select-all"
          >
            {result.hash}
          </div>

          {/* Breakdown Badges */}
          <div className="flex flex-wrap gap-2 font-mono text-[11px]">
            <div className="rounded border border-outline-variant/40 bg-surface px-2 py-0.5 text-outline">
              Algo: <span className="font-semibold text-on-surface">{result.algorithm}</span>
            </div>
            <div className="rounded border border-outline-variant/40 bg-surface px-2 py-0.5 text-outline">
              Cost: <span className="font-semibold text-on-surface">{result.rounds}</span>
            </div>
            <div className="max-w-xs truncate rounded border border-outline-variant/40 bg-surface px-2 py-0.5 text-outline">
              Salt: <span className="font-semibold text-on-surface">{result.salt}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
