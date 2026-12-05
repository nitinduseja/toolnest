import React from 'react';
import { Sparkles } from 'lucide-react';

import { CodeCardPreset, CodeCardConfig } from './types';
import { CODE_PRESETS } from './themeConfig';

interface CodePresetsBarProps {
  onSelect: (config: Partial<CodeCardConfig>) => void;
}

export const CodePresetsBar: React.FC<CodePresetsBarProps> = ({ onSelect }) => {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-outline-variant/60 bg-surface-container-low p-3">
      <div className="mr-1 flex items-center gap-1.5 text-xs font-semibold text-outline">
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        <span>Presets:</span>
      </div>

      {CODE_PRESETS.map((preset: CodeCardPreset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onSelect(preset.config)}
          className="cursor-pointer rounded-lg border border-outline-variant/80 bg-surface px-2.5 py-1 text-xs font-medium text-on-surface shadow-2xs transition-colors hover:bg-surface-container"
        >
          {preset.name}
        </button>
      ))}
    </div>
  );
};
