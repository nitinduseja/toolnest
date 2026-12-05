import React, { useState, useEffect } from 'react';
import { Copy, Check, Clock, RefreshCw, AlertTriangle, Globe } from 'lucide-react';
import { parseTimestamp, parseIsoDate, TimestampUnit } from './timestampLogic';
import { copyToClipboard } from '@/lib/clipboard';

export const TimestampConverterTool: React.FC = () => {
  const [currentEpoch, setCurrentEpoch] = useState(() => Math.floor(Date.now() / 1000));
  const [inputVal, setInputVal] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [unit, setUnit] = useState<TimestampUnit>('seconds');
  const [isoInput, setIsoInput] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Live epoch clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentEpoch(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const parsedFromTimestamp = parseTimestamp(inputVal, unit);

  const handleSetNow = () => {
    const now = Date.now();
    setInputVal(unit === 'seconds' ? String(Math.floor(now / 1000)) : String(now));
  };

  const handleIsoChange = (val: string) => {
    setIsoInput(val);
    const res = parseIsoDate(val);
    if (res.isValid) {
      setInputVal(unit === 'seconds' ? String(res.seconds) : String(res.milliseconds));
    }
  };

  const handleCopy = async (val: string, key: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Current Epoch Banner */}
      <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container-high text-primary">
            <Clock className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-outline uppercase">
              Current Unix Epoch
            </div>
            <div className="font-mono text-base font-bold text-on-surface">{currentEpoch}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSetNow}
          className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant/60 bg-surface px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Reset to Current Time</span>
        </button>
      </div>

      {/* Epoch to Human Date Section */}
      <div className="space-y-4 rounded-xl border border-outline-variant bg-surface-container-low p-5">
        <h3 className="text-sm font-semibold tracking-wider text-on-surface uppercase">
          Convert Unix Timestamp → Human Date
        </h3>

        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="e.g. 1700000000"
              className="h-10 w-full rounded-xl border border-outline-variant bg-surface px-3.5 font-mono text-xs text-on-surface focus:ring-2 focus:ring-primary-container focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex rounded-xl border border-outline-variant/40 bg-surface-container p-0.5">
            <button
              type="button"
              onClick={() => setUnit('seconds')}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                unit === 'seconds'
                  ? 'bg-primary font-semibold text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Seconds (10 digits)
            </button>
            <button
              type="button"
              onClick={() => setUnit('milliseconds')}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                unit === 'milliseconds'
                  ? 'bg-primary font-semibold text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Milliseconds (13 digits)
            </button>
          </div>
        </div>

        {!parsedFromTimestamp.isValid ? (
          <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{parsedFromTimestamp.error}</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 pt-2 md:grid-cols-3">
            <div className="space-y-1 rounded-lg border border-outline-variant bg-surface p-3">
              <div className="font-mono text-[10px] text-outline uppercase">ISO 8601 (UTC)</div>
              <div className="truncate font-mono text-xs text-on-surface">
                {parsedFromTimestamp.iso}
              </div>
              <button
                type="button"
                onClick={() => handleCopy(parsedFromTimestamp.iso, 'iso')}
                className="flex items-center gap-1 pt-1 text-[11px] text-primary hover:underline"
              >
                {copiedKey === 'iso' ? (
                  <Check className="h-3 w-3 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                <span>{copiedKey === 'iso' ? 'Copied' : 'Copy ISO'}</span>
              </button>
            </div>

            <div className="space-y-1 rounded-lg border border-outline-variant bg-surface p-3">
              <div className="font-mono text-[10px] text-outline uppercase">UTC Standard Time</div>
              <div className="truncate font-mono text-xs text-on-surface">
                {parsedFromTimestamp.utc}
              </div>
              <button
                type="button"
                onClick={() => handleCopy(parsedFromTimestamp.utc, 'utc')}
                className="flex items-center gap-1 pt-1 text-[11px] text-primary hover:underline"
              >
                {copiedKey === 'utc' ? (
                  <Check className="h-3 w-3 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                <span>{copiedKey === 'utc' ? 'Copied' : 'Copy UTC'}</span>
              </button>
            </div>

            <div className="space-y-1 rounded-lg border border-outline-variant bg-surface p-3">
              <div className="font-mono text-[10px] text-outline uppercase">Local Browser Time</div>
              <div className="truncate font-mono text-xs text-on-surface">
                {parsedFromTimestamp.local}
              </div>
              <button
                type="button"
                onClick={() => handleCopy(parsedFromTimestamp.local, 'local')}
                className="flex items-center gap-1 pt-1 text-[11px] text-primary hover:underline"
              >
                {copiedKey === 'local' ? (
                  <Check className="h-3 w-3 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                <span>{copiedKey === 'local' ? 'Copied' : 'Copy Local'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ISO / Date to Epoch Section */}
      <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-5">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold tracking-wider text-on-surface uppercase">
            Convert Date String → Unix Timestamp
          </h3>
        </div>
        <input
          type="text"
          value={isoInput}
          onChange={(e) => handleIsoChange(e.target.value)}
          placeholder="e.g. 2026-10-25T12:00:00Z or Oct 25, 2026 12:00:00"
          className="h-10 w-full rounded-xl border border-outline-variant bg-surface px-3.5 font-mono text-xs text-on-surface focus:ring-2 focus:ring-primary-container focus:outline-none sm:text-sm"
        />
        <div className="text-xs text-outline">
          Accepts ISO 8601 strings, UTC format, or standard date strings. Updates timestamp above
          automatically.
        </div>
      </div>
    </div>
  );
};

export default TimestampConverterTool;
