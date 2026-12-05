import React, { CSSProperties } from 'react';
import { Plus, Minus } from 'lucide-react';
import { LayoutMode, FlexConfig, GridConfig, LayoutItem } from './types';

interface LayoutPreviewCanvasProps {
  mode: LayoutMode;
  flexConfig: FlexConfig;
  gridConfig: GridConfig;
  items: LayoutItem[];
  onAddItem: () => void;
  onRemoveItem: () => void;
}

export const LayoutPreviewCanvas: React.FC<LayoutPreviewCanvasProps> = ({
  mode,
  flexConfig,
  gridConfig,
  items,
  onAddItem,
  onRemoveItem,
}) => {
  const getContainerStyle = (): CSSProperties => {
    if (mode === 'flex') {
      return {
        display: 'flex',
        flexDirection: flexConfig.direction,
        justifyContent: flexConfig.justifyContent,
        alignItems: flexConfig.alignItems,
        flexWrap: flexConfig.wrap,
        gap: `${flexConfig.gap}px`,
      };
    }
    return {
      display: 'grid',
      gridTemplateColumns: `repeat(${gridConfig.columns}, minmax(0, 1fr))`,
      gap: `${gridConfig.gap}px`,
      justifyItems: gridConfig.justifyItems,
      alignItems: gridConfig.alignItems,
    };
  };

  return (
    <div className="space-y-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 sm:p-5">
      {/* Canvas Toolbar */}
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold tracking-wider text-on-surface uppercase">
          Canvas ({items.length} items)
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={items.length <= 1}
            onClick={onRemoveItem}
            className="rounded-lg border border-outline-variant/60 bg-surface-container p-1 text-outline transition-all hover:bg-surface-container-high hover:text-error disabled:opacity-40"
            title="Remove item"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={items.length >= 16}
            onClick={onAddItem}
            className="flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-white shadow-xs transition-all hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Styled Layout Stage */}
      <div className="min-h-[360px] overflow-auto rounded-2xl border border-outline-variant/60 bg-surface-container p-4">
        <div
          data-testid="layout-container"
          style={getContainerStyle()}
          className="min-h-[320px] w-full rounded-xl border border-dashed border-outline-variant/80 bg-surface-container-highest/20 p-4 transition-all duration-200"
        >
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="group flex min-h-[70px] min-w-[70px] flex-col items-center justify-center rounded-xl border border-outline-variant/60 bg-surface-container-low p-4 text-on-surface shadow-xs transition-all hover:border-primary/60"
            >
              <span className="font-mono text-sm font-bold text-primary">#{idx + 1}</span>
              <span className="mt-0.5 text-[11px] text-outline">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
