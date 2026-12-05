import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GripVertical } from 'lucide-react';
import { SecondaryToolPane } from './SecondaryToolPane';
import {
  DEFAULT_SPLIT_RATIO,
  MIN_SPLIT_RATIO,
  MAX_SPLIT_RATIO,
  clampSplitRatio,
  getStoredSplitRatio,
  saveStoredSplitRatio,
  calculateSplitRatioFromDrag,
} from './splitViewLogic';

interface SplitPaneContainerProps {
  currentToolId: string;
  secondarySlug: string;
  onSelectSlug: (slug: string) => void;
  onClose: () => void;
  children: React.ReactNode;
}

const PRESET_RATIOS = [30, 50, 70];

export const SplitPaneContainer: React.FC<SplitPaneContainerProps> = ({
  currentToolId,
  secondarySlug,
  onSelectSlug,
  onClose,
  children,
}) => {
  const [splitRatio, setSplitRatio] = useState<number>(getStoredSplitRatio);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const applyRatio = useCallback((next: number) => {
    const clamped = clampSplitRatio(next);
    setSplitRatio(clamped);
    saveStoredSplitRatio(clamped);
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    const handlePointerMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      applyRatio(
        calculateSplitRatioFromDrag({
          clientX: e.clientX,
          rectLeft: rect.left,
          rectWidth: rect.width,
        })
      );
    };
    const handlePointerUp = () => setIsDragging(false);

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging, applyRatio]);

  const handleDividerKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      applyRatio(splitRatio - 5);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      applyRatio(splitRatio + 5);
    } else if (e.key === 'Home' || e.key === 'Enter') {
      e.preventDefault();
      applyRatio(DEFAULT_SPLIT_RATIO);
    }
  };

  return (
    <div className="mx-auto max-w-[1750px] space-y-3">
      {/* Subtle Desktop Ratio Bar */}
      <div className="hidden items-center justify-between px-1 text-[11px] text-outline xl:flex">
        <span>Drag divider or press Left/Right arrow keys to resize split panes</span>
        <div className="flex items-center gap-1.5">
          <span className="mr-1 font-mono text-on-surface-variant">
            {splitRatio}% / {100 - splitRatio}%
          </span>
          {PRESET_RATIOS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => applyRatio(preset)}
              className={`cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                splitRatio === preset
                  ? 'border-primary/40 bg-primary-container font-semibold text-on-primary-container'
                  : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              {preset}/{100 - preset}
            </button>
          ))}
        </div>
      </div>

      {/* Split Panes Container */}
      <div
        ref={containerRef}
        className={`flex flex-col items-stretch gap-4 xl:flex-row xl:gap-0 ${
          isDragging ? 'select-none' : ''
        }`}
      >
        <div
          className={`w-full min-w-0 xl:shrink-0 ${
            isDragging ? '' : 'transition-[width] duration-75'
          }`}
          data-testid="primary-split-pane"
        >
          {children}
        </div>

        <style>{`
          @media (min-width: 1280px) {
            [data-testid="primary-split-pane"] {
              width: ${splitRatio}%;
              padding-right: 0.5rem;
            }
          }
        `}</style>

        {/* Draggable Resizer Handle (Desktop XL+) */}
        <div
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label="Resize split workspace panes"
          aria-valuemin={MIN_SPLIT_RATIO}
          aria-valuemax={MAX_SPLIT_RATIO}
          aria-valuenow={splitRatio}
          onPointerDown={() => setIsDragging(true)}
          onDoubleClick={() => applyRatio(DEFAULT_SPLIT_RATIO)}
          onKeyDown={handleDividerKeyDown}
          title="Drag to resize • Double-click to reset 50/50"
          className={`group hidden w-4 shrink-0 cursor-col-resize flex-col items-center justify-center focus:outline-none xl:flex ${
            isDragging ? 'text-primary' : 'text-outline hover:text-primary'
          }`}
        >
          <div
            className={`flex h-full min-h-[240px] w-1 items-center justify-center rounded-full transition-colors ${
              isDragging
                ? 'bg-primary'
                : 'bg-outline-variant/60 group-hover:bg-primary/60 group-focus:bg-primary'
            }`}
          >
            <div className="rounded-md border border-outline-variant bg-surface p-0.5 shadow-xs">
              <GripVertical className="h-3.5 w-3.5" />
            </div>
          </div>
        </div>

        {/* Secondary Pane */}
        <div className="flex min-w-0 flex-1 flex-col xl:pl-2">
          <SecondaryToolPane
            currentToolId={currentToolId}
            selectedSlug={secondarySlug}
            onSelectSlug={onSelectSlug}
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  );
};
