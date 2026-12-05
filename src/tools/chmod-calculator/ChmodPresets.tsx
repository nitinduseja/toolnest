import React from 'react';
import { Bookmark, AlertTriangle } from 'lucide-react';
import { ChmodPreset, ChmodState } from './types';
import { COMMON_CHMOD_PRESETS, parseOctalInput, calculateOctalString } from './chmodLogic';

interface ChmodPresetsProps {
  state: ChmodState;
  onSelectPreset: (newState: ChmodState) => void;
}

export const ChmodPresets: React.FC<ChmodPresetsProps> = ({ state, onSelectPreset }) => {
  const currentOctal = calculateOctalString(state);

  const handlePresetClick = (preset: ChmodPreset) => {
    const parsed = parseOctalInput(preset.octal);
    if (!parsed) return;

    onSelectPreset({
      ...state,
      owner: parsed.owner ?? state.owner,
      group: parsed.group ?? state.group,
      others: parsed.others ?? state.others,
      special: parsed.special ?? { setuid: false, setgid: false, sticky: false },
      isDirectory:
        preset.id === '755' || preset.id === '700' || preset.id === '775' || preset.id === '1777',
    });
  };

  return (
    <div className="space-y-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-xs sm:p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-bold text-on-surface">
          <Bookmark className="h-4 w-4 text-primary" />
          Common Linux Presets
        </h3>
        <span className="text-[11px] font-medium text-outline">Click to apply profile</span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {COMMON_CHMOD_PRESETS.map((preset) => {
          const isActive = currentOctal === preset.octal;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePresetClick(preset)}
              title={preset.description}
              className={`group relative flex flex-col justify-between rounded-xl border p-2.5 text-left transition-all ${
                isActive
                  ? 'border-primary bg-primary/10 shadow-xs ring-1 ring-primary/30'
                  : 'border-outline-variant/50 bg-surface hover:border-outline hover:bg-surface-container-high'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 font-mono text-xs font-bold text-on-surface">
                  {preset.octal}
                  {preset.isWarning && (
                    <AlertTriangle className="h-3 w-3 shrink-0 text-amber-500" />
                  )}
                </span>
                <span className="font-mono text-[9px] text-outline">{preset.symbolic}</span>
              </div>
              <p className="mt-1 truncate text-[10px] font-medium text-on-surface-variant group-hover:text-on-surface">
                {preset.name.split(' (')[0]}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
