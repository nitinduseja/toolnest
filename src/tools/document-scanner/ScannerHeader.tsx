import React from 'react';
import {
  ShieldCheck,
  History,
  Save,
  FileText,
  Camera,
  Upload,
  FileImage,
  Download,
} from 'lucide-react';

export interface ScannerHeaderProps {
  title: string;
  onTitleChange: (newTitle: string) => void;
  isSaving: boolean;
  onOpenHistory: () => void;
  onSave: () => void;
  onOpenCam: () => void;
  onUploadClick: () => void;
  onExportJpg: () => void;
  onExportPdf: () => void;
}

export const ScannerHeader: React.FC<ScannerHeaderProps> = ({
  title,
  onTitleChange,
  isSaving,
  onOpenHistory,
  onSave,
  onOpenCam,
  onUploadClick,
  onExportJpg,
  onExportPdf,
}) => {
  return (
    <div className="space-y-4">
      {/* Privacy Notice Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
          <span>
            <strong>Client-Side Document Scanner:</strong> Camera capture, 4-point perspective warp,
            OCR text extraction, and PDF generation occur 100% in local browser memory.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenHistory}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <History className="h-3.5 w-3.5 text-primary" />
            <span>Scan History</span>
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Save className="h-3.5 w-3.5 text-primary" />
            <span>{isSaving ? 'Saved!' : 'Save Scan'}</span>
          </button>
        </div>
      </div>

      {/* Document Title & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
        <div className="flex min-w-[240px] items-center gap-2">
          <FileText className="h-5 w-5 shrink-0 text-primary" />
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="border-b border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold text-on-surface hover:border-outline-variant focus:border-primary focus:outline-hidden"
            placeholder="Document Name..."
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenCam}
            className="flex items-center gap-1.5 rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Camera className="h-3.5 w-3.5 text-primary" />
            <span>Camera</span>
          </button>
          <button
            type="button"
            onClick={onUploadClick}
            className="flex items-center gap-1.5 rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Upload className="h-3.5 w-3.5 text-primary" />
            <span>Upload</span>
          </button>
          <button
            type="button"
            onClick={onExportJpg}
            className="flex items-center gap-1.5 rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <FileImage className="h-3.5 w-3.5 text-primary" />
            <span>Export JPG</span>
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};
