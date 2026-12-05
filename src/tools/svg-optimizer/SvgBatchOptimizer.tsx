import React, { useMemo } from 'react';
import { Download, Trash2, Edit3, Archive, Layers } from 'lucide-react';
import { SvgBatchItem } from './types';
import { downloadFile, downloadZip } from '@/lib/downloads';

interface SvgBatchOptimizerProps {
  items: SvgBatchItem[];
  onRemove: (id: string) => void;
  onSelect: (item: SvgBatchItem) => void;
  onClearAll: () => void;
}

export const SvgBatchOptimizer: React.FC<SvgBatchOptimizerProps> = ({
  items,
  onRemove,
  onSelect,
  onClearAll,
}) => {
  const aggregateStats = useMemo(() => {
    let orig = 0;
    let opt = 0;
    items.forEach((item) => {
      orig += item.stats.originalBytes;
      opt += item.stats.optimizedBytes;
    });
    const saved = Math.max(0, orig - opt);
    const pct = orig > 0 ? Math.round((saved / orig) * 100) : 0;
    return { orig, opt, saved, pct };
  }, [items]);

  const handleDownloadAllZip = () => {
    if (items.length === 0) return;
    const files: Record<string, string> = {};
    items.forEach((item) => {
      const cleanName = item.name.endsWith('.svg') ? item.name : `${item.name}.svg`;
      files[cleanName] = item.optimizedSvg;
    });
    downloadZip(files, 'optimized-svgs.zip');
  };

  const handleDownloadSingle = (item: SvgBatchItem) => {
    const filename = item.name.endsWith('.svg') ? item.name : `${item.name}.svg`;
    downloadFile(item.optimizedSvg, { filename, mimeType: 'image/svg+xml' });
  };

  if (items.length === 0) return null;

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant bg-surface-container-low p-4">
      {/* Batch Header Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-bold text-on-surface">
            Batch SVG Queue ({items.length} {items.length === 1 ? 'file' : 'files'})
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadAllZip}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-xs transition-opacity hover:opacity-90"
          >
            <Archive className="h-3.5 w-3.5" />
            <span>Download All (.zip)</span>
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-outline transition-colors hover:bg-surface-container hover:text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Queue</span>
          </button>
        </div>
      </div>

      {/* Aggregate Stats Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant/60 bg-surface-container p-3 text-xs">
        <span className="font-medium text-on-surface-variant">Batch Reduction Summary</span>
        <div className="flex items-center gap-4 font-mono text-[11px] sm:text-xs">
          <span>
            <span className="text-outline">Total Original: </span>
            <strong>{(aggregateStats.orig / 1024).toFixed(1)} KB</strong>
          </span>
          <span>
            <span className="text-outline">Optimized: </span>
            <strong>{(aggregateStats.opt / 1024).toFixed(1)} KB</strong>
          </span>
          <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-bold text-emerald-600">
            Saved {(aggregateStats.saved / 1024).toFixed(1)} KB (-{aggregateStats.pct}%)
          </span>
        </div>
      </div>

      {/* Files List Table */}
      <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-outline-variant bg-surface-container-high/60 font-medium text-outline">
            <tr>
              <th className="px-3 py-2.5">File Name</th>
              <th className="px-3 py-2.5 text-right">Original</th>
              <th className="px-3 py-2.5 text-right">Optimized</th>
              <th className="px-3 py-2.5 text-center">Savings</th>
              <th className="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/40">
            {items.map((item) => (
              <tr key={item.id} className="transition-colors hover:bg-surface-container/40">
                <td className="max-w-xs truncate px-3 py-2.5 font-medium text-on-surface">
                  {item.name}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-outline">
                  {(item.stats.originalBytes / 1024).toFixed(1)} KB
                </td>
                <td className="px-3 py-2.5 text-right font-mono font-semibold text-on-surface">
                  {(item.stats.optimizedBytes / 1024).toFixed(1)} KB
                </td>
                <td className="px-3 py-2.5 text-center">
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600">
                    -{item.stats.savingsPercentage}%
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onSelect(item)}
                      title="Inspect / Edit in Studio"
                      className="cursor-pointer rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-primary"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadSingle(item)}
                      title="Download SVG"
                      className="cursor-pointer rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-primary"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      title="Remove from batch"
                      className="cursor-pointer rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
