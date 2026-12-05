import React, { useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Download, Layers, Loader2 } from 'lucide-react';
import { PdfFileItem, mergePdfDocuments } from './pdfLogic';
import { PdfDropZone } from './PdfDropZone';

export interface PdfMergeViewProps {
  files: PdfFileItem[];
  onAddFiles: (files: File[]) => void;
  onReorder: (newList: PdfFileItem[]) => void;
  onRemove: (id: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

export const PdfMergeView: React.FC<PdfMergeViewProps> = ({
  files,
  onAddFiles,
  onReorder,
  onRemove,
}) => {
  const [isMerging, setIsMerging] = useState<boolean>(false);

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= files.length) return;
    const updated = [...files];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIdx, 0, moved);
    onReorder(updated);
  };

  const handleMergeDownload = async () => {
    if (files.length === 0) return;
    try {
      setIsMerging(true);
      const mergedBytes = await mergePdfDocuments(files.map((f) => f.data));
      const blob = new Blob([new Uint8Array(mergedBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `merged-document-${Date.now()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsMerging(false);
    }
  };

  const totalPages = files.reduce((acc, f) => acc + f.pageCount, 0);

  return (
    <div className="space-y-4">
      <PdfDropZone onFilesSelected={onAddFiles} multiple label="Add PDF files to merge" />

      {files.length > 0 && (
        <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
          <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-outline uppercase">
            <span className="flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-primary" />
              <span>
                Queue ({files.length} documents • {totalPages} pages total)
              </span>
            </span>
            <button
              type="button"
              onClick={handleMergeDownload}
              disabled={isMerging || files.length < 1}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90 disabled:opacity-40"
            >
              {isMerging ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>{isMerging ? 'Merging...' : 'Merge & Download'}</span>
            </button>
          </div>

          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {files.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-3 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface-container text-[10px] font-bold text-outline">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-on-surface" title={item.name}>
                      {item.name}
                    </p>
                    <p className="text-[11px] text-outline">
                      {formatBytes(item.size)} • {item.pageCount} pages
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 'up')}
                    disabled={idx === 0}
                    title="Move up"
                    className="rounded-md p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 'down')}
                    disabled={idx === files.length - 1}
                    title="Move down"
                    className="rounded-md p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    title="Remove from queue"
                    className="rounded-md p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-error"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
