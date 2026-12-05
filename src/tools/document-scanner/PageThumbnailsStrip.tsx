import React from 'react';
import { Plus, ArrowLeft, ArrowRight, Copy, Trash2, Camera, Upload } from 'lucide-react';
import { ScannedPageItem } from './scannerDb';

export interface PageThumbnailsStripProps {
  pages: ScannedPageItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onReorder: (newList: ScannedPageItem[]) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenCam: () => void;
  onUploadClick: () => void;
}

export const PageThumbnailsStrip: React.FC<PageThumbnailsStripProps> = ({
  pages,
  activeId,
  onSelect,
  onReorder,
  onDuplicate,
  onDelete,
  onOpenCam,
  onUploadClick,
}) => {
  const movePage = (idx: number, dir: 'left' | 'right') => {
    const targetIdx = dir === 'left' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= pages.length) return;
    const updated = [...pages];
    const [moved] = updated.splice(idx, 1);
    updated.splice(targetIdx, 0, moved);
    onReorder(updated);
  };

  return (
    <div className="space-y-2 rounded-xl border border-outline-variant bg-surface-container-low p-3">
      <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-outline uppercase">
        <span>Document Pages ({pages.length})</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenCam}
            title="Scan new page with camera"
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Camera className="h-3.5 w-3.5 text-primary" />
            <span>Camera</span>
          </button>
          <button
            type="button"
            onClick={onUploadClick}
            title="Upload image as new page"
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Upload className="h-3.5 w-3.5 text-primary" />
            <span>Upload</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 overflow-x-auto pt-1 pb-1">
        {pages.map((page, idx) => {
          const isActive = page.id === activeId;
          return (
            <div
              key={page.id}
              onClick={() => onSelect(page.id)}
              className={`group relative w-24 shrink-0 cursor-pointer rounded-lg border p-1.5 transition-all ${
                isActive
                  ? 'border-primary bg-primary/5 ring-2 ring-primary/30'
                  : 'border-outline-variant bg-surface-container-lowest hover:border-outline'
              }`}
            >
              <img
                src={page.processedDataUrl || page.originalDataUrl}
                alt={`Page ${idx + 1}`}
                className="h-28 w-full rounded bg-white object-contain"
              />
              <span className="mt-1 block text-center text-[10px] font-bold text-outline">
                Page {idx + 1}
              </span>

              {/* Action Overlay */}
              <div className="absolute inset-x-1 bottom-6 flex items-center justify-between rounded bg-black/70 p-0.5 opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    movePage(idx, 'left');
                  }}
                  disabled={idx === 0}
                  className="p-0.5 text-white hover:text-primary disabled:opacity-30"
                >
                  <ArrowLeft className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicate(page.id);
                  }}
                  className="p-0.5 text-white hover:text-primary"
                >
                  <Copy className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(page.id);
                  }}
                  disabled={pages.length <= 1}
                  className="p-0.5 text-white hover:text-error disabled:opacity-30"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    movePage(idx, 'right');
                  }}
                  disabled={idx === pages.length - 1}
                  className="p-0.5 text-white hover:text-primary disabled:opacity-30"
                >
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}

        {/* Add Page Tile */}
        <button
          type="button"
          onClick={onUploadClick}
          className="flex h-36 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-outline-variant text-outline transition-colors hover:border-primary/60 hover:text-primary"
        >
          <Plus className="h-5 w-5" />
          <span className="text-[10px] font-semibold uppercase">Add Page</span>
        </button>
      </div>
    </div>
  );
};
