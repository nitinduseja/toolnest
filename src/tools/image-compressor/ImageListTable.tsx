import React from 'react';
import { Download, Trash2, SplitSquareVertical, Loader2, AlertCircle } from 'lucide-react';
import { ImageFileItem } from './types';
import { formatBytes, calculateSavings } from './compressorLogic';

export interface ImageListTableProps {
  items: ImageFileItem[];
  onCompare: (item: ImageFileItem) => void;
  onDownload: (item: ImageFileItem) => void;
  onRemove: (id: string) => void;
}

export const ImageListTable: React.FC<ImageListTableProps> = ({
  items,
  onCompare,
  onDownload,
  onRemove,
}) => {
  if (items.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1 text-xs font-semibold text-outline">
        <span>IMAGES ({items.length})</span>
      </div>

      <div className="space-y-2">
        {items.map((item) => {
          const savings = calculateSavings(item.originalSize, item.compressedSize);

          return (
            <div
              key={item.id}
              className="flex flex-col items-stretch justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-3 text-xs sm:flex-row sm:items-center"
            >
              {/* Thumbnail & File Name */}
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div
                  onClick={() => item.compressedUrl && onCompare(item)}
                  className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-outline-variant/60 bg-surface-container-lowest ${
                    item.compressedUrl ? 'cursor-pointer hover:opacity-80' : ''
                  }`}
                  title={item.compressedUrl ? 'Click to inspect comparison' : undefined}
                >
                  <img
                    src={item.compressedUrl || item.originalUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="truncate font-semibold text-on-surface">{item.name}</p>
                  <p className="font-mono text-[11px] text-outline">
                    {item.originalWidth > 0 && (
                      <span>
                        {item.originalWidth}×{item.originalHeight}
                        {item.compressedWidth > 0 &&
                          (item.compressedWidth !== item.originalWidth ||
                            item.compressedHeight !== item.originalHeight) && (
                            <span>
                              {' '}
                              → {item.compressedWidth}×{item.compressedHeight}
                            </span>
                          )}
                      </span>
                    )}
                  </p>
                  {item.errorMessage && (
                    <p className="text-[10px] text-red-500">{item.errorMessage}</p>
                  )}
                </div>
              </div>

              {/* Status and Size Metrics */}
              <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                <div className="text-right">
                  {item.status === 'processing' && (
                    <span className="flex items-center gap-1.5 text-[11px] text-primary">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Compressing...</span>
                    </span>
                  )}

                  {item.status === 'error' && (
                    <span className="flex items-center gap-1 text-[11px] text-red-500">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>Failed</span>
                    </span>
                  )}

                  {item.status === 'done' && (
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-[11px] text-outline line-through">
                        {formatBytes(item.originalSize)}
                      </span>
                      <span className="font-bold text-on-surface">
                        {formatBytes(item.compressedSize)}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          savings.isSmaller
                            ? 'bg-emerald-500/10 text-emerald-600'
                            : 'bg-amber-500/10 text-amber-600'
                        }`}
                      >
                        {savings.isSmaller
                          ? `-${savings.percent}%`
                          : `+${Math.abs(savings.percent)}%`}
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  {item.compressedUrl && (
                    <>
                      <button
                        type="button"
                        onClick={() => onCompare(item)}
                        title="Compare Before & After"
                        className="cursor-pointer rounded-lg border border-outline-variant bg-surface-container p-1.5 text-on-surface hover:bg-surface-container-high"
                      >
                        <SplitSquareVertical className="h-3.5 w-3.5 text-primary" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownload(item)}
                        title="Download compressed image"
                        className="cursor-pointer rounded-lg border border-outline-variant bg-surface-container p-1.5 text-on-surface hover:bg-surface-container-high"
                      >
                        <Download className="h-3.5 w-3.5 text-primary" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    title="Remove image"
                    className="cursor-pointer rounded-lg p-1.5 text-outline hover:bg-surface-container hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
