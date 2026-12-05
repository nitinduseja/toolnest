import React from 'react';
import { Sparkles } from 'lucide-react';
import { OpenApiPreset } from './types';
import { OPENAPI_PRESETS } from './openapiLogic';

interface OpenApiPresetsBarProps {
  onSelectPreset: (preset: OpenApiPreset) => void;
  activeId?: string;
}

export const OpenApiPresetsBar: React.FC<OpenApiPresetsBarProps> = ({
  onSelectPreset,
  activeId,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="mr-1 flex items-center gap-1.5 text-xs font-semibold text-outline">
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        <span>Presets:</span>
      </div>
      {OPENAPI_PRESETS.map((preset) => (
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
