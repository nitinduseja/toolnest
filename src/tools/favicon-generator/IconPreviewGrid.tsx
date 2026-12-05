import React from 'react';
import { Download } from 'lucide-react';
import { GeneratedIconItem } from './types';

export interface IconPreviewGridProps {
  icons: GeneratedIconItem[];
  icoIcon: GeneratedIconItem | null;
  onDownload: (item: GeneratedIconItem) => void;
}

export const IconPreviewGrid: React.FC<IconPreviewGridProps> = ({ icons, icoIcon, onDownload }) => {
  const allIcons = icoIcon ? [icoIcon, ...icons] : icons;

  if (allIcons.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1 text-xs font-semibold text-outline">
        <span>GENERATED ICONS ({allIcons.length})</span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        {allIcons.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-3.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-1">
                <img
                  src={item.dataUrl}
                  alt={item.name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              <div className="min-w-0 space-y-0.5">
                <p className="truncate text-xs font-semibold text-on-surface">{item.name}</p>
                <p className="font-mono text-[11px] text-outline">{item.filename}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onDownload(item)}
              title={`Download ${item.filename}`}
              className="shrink-0 cursor-pointer rounded-lg border border-outline-variant bg-surface-container p-2 text-on-surface transition-colors hover:bg-surface-container-high hover:text-primary"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
