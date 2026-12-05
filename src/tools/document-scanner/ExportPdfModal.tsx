import React, { useState } from 'react';
import { Download, X, FileText, Stamp, Loader2 } from 'lucide-react';
import { ScannedPageItem } from './scannerDb';
import { exportScannedPagesToPdf, downloadPdfBytes } from './pdfExportLogic';

export interface ExportPdfModalProps {
  isOpen: boolean;
  pages: ScannedPageItem[];
  defaultTitle: string;
  onClose: () => void;
}

export const ExportPdfModal: React.FC<ExportPdfModalProps> = ({
  isOpen,
  pages,
  defaultTitle,
  onClose,
}) => {
  const [title, setTitle] = useState<string>(defaultTitle || 'Scanned_Document');
  const [pageSize, setPageSize] = useState<'a4' | 'fit'>('a4');
  const [watermark, setWatermark] = useState<string>('');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleDownload = async () => {
    try {
      setIsExporting(true);
      const bytes = await exportScannedPagesToPdf(pages, {
        title,
        pageSize,
        watermarkText: watermark.trim() || undefined,
      });
      downloadPdfBytes(bytes, `${title.replace(/\s+/g, '_')}.pdf`);
      onClose();
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="relative flex w-full max-w-md flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant p-4">
          <div className="flex items-center gap-2">
            <Download className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-on-surface">Export Document to PDF</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4 p-5 text-xs">
          <div>
            <label className="mb-1 block font-medium text-outline">Document File Name</label>
            <div className="flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-container p-2">
              <FileText className="h-4 w-4 shrink-0 text-primary" />
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-transparent text-on-surface focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-outline">Page Format</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPageSize('a4')}
                className={`rounded-lg border px-3 py-2 font-medium transition-colors ${
                  pageSize === 'a4'
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-outline-variant bg-surface-container text-on-surface'
                }`}
              >
                Standard A4 Page
              </button>
              <button
                type="button"
                onClick={() => setPageSize('fit')}
                className={`rounded-lg border px-3 py-2 font-medium transition-colors ${
                  pageSize === 'fit'
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-outline-variant bg-surface-container text-on-surface'
                }`}
              >
                Fit Scan Aspect
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-outline">
              Document Watermark (Optional)
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-container p-2">
              <Stamp className="h-4 w-4 shrink-0 text-outline" />
              <input
                type="text"
                value={watermark}
                onChange={(e) => setWatermark(e.target.value)}
                placeholder="e.g. CONFIDENTIAL, DRAFT, COPY"
                className="w-full bg-transparent text-on-surface uppercase focus:outline-hidden"
              />
            </div>
          </div>

          <div className="space-y-1 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-3 text-[11px] text-on-surface-variant">
            <p>✓ {pages.length} scanned pages included</p>
            <p>✓ Invisible searchable OCR text layer embedded</p>
            <p>✓ Digital signatures & stamps applied</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-outline-variant bg-surface-container-lowest p-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={isExporting}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow-xs hover:bg-primary/90 disabled:opacity-40"
          >
            {isExporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>{isExporting ? 'Generating PDF...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
