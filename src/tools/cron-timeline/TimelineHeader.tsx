import React, { useState } from 'react';
import { Clock, Calendar, Upload, Copy, Check, Sparkles } from 'lucide-react';
import { ViewHorizon } from './types';
import { TIMEZONE_OPTIONS, PRESET_SUITES } from './presets';

interface TimelineHeaderProps {
  timezone: string;
  onTimezoneChange: (tz: string) => void;
  horizon: ViewHorizon;
  onHorizonChange: (h: ViewHorizon) => void;
  onLoadPreset: (presetId: string) => void;
  onOpenImportModal: () => void;
  onCopyCrontab: () => void;
}

export const TimelineHeader: React.FC<TimelineHeaderProps> = ({
  timezone,
  onTimezoneChange,
  horizon,
  onHorizonChange,
  onLoadPreset,
  onOpenImportModal,
  onCopyCrontab,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopyCrontab();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col justify-between gap-4 rounded-xl border border-outline-variant/60 bg-surface-container-low p-4 md:flex-row md:items-center">
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor="cron-tz-select"
          className="flex items-center gap-1.5 text-xs font-medium text-on-surface-variant"
        >
          <Clock className="h-3.5 w-3.5 text-primary" />
          Timezone:
        </label>
        <select
          id="cron-tz-select"
          value={timezone}
          onChange={(e) => onTimezoneChange(e.target.value)}
          className="rounded-lg border border-outline-variant bg-surface px-2.5 py-1.5 text-xs text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
        >
          {TIMEZONE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label} ({opt.offsetLabel})
            </option>
          ))}
        </select>

        <div className="ml-2 flex items-center rounded-lg border border-outline-variant bg-surface-container p-0.5 text-xs">
          <button
            type="button"
            onClick={() => onHorizonChange('24h')}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${
              horizon === '24h'
                ? 'bg-primary font-medium text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Clock className="h-3 w-3" /> 24 Hours
          </button>
          <button
            type="button"
            onClick={() => onHorizonChange('7d')}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${
              horizon === '7d'
                ? 'bg-primary font-medium text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Calendar className="h-3 w-3" /> 7 Days
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="group relative">
          <button
            type="button"
            className="flex items-center gap-1 rounded-lg border border-outline-variant bg-surface px-2.5 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Preset Suites
          </button>
          <div className="absolute top-full right-0 z-30 mt-1 hidden w-64 rounded-xl border border-outline-variant bg-surface p-1.5 shadow-xl backdrop-blur-md group-hover:block">
            {PRESET_SUITES.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onLoadPreset(preset.id)}
                className="w-full rounded-lg p-2 text-left text-xs text-on-surface transition-colors hover:bg-surface-container-high"
              >
                <div className="font-semibold text-on-surface">{preset.name}</div>
                <div className="truncate text-[11px] text-on-surface-variant">
                  {preset.description}
                </div>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenImportModal}
          className="flex items-center gap-1 rounded-lg border border-outline-variant bg-surface px-2.5 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
        >
          <Upload className="h-3.5 w-3.5 text-sky-500" />
          Import Crontab
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 rounded-lg border border-transparent bg-primary px-2.5 py-1.5 text-xs font-medium text-on-primary transition-colors hover:bg-primary/90"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-300" /> Copied!
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" /> Export Crontab
            </>
          )}
        </button>
      </div>
    </div>
  );
};
