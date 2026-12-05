import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { KeyframePoint } from './types';

interface KeyframeTimelineProps {
  keyframes: KeyframePoint[];
  selectedIdx: number;
  onSelectIdx: (idx: number) => void;
  onUpdatePoint: (idx: number, updated: Partial<KeyframePoint>) => void;
  onAddPoint: () => void;
  onDeletePoint: (idx: number) => void;
}

export const KeyframeTimeline: React.FC<KeyframeTimelineProps> = ({
  keyframes,
  selectedIdx,
  onSelectIdx,
  onUpdatePoint,
  onAddPoint,
  onDeletePoint,
}) => {
  const current = keyframes[selectedIdx] || keyframes[0];

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant bg-surface-container-low p-4">
      {/* Header & Add Point */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold tracking-wider text-outline uppercase">
          Keyframe Steps ({keyframes.length})
        </h3>
        <button
          type="button"
          onClick={onAddPoint}
          className="flex cursor-pointer items-center gap-1 rounded-lg border border-outline-variant bg-surface px-2.5 py-1 text-xs font-medium text-on-surface hover:bg-surface-container"
        >
          <Plus className="h-3.5 w-3.5 text-primary" />
          <span>Add Step</span>
        </button>
      </div>

      {/* Keyframe Step Badges */}
      <div className="flex flex-wrap items-center gap-2">
        {keyframes.map((point, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectIdx(idx)}
            className={`cursor-pointer rounded-xl px-3 py-1.5 font-mono text-xs font-semibold transition-all ${
              selectedIdx === idx
                ? 'scale-105 bg-primary text-on-primary shadow-sm'
                : 'border border-outline-variant/80 bg-surface text-on-surface hover:bg-surface-container'
            }`}
          >
            {point.offset}%
          </button>
        ))}
      </div>

      {/* Selected Step Property Editor */}
      {current && (
        <div className="space-y-3 rounded-xl border border-outline-variant/60 bg-surface p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-on-surface">
              Editing Keyframe: {current.offset}%
            </span>
            {keyframes.length > 2 && (
              <button
                type="button"
                onClick={() => onDeletePoint(selectedIdx)}
                className="flex cursor-pointer items-center gap-1 text-xs text-red-500 hover:opacity-80"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Step</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 md:grid-cols-3">
            {/* Offset */}
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-outline">
                <span>Offset</span>
                <span className="font-mono">{current.offset}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={current.offset}
                onChange={(e) => onUpdatePoint(selectedIdx, { offset: Number(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>

            {/* Translate X */}
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-outline">
                <span>Translate X</span>
                <span className="font-mono">{current.translateX}px</span>
              </div>
              <input
                type="range"
                min={-80}
                max={80}
                value={current.translateX}
                onChange={(e) => onUpdatePoint(selectedIdx, { translateX: Number(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>

            {/* Translate Y */}
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-outline">
                <span>Translate Y</span>
                <span className="font-mono">{current.translateY}px</span>
              </div>
              <input
                type="range"
                min={-80}
                max={80}
                value={current.translateY}
                onChange={(e) => onUpdatePoint(selectedIdx, { translateY: Number(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>

            {/* Scale */}
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-outline">
                <span>Scale</span>
                <span className="font-mono">{current.scale}</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={2}
                step={0.05}
                value={current.scale}
                onChange={(e) => onUpdatePoint(selectedIdx, { scale: Number(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>

            {/* Rotate */}
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-outline">
                <span>Rotate</span>
                <span className="font-mono">{current.rotate}°</span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                value={current.rotate}
                onChange={(e) => onUpdatePoint(selectedIdx, { rotate: Number(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>

            {/* Opacity */}
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-outline">
                <span>Opacity</span>
                <span className="font-mono">{current.opacity}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={current.opacity}
                onChange={(e) => onUpdatePoint(selectedIdx, { opacity: Number(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
