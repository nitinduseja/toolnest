import React from 'react';
import { Download, CheckCircle2 } from 'lucide-react';
import { CompressionStats } from './types';
import { formatBytes } from './compressorLogic';

export interface CompressionStatsBarProps {
  stats: CompressionStats;
  doneCount: number;
  totalCount: number;
  onDownloadAll: () => void;
}

export const CompressionStatsBar: React.FC<CompressionStatsBarProps> = ({
  stats,
  doneCount,
  totalCount,
  onDownloadAll,
}) => {
  if (doneCount === 0) return null;

  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs sm:flex-row sm:items-center">
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
        <span className="font-semibold text-on-surface">
          {doneCount} of {totalCount} image{totalCount > 1 ? 's' : ''} compressed
        </span>
      </div>

      <div className="flex items-center gap-4 font-mono">
        <span>
          <span className="text-outline">Original: </span>
          <strong>{formatBytes(stats.totalOriginalBytes)}</strong>
        </span>
        <span>
          <span className="text-outline">Compressed: </span>
          <strong>{formatBytes(stats.totalCompressedBytes)}</strong>
        </span>
        <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-bold text-emerald-600">
          Saved {formatBytes(stats.totalSavedBytes)} (-{stats.savingsPercentage}%)
        </span>
      </div>

      <button
        type="button"
        onClick={onDownloadAll}
        className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-xs transition-all hover:bg-primary/90"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Download All ({doneCount})</span>
      </button>
    </div>
  );
};
