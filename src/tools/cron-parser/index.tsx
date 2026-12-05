import React, { useState, useMemo } from 'react';
import {
  CalendarClock,
  Clock,
  Copy,
  Check,
  AlertTriangle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { parseCron, getNextRuns, getCronPresets } from './cronLogic';
import { copyToClipboard } from '@/lib/clipboard';

const FIELD_LABELS = [
  { name: 'Minute', range: '0–59', tip: 'Values 0-59, wildcard *, steps */n, ranges a-b' },
  { name: 'Hour', range: '0–23', tip: 'Values 0-23 (24h), wildcard *, steps */n, ranges a-b' },
  { name: 'Day (Month)', range: '1–31', tip: 'Values 1-31, wildcard *, steps */n, ranges a-b' },
  { name: 'Month', range: '1–12 / JAN–DEC', tip: 'Values 1-12 or names JAN-DEC' },
  {
    name: 'Day (Week)',
    range: '0–6 / SUN–SAT',
    tip: 'Values 0-6 (0=Sun) or names SUN-SAT (7=Sun)',
  },
];

const MACROS = [
  { label: '@hourly', expr: '0 * * * *' },
  { label: '@daily', expr: '0 0 * * *' },
  { label: '@weekly', expr: '0 0 * * 0' },
  { label: '@monthly', expr: '0 0 1 * *' },
  { label: '@yearly', expr: '0 0 1 1 *' },
];

export const CronParserTool: React.FC = () => {
  const [expression, setExpression] = useState<string>('0 9 * * 1-5');
  const [selectedField, setSelectedField] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const presets = useMemo(() => getCronPresets(), []);
  const parsed = useMemo(() => parseCron(expression), [expression]);
  const nextRuns = useMemo(() => (parsed.valid ? getNextRuns(parsed, 5) : []), [parsed]);

  const handleCopy = async (text: string, key: string) => {
    if (!text) return;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const nextFormatted = nextRuns[0]
    ? `${nextRuns[0].getFullYear()}-${String(nextRuns[0].getMonth() + 1).padStart(2, '0')}-${String(nextRuns[0].getDate()).padStart(2, '0')} ${nextRuns[0].toTimeString().split(' ')[0]}`
    : null;

  return (
    <div className="space-y-6">
      {/* Notice Ribbon & Macro Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 shrink-0 text-primary" />
          <span>
            <strong>Standard POSIX Crontab:</strong> 5-field syntax with instant humanized
            interpretation.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {MACROS.map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => setExpression(m.expr)}
              className="rounded bg-surface-container px-2 py-0.5 font-mono text-[11px] text-on-surface transition-colors hover:bg-surface-container-high"
            >
              {m.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setExpression('* * * * *')}
            className="rounded p-1 text-outline transition-colors hover:text-on-surface"
            title="Reset expression"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Cron Input Section */}
      <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold tracking-wider text-outline uppercase">
            Cron Expression
          </label>
          <button
            type="button"
            onClick={() => handleCopy(expression, 'expr')}
            disabled={!expression}
            className="flex items-center gap-1 text-xs text-outline transition-colors hover:text-on-surface disabled:opacity-40"
          >
            {copiedKey === 'expr' ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copiedKey === 'expr' ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <input
          type="text"
          value={expression}
          onChange={(e) => setExpression(e.target.value)}
          placeholder="* * * * *"
          className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 font-mono text-base text-on-surface focus:ring-2 focus:ring-primary-container focus:outline-none"
        />

        {/* 5 Interactive Field Cards */}
        <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-5">
          {FIELD_LABELS.map((field, idx) => (
            <button
              key={field.name}
              type="button"
              aria-label={`${field.name} ${parsed.rawParts[idx] || '—'} ${field.range}`}
              onClick={() => setSelectedField(selectedField === idx ? null : idx)}
              className={`rounded-lg border p-2.5 text-center transition-all ${
                selectedField === idx
                  ? 'border-primary bg-primary-container/20 ring-1 ring-primary'
                  : 'border-outline-variant/60 bg-surface-container-lowest/80 hover:bg-surface-container'
              }`}
            >
              <span className="block truncate text-[10px] font-medium tracking-wide text-outline uppercase">
                {field.name}
              </span>
              <span className="my-0.5 block truncate font-mono text-sm font-bold text-primary">
                {parsed.rawParts[idx] || '—'}
              </span>
              <span className="block truncate font-mono text-[10px] text-outline">
                {field.range}
              </span>
            </button>
          ))}
        </div>

        {/* Selected Field Help Ribbon */}
        {selectedField !== null && (
          <div className="flex items-center gap-2 rounded-lg border border-outline-variant/70 bg-surface-container p-2.5 text-xs text-on-surface-variant">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              <strong>{FIELD_LABELS[selectedField].name}:</strong> {FIELD_LABELS[selectedField].tip}
            </span>
          </div>
        )}
      </div>

      {/* Humanized Schedule Banner */}
      {parsed.error ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{parsed.error}</span>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary-container/30 bg-primary-container/15 p-5">
          <div className="space-y-1">
            <p className="text-base font-bold tracking-tight text-on-surface sm:text-xl">
              “{parsed.humanDescription}”
            </p>
            {nextFormatted && (
              <p className="font-mono text-xs text-outline">
                next at <span className="font-semibold text-on-surface">{nextFormatted}</span>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => handleCopy(parsed.humanDescription, 'desc')}
            className="flex items-center gap-1.5 rounded-lg bg-surface-container px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            {copiedKey === 'desc' ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copiedKey === 'desc' ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      )}

      {/* Upcoming Scheduled Runs */}
      {parsed.valid && nextRuns.length > 0 && (
        <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-primary" />
            <h2 className="text-xs font-semibold tracking-wider text-outline uppercase">
              Upcoming Scheduled Runs (Next 5)
            </h2>
          </div>

          <div className="divide-y divide-outline-variant/60 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
            {nextRuns.map((run, idx) => (
              <div
                key={run.toISOString()}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-surface-container-high font-mono text-[10px] font-bold text-outline">
                    {idx + 1}
                  </span>
                  <span className="font-medium text-on-surface">
                    {run.toLocaleDateString(undefined, {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <span className="font-mono font-semibold text-primary">
                  {run.toLocaleTimeString(undefined, {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preset Expressions */}
      <div className="space-y-2.5">
        <label className="block px-1 text-xs font-semibold tracking-wider text-outline uppercase">
          Common Cron Presets
        </label>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {presets.map((preset) => (
            <button
              key={preset.expression}
              type="button"
              onClick={() => setExpression(preset.expression)}
              className={`rounded-xl border p-3 text-left transition-all ${
                expression === preset.expression
                  ? 'border-primary bg-primary-container/20 text-on-surface shadow-xs'
                  : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-on-surface">{preset.label}</span>
              </div>
              <code className="block truncate font-mono text-[11px] text-primary">
                {preset.expression}
              </code>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CronParserTool;
