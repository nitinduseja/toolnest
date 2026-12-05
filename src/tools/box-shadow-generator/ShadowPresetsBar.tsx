import React from 'react';
import { Sparkles } from 'lucide-react';
import { ShadowPreset } from './types';
import { SHADOW_PRESETS } from './shadowLogic';

interface ShadowPresetsBarProps {
  onSelectPreset: (preset: ShadowPreset) => void;
  activeId?: string;
}

export const ShadowPresetsBar: React.FC<ShadowPresetsBarProps> = ({ onSelectPreset, activeId }) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="mr-1 flex items-center gap-1.5 text-xs font-semibold text-outline">
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        <span>Presets:</span>
      </div>
      {SHADOW_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onSelectPreset(preset)}
          className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
            activeId === preset.id
              ? 'border-primary bg-primary text-white shadow-xs'
              : 'border-outline-variant/60 bg-surface-container-low text-on-surface hover:bg-surface-container'
          }`}
          title={preset.description}
        >
          {preset.name}
        </button>
      ))}
    </div>
  );
};
