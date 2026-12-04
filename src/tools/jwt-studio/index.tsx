import React, { useState, useEffect, useCallback } from 'react';
import { JwtAlgorithm, JwtPreset, JwtVerificationResult } from './types';
import { signJwt, verifyJwt, JWT_PRESETS } from './jwtStudioLogic';
import { JwtPresetsBar } from './JwtPresetsBar';
import { JwtTokenBreakdown } from './JwtTokenBreakdown';
import { Icon } from '@/components/atoms/Icon';
import { useToolHandoff } from '@/lib/handoff/crossToolHandoff';

const INITIAL_PRESET = JWT_PRESETS[0];

export const JwtStudio: React.FC = () => {
  const [headerJson, setHeaderJson] = useState<string>(
    JSON.stringify(INITIAL_PRESET.header, null, 2)
  );
  const [payloadJson, setPayloadJson] = useState<string>(
    JSON.stringify(INITIAL_PRESET.payload, null, 2)
  );
  const [secret, setSecret] = useState<string>(INITIAL_PRESET.secret);
  const [token, setToken] = useState<string>('');
  const [verification, setVerification] = useState<JwtVerificationResult>({
    isValid: true,
    isExpired: false,
    message: 'Initializing...',
  });

  useToolHandoff('jwt-studio', (payload) => {
    if (!payload) return;
    const parts = payload.trim().split('.');
    if (parts.length >= 2) {
      try {
        let b64h = parts[0].replace(/-/g, '+').replace(/_/g, '/');
        while (b64h.length % 4) b64h += '=';
        let b64p = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        while (b64p.length % 4) b64p += '=';
        const hJson = JSON.parse(atob(b64h));
        const pJson = JSON.parse(atob(b64p));
        setHeaderJson(JSON.stringify(hJson, null, 2));
        setPayloadJson(JSON.stringify(pJson, null, 2));
      } catch {
        // Ignore malformed token
      }
    }
  });

  const generateAndVerify = useCallback(async () => {
    try {
      const headerObj = JSON.parse(headerJson);
      const payloadObj = JSON.parse(payloadJson);
      const generatedToken = await signJwt(headerObj, payloadObj, secret);
      setToken(generatedToken);
      const vResult = await verifyJwt(generatedToken, secret);
      setVerification(vResult);
    } catch {
      setVerification({
        isValid: false,
        isExpired: false,
        message: 'Invalid JSON Syntax',
      });
    }
  }, [headerJson, payloadJson, secret]);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) void generateAndVerify();
    });
    return () => {
      cancelled = true;
    };
  }, [generateAndVerify]);

  const handleSelectPreset = (preset: JwtPreset) => {
    setHeaderJson(JSON.stringify(preset.header, null, 2));
    setPayloadJson(JSON.stringify(preset.payload, null, 2));
    setSecret(preset.secret);
  };

  const handleSetAlgorithm = (alg: JwtAlgorithm) => {
    try {
      const parsed = JSON.parse(headerJson);
      parsed.alg = alg;
      setHeaderJson(JSON.stringify(parsed, null, 2));
    } catch {
      setHeaderJson(JSON.stringify({ alg, typ: 'JWT' }, null, 2));
    }
  };

  const handleAddExpirySeconds = (seconds: number) => {
    try {
      const parsed = JSON.parse(payloadJson);
      const now = Math.floor(Date.now() / 1000);
      parsed.iat = now;
      parsed.exp = now + seconds;
      setPayloadJson(JSON.stringify(parsed, null, 2));
    } catch {
      // Ignore invalid JSON state
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-primary/10 p-2 text-primary">
            <Icon name="KeyRound" className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-on-surface sm:text-2xl">
              JWT Studio & Signature Debugger
            </h1>
            <p className="text-xs text-on-surface-variant sm:text-sm">
              Mint, debug, and verify JSON Web Tokens client-side with HMAC cryptographic signing,
              expiry timers, and tamper checks.
            </p>
          </div>
        </div>
      </div>

      <JwtPresetsBar onSelect={handleSelectPreset} />

      {/* Token Output Breakdown */}
      <JwtTokenBreakdown token={token} verification={verification} />

      {/* Editor Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Header & Secret Controls */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 rounded-xl border border-outline-variant/50 bg-surface/70 p-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="jwt-header-editor"
                className="text-xs font-semibold uppercase tracking-wider text-red-500"
              >
                HEADER: Algorithm & Type
              </label>
              <div className="flex items-center gap-1">
                {(['HS256', 'HS384', 'HS512', 'none'] as JwtAlgorithm[]).map((alg) => (
                  <button
                    key={alg}
                    type="button"
                    onClick={() => handleSetAlgorithm(alg)}
                    className="rounded border border-outline-variant/60 bg-surface-container-low px-2 py-0.5 text-[11px] font-mono text-on-surface-variant hover:border-primary/50"
                  >
                    {alg}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              id="jwt-header-editor"
              rows={4}
              value={headerJson}
              onChange={(e) => setHeaderJson(e.target.value)}
              className="w-full rounded-lg border border-outline-variant/60 bg-surface-container-low/70 p-2.5 font-mono text-xs text-on-surface focus:border-primary focus:outline-none"
            />
          </div>

          {/* Secret Key Input */}
          <div className="flex flex-col gap-2 rounded-xl border border-outline-variant/50 bg-surface/70 p-4">
            <label
              htmlFor="jwt-secret-input"
              className="text-xs font-semibold uppercase tracking-wider text-cyan-500"
            >
              SIGNATURE SECRET KEY (HMAC)
            </label>
            <input
              id="jwt-secret-input"
              type="text"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="Enter your HMAC signing secret..."
              className="w-full rounded-lg border border-outline-variant/60 bg-surface-container-low/70 px-3 py-2 font-mono text-xs text-on-surface focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Payload JSON Editor */}
        <div className="flex flex-col gap-2 rounded-xl border border-outline-variant/50 bg-surface/70 p-4">
          <div className="flex items-center justify-between">
            <label
              htmlFor="jwt-payload-editor"
              className="text-xs font-semibold uppercase tracking-wider text-purple-500"
            >
              PAYLOAD: Data Claims
            </label>
            <div className="flex items-center gap-1 text-[11px]">
              <span className="text-outline">Quick Expiry:</span>
              <button
                type="button"
                onClick={() => handleAddExpirySeconds(900)}
                className="rounded bg-surface-container-low px-2 py-0.5 text-on-surface-variant hover:text-on-surface"
              >
                +15m
              </button>
              <button
                type="button"
                onClick={() => handleAddExpirySeconds(3600)}
                className="rounded bg-surface-container-low px-2 py-0.5 text-on-surface-variant hover:text-on-surface"
              >
                +1h
              </button>
              <button
                type="button"
                onClick={() => handleAddExpirySeconds(86400)}
                className="rounded bg-surface-container-low px-2 py-0.5 text-on-surface-variant hover:text-on-surface"
              >
                +24h
              </button>
            </div>
          </div>
          <textarea
            id="jwt-payload-editor"
            rows={10}
            value={payloadJson}
            onChange={(e) => setPayloadJson(e.target.value)}
            className="w-full rounded-lg border border-outline-variant/60 bg-surface-container-low/70 p-2.5 font-mono text-xs text-on-surface focus:border-primary focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
};

export default JwtStudio;
