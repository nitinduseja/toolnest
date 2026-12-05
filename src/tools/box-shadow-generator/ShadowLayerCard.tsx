import React from 'react';
import { Eye, EyeOff, Trash2 } from 'lucide-react';
import { ShadowLayer } from './types';

interface ShadowLayerCardProps {
  layer: ShadowLayer;
  index: number;
  canDelete: boolean;
  onUpdate: (updated: ShadowLayer) => void;
  onDelete: (id: string) => void;
}

export const ShadowLayerCard: React.FC<ShadowLayerCardProps> = ({
  layer,
  index,
  canDelete,
  onUpdate,
  onDelete,
}) => {
  const handleChange = (field: keyof ShadowLayer, val: string | number | boolean) => {
    onUpdate({ ...layer, [field]: val });
  };

  return (
    <div
      className={`space-y-3 rounded-2xl border p-4 transition-all ${
        layer.enabled
          ? 'border-outline-variant/60 bg-surface-container-low shadow-xs'
          : 'border-outline-variant/30 bg-surface-container/40 opacity-60'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleChange('enabled', !layer.enabled)}
            className="rounded-lg p-1 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
            title={layer.enabled ? 'Disable layer' : 'Enable layer'}
          >
            {layer.enabled ? (
              <Eye className="h-4 w-4 text-primary" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </button>
          <span className="text-xs font-bold text-on-surface uppercase">Layer #{index + 1}</span>
          {layer.inset && (
            <span className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-500">
              INSET
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-outline select-none">
            <input
              type="checkbox"
              checked={layer.inset}
              onChange={(e) => handleChange('inset', e.target.checked)}
              className="rounded border-outline-variant text-primary focus:ring-primary"
            />
            <span>Inset</span>
          </label>

          {canDelete && (
            <button
              type="button"
              onClick={() => onDelete(layer.id)}
              className="rounded-lg p-1 text-outline transition-colors hover:bg-surface-container hover:text-error"
              title="Delete layer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {/* X Offset */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] font-medium text-outline">
            <span>X Offset</span>
            <span className="font-mono">{layer.x}px</span>
          </div>
          <input
            type="range"
            min={-100}
            max={100}
            value={layer.x}
            onChange={(e) => handleChange('x', Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer rounded-lg bg-surface-container-highest accent-primary"
          />
        </div>

        {/* Y Offset */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] font-medium text-outline">
            <span>Y Offset</span>
            <span className="font-mono">{layer.y}px</span>
          </div>
          <input
            type="range"
            min={-100}
            max={100}
            value={layer.y}
            onChange={(e) => handleChange('y', Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer rounded-lg bg-surface-container-highest accent-primary"
          />
        </div>

        {/* Blur */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] font-medium text-outline">
            <span>Blur</span>
            <span className="font-mono">{layer.blur}px</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={layer.blur}
            onChange={(e) => handleChange('blur', Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer rounded-lg bg-surface-container-highest accent-primary"
          />
        </div>

        {/* Spread */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] font-medium text-outline">
            <span>Spread</span>
            <span className="font-mono">{layer.spread}px</span>
          </div>
          <input
            type="range"
            min={-50}
            max={50}
            value={layer.spread}
            onChange={(e) => handleChange('spread', Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer rounded-lg bg-surface-container-highest accent-primary"
          />
        </div>
      </div>

      {/* Color & Opacity Row */}
      <div className="grid grid-cols-1 gap-3 border-t border-outline-variant/40 pt-1 sm:grid-cols-2">
        {/* Color picker */}
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={layer.color}
            onChange={(e) => handleChange('color', e.target.value)}
            className="h-7 w-7 cursor-pointer rounded-lg border border-outline-variant bg-transparent"
          />
          <input
            type="text"
            value={layer.color}
            onChange={(e) => handleChange('color', e.target.value)}
            className="w-24 rounded-lg border border-outline-variant bg-surface-container px-2 py-1 font-mono text-xs text-on-surface"
          />
        </div>

        {/* Opacity */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] font-medium text-outline">
            <span>Opacity</span>
            <span className="font-mono">{layer.opacity}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={layer.opacity}
            onChange={(e) => handleChange('opacity', Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer rounded-lg bg-surface-container-highest accent-primary"
          />
        </div>
      </div>
    </div>
  );
};
