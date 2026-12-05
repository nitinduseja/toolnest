import React from 'react';
import { Columns2, AlignLeft, ArrowLeftRight, Download, Copy, Check, Trash2 } from 'lucide-react';
import { DiffMode } from './diffLogic';

interface DiffToolbarProps {
  viewMode: 'split' | 'unified';
  onViewModeChange: (mode: 'split' | 'unified') => void;
  mode: DiffMode;
  onModeChange: (mode: DiffMode) => void;
  ignoreWhitespace: boolean;
  onIgnoreWhitespaceChange: (val: boolean) => void;
  ignoreCase: boolean;
  onIgnoreCaseChange: (val: boolean) => void;
  collapseUnchanged: boolean;
  onCollapseUnchangedChange: (val: boolean) => void;
  enableWordDiff: boolean;
  onEnableWordDiffChange: (val: boolean) => void;
  stats: { additions: number; deletions: number };
  onSwapTexts: () => void;
  onClearBoth: () => void;
  onApplySample: () => void;
  onCopyDiff: () => void;
  onExportPatch: () => void;
  copied: boolean;
}

export const DiffToolbar: React.FC<DiffToolbarProps> = ({
  viewMode,
  onViewModeChange,
  mode,
  onModeChange,
  ignoreWhitespace,
  onIgnoreWhitespaceChange,
  ignoreCase,
  onIgnoreCaseChange,
  collapseUnchanged,
  onCollapseUnchangedChange,
  enableWordDiff,
  onEnableWordDiffChange,
  stats,
  onSwapTexts,
  onClearBoth,
  onApplySample,
  onCopyDiff,
  onExportPatch,
  copied,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-3 shadow-xs">
      <div className="flex flex-wrap items-center gap-2">
        {/* View Mode Toggle */}
        <div className="flex rounded-xl border border-outline-variant/40 bg-surface-container p-0.5">
          <button
            type="button"
            onClick={() => onViewModeChange('split')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              viewMode === 'split'
                ? 'bg-primary text-white shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span>Side-by-Side</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('unified')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              viewMode === 'unified'
                ? 'bg-primary text-white shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <AlignLeft className="h-3.5 w-3.5" />
            <span>Unified</span>
          </button>
        </div>

        {/* Swap Texts Button */}
        <button
          type="button"
          onClick={onSwapTexts}
          className="flex items-center gap-1 rounded-xl border border-outline-variant/60 bg-surface px-2.5 py-1.5 text-xs font-medium text-on-surface transition-all hover:bg-surface-container"
          title="Swap Original and Modified texts"
        >
          <ArrowLeftRight className="h-3.5 w-3.5 text-primary" />
          <span className="hidden sm:inline">Swap</span>
        </button>

        {/* Granularity (Words vs Lines) */}
        {viewMode === 'unified' && (
          <div className="flex rounded-xl border border-outline-variant/40 bg-surface-container p-0.5">
            <button
              type="button"
              onClick={() => onModeChange('lines')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                mode === 'lines' ? 'bg-primary text-white' : 'text-on-surface-variant'
              }`}
            >
              Lines
            </button>
            <button
              type="button"
              onClick={() => onModeChange('words')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                mode === 'words' ? 'bg-primary text-white' : 'text-on-surface-variant'
              }`}
            >
              Words
            </button>
          </div>
        )}

        {/* Word Diff Highlight in Split Mode */}
        {viewMode === 'split' && (
          <label className="flex cursor-pointer items-center gap-1.5 px-1 text-xs text-on-surface-variant">
            <input
              type="checkbox"
              checked={enableWordDiff}
              onChange={(e) => onEnableWordDiffChange(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-primary"
            />
            <span>Word Highlights</span>
          </label>
        )}

        {/* Collapse Unchanged Toggle */}
        <label className="flex cursor-pointer items-center gap-1.5 px-1 text-xs text-on-surface-variant">
          <input
            type="checkbox"
            checked={collapseUnchanged}
            onChange={(e) => onCollapseUnchangedChange(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-primary"
          />
          <span>Collapse Same</span>
        </label>

        {/* Diff Filters */}
        <label className="flex cursor-pointer items-center gap-1.5 px-1 text-xs text-on-surface-variant">
          <input
            type="checkbox"
            checked={ignoreWhitespace}
            onChange={(e) => onIgnoreWhitespaceChange(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-primary"
          />
          <span>Ignore Space</span>
        </label>

        <label className="flex cursor-pointer items-center gap-1.5 px-1 text-xs text-on-surface-variant">
          <input
            type="checkbox"
            checked={ignoreCase}
            onChange={(e) => onIgnoreCaseChange(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-primary"
          />
          <span>Ignore Case</span>
        </label>

        {/* Stats */}
        <div className="flex items-center gap-1.5 font-mono text-xs">
          <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 font-bold text-emerald-600 dark:text-emerald-400">
            +{stats.additions}
          </span>
          <span className="rounded-md bg-red-500/10 px-2 py-0.5 font-bold text-red-600 dark:text-red-400">
            -{stats.deletions}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onApplySample}
          className="rounded-xl px-2.5 py-1.5 text-xs text-on-surface-variant transition-colors hover:bg-surface-container"
        >
          Sample
        </button>
        <button
          type="button"
          onClick={onClearBoth}
          className="rounded-xl p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-red-500"
          title="Clear Both"
        >
          <Trash2 className="h-4 w-4" />
        </button>

        <div className="h-4 w-px bg-outline-variant/60" />

        <button
          type="button"
          onClick={onExportPatch}
          className="inline-flex items-center gap-1 rounded-xl border border-outline-variant/60 bg-surface px-2.5 py-1.5 text-xs font-medium text-on-surface transition-all hover:bg-surface-container"
          title="Download Git-compatible .patch file"
        >
          <Download className="h-3.5 w-3.5 text-primary" />
          <span className="hidden md:inline">.patch</span>
        </button>

        <button
          type="button"
          onClick={onCopyDiff}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-primary/90"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
    </div>
  );
};
