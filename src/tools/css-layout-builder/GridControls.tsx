import React from 'react';
import { GridConfig } from './types';

interface GridControlsProps {
  config: GridConfig;
  onChange: (updated: GridConfig) => void;
}

export const GridControls: React.FC<GridControlsProps> = ({ config, onChange }) => {
  const handleChange = <K extends keyof GridConfig>(field: K, val: GridConfig[K]) => {
    onChange({ ...config, [field]: val });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4">
      {/* Column Count */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="font-semibold tracking-wider text-outline uppercase">
            Columns (grid-cols)
          </span>
          <span className="font-mono font-bold text-primary">{config.columns}</span>
        </div>
        <input
          type="range"
          min={1}
          max={6}
          value={config.columns}
          onChange={(e) => handleChange('columns', Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer rounded-lg bg-surface-container-highest accent-primary"
        />
        <div className="flex justify-between font-mono text-[10px] text-outline">
          <span>1 col</span>
          <span>2 cols</span>
          <span>3 cols</span>
          <span>4 cols</span>
          <span>6 cols</span>
        </div>
      </div>

      {/* Gap Slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="font-semibold tracking-wider text-outline uppercase">gap</span>
          <span className="font-mono text-outline">{config.gap}px</span>
        </div>
        <input
          type="range"
          min={0}
          max={64}
          value={config.gap}
          onChange={(e) => handleChange('gap', Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer rounded-lg bg-surface-container-highest accent-primary"
        />
      </div>

      {/* justify-items */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold tracking-wider text-outline uppercase">
          justify-items
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {(['stretch', 'start', 'center', 'end'] as const).map((j) => (
            <button
              key={j}
              type="button"
              onClick={() => handleChange('justifyItems', j)}
              className={`rounded-xl border px-2 py-1.5 font-mono text-xs font-medium transition-all ${
                config.justifyItems === j
                  ? 'border-primary bg-primary text-white shadow-xs'
                  : 'border-outline-variant/60 bg-surface-container text-outline hover:text-on-surface'
              }`}
            >
              {j}
            </button>
          ))}
        </div>
      </div>

      {/* align-items */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold tracking-wider text-outline uppercase">
          align-items
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {(['stretch', 'start', 'center', 'end'] as const).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => handleChange('alignItems', a)}
              className={`rounded-xl border px-2 py-1.5 font-mono text-xs font-medium transition-all ${
                config.alignItems === a
                  ? 'border-primary bg-primary text-white shadow-xs'
                  : 'border-outline-variant/60 bg-surface-container text-outline hover:text-on-surface'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
