import React from 'react';
import { Smartphone, Monitor, Bot } from 'lucide-react';
import { UaPreset } from './types';
import { UA_PRESETS } from './uaParserLogic';

interface UaPresetsBarProps {
  onSelectPreset: (preset: UaPreset) => void;
  activeId?: string;
}

export const UaPresetsBar: React.FC<UaPresetsBarProps> = ({ onSelectPreset, activeId }) => {
  const getIcon = (category: string) => {
    switch (category) {
      case 'Mobile':
        return <Smartphone className="h-3.5 w-3.5 text-primary" />;
      case 'Bot':
        return <Bot className="h-3.5 w-3.5 text-amber-500" />;
      default:
        return <Monitor className="h-3.5 w-3.5 text-primary" />;
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-semibold text-outline">Presets:</span>
      {UA_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onSelectPreset(preset)}
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
            activeId === preset.id
              ? 'border-primary bg-primary text-white shadow-xs'
              : 'border-outline-variant/60 bg-surface-container-low text-on-surface hover:bg-surface-container'
          }`}
        >
          {getIcon(preset.category)}
          <span>{preset.name}</span>
        </button>
      ))}
    </div>
  );
};
