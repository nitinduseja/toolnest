import React from 'react';
import { Sparkles, Terminal } from 'lucide-react';
import { DockerPreset } from './types';
import { DOCKER_PRESETS } from './dockerLogic';

interface DockerPresetsBarProps {
  onSelectPreset: (preset: DockerPreset) => void;
}

export const DockerPresetsBar: React.FC<DockerPresetsBarProps> = ({ onSelectPreset }) => {
  return (
    <div className="space-y-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-bold text-on-surface">
          <Sparkles className="h-3.5 w-3.5 text-primary" /> Popular Docker Run Presets
        </span>
        <span className="text-[11px] font-medium text-outline">Click to load</span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {DOCKER_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelectPreset(preset)}
            className="group rounded-xl border border-outline-variant/50 bg-surface p-3 text-left transition-all hover:border-primary/50 hover:bg-surface-container"
          >
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-primary/10 p-1.5 text-primary transition-transform group-hover:scale-105">
                <Terminal className="h-3.5 w-3.5" />
              </div>
              <span className="truncate text-xs font-bold text-on-surface">{preset.name}</span>
            </div>
            <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-outline">
              {preset.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};
