import React from 'react';
import { Settings2 } from 'lucide-react';
import { SvgOptimizeOptions } from './types';

export interface SvgControlsProps {
  options: SvgOptimizeOptions;
  onChange: (options: SvgOptimizeOptions) => void;
}

export const SvgControls: React.FC<SvgControlsProps> = ({ options, onChange }) => {
  const toggle = (key: keyof SvgOptimizeOptions) => {
    onChange({ ...options, [key]: !options[key] });
  };

  const toggles: { key: keyof SvgOptimizeOptions; label: string; desc: string }[] = [
    {
      key: 'removeDoctype',
      label: 'Strip DOCTYPE & XML Header',
      desc: 'Removes <?xml> and <!DOCTYPE>',
    },
    {
      key: 'removeComments',
      label: 'Strip Comments',
      desc: 'Removes all <!-- comments -->',
    },
    {
      key: 'removeMetadata',
      label: 'Strip Metadata',
      desc: 'Removes <metadata> tags',
    },
    {
      key: 'removeEditorData',
      label: 'Strip Editor Namespaces',
      desc: 'Removes Inkscape, Illustrator & Sketch tags',
    },
    {
      key: 'cleanIds',
      label: 'Clean Generic IDs',
      desc: 'Removes unreferenced auto-generated IDs',
    },
    {
      key: 'collapseWhitespace',
      label: 'Minify Whitespace',
      desc: 'Collapses whitespace between tags',
    },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant bg-surface-container-low p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-outline">
          <Settings2 className="h-3.5 w-3.5 text-primary" />
          <span>OPTIMIZATION PASSES</span>
        </span>

        {/* Precision */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-outline">Precision:</span>
          <span className="font-mono font-bold text-primary">{options.precision} decimals</span>
          <input
            type="range"
            min="0"
            max="4"
            step="1"
            value={options.precision}
            onChange={(e) => onChange({ ...options, precision: Number(e.target.value) })}
            className="w-24 cursor-pointer accent-primary"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
        {toggles.map((t) => {
          const active = Boolean(options[t.key]);
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => toggle(t.key)}
              className={`cursor-pointer rounded-xl border p-2.5 text-left transition-all ${
                active
                  ? 'border-primary/40 bg-primary/10 text-on-surface'
                  : 'border-outline-variant bg-surface-container text-outline hover:bg-surface-container-high'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-on-surface">{t.label}</span>
                <span
                  className={`h-2 w-2 rounded-full ${active ? 'bg-primary' : 'bg-outline-variant'}`}
                />
              </div>
              <span className="mt-0.5 block text-[10px] text-outline">{t.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
