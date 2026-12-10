import React, { useState } from 'react';
import {
  FileText,
  Trash2,
  Minimize2,
  Download,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { PdfFileItem, formatPdfBytes, downloadPdfBytes } from './pdfLogic';
import {
  compressPdfDocument,
  PdfCompressionPreset,
  PdfCompressionResult,
} from './pdfCompressLogic';

export interface PdfCompressViewProps {
  file: PdfFileItem;
  onClear: () => void;
}

interface PresetOption {
  id: PdfCompressionPreset;
  label: string;
  description: string;
}

const PRESET_OPTIONS: PresetOption[] = [
  {
    id: 'lossless',
    label: 'Lossless Structure',
    description: 'Object streams, orphan pruning & Flate-9 encoding (zero image quality loss)',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    description: '150 DPI / 72% JPEG image optimization + structural compression',
  },
  {
    id: 'maximum',
    label: 'Maximum',
    description: '96 DPI / 48% JPEG aggressive image downscaling + structural compression',
  },
];

function buildCompressedFilename(originalName: string): string {
  const base = originalName.toLowerCase().endsWith('.pdf')
    ? originalName.slice(0, -4)
    : originalName;
  return `${base}-compressed.pdf`;
}

export const PdfCompressView: React.FC<PdfCompressViewProps> = ({ file, onClear }) => {
  const [preset, setPreset] = useState<PdfCompressionPreset>('lossless');
  const [stripMetadata, setStripMetadata] = useState<boolean>(true);
  const [flattenForms, setFlattenForms] = useState<boolean>(false);
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [result, setResult] = useState<PdfCompressionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const invalidateResult = () => {
    setResult(null);
    setError(null);
  };

  const handleCompress = async () => {
    try {
      setIsCompressing(true);
      setError(null);
      const output = await compressPdfDocument(file.data, {
        preset,
        stripMetadata,
        flattenForms,
      });
      setResult(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to compress PDF document.');
      setResult(null);
    } finally {
      setIsCompressing(false);
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-outline-variant bg-surface-container-low p-4">
      <div className="flex items-center justify-between rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-3 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <FileText className="h-4 w-4 shrink-0 text-primary" />
          <div className="min-w-0">
            <span className="block truncate font-semibold text-on-surface" title={file.name}>
              {file.name}
            </span>
            <span className="text-[11px] text-outline">
              Original Size: <strong>{formatPdfBytes(file.size)}</strong> • Pages:{' '}
              <strong>{file.pageCount}</strong>
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClear}
          title="Remove document"
          className="shrink-0 rounded-md p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-error"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="space-y-2">
        <span className="block text-xs font-medium text-on-surface">Compression Preset</span>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {PRESET_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setPreset(option.id);
                invalidateResult();
              }}
              aria-pressed={preset === option.id}
              className={`rounded-xl border p-3 text-left transition-colors ${
                preset === option.id
                  ? 'border-primary bg-primary/10 text-on-surface'
                  : 'border-outline-variant/60 bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <div className="text-xs font-semibold text-on-surface">{option.label}</div>
              <p className="mt-1 text-[11px] leading-relaxed text-outline">{option.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 rounded-lg border border-outline-variant/40 bg-surface-container-lowest p-3 text-xs text-on-surface">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={stripMetadata}
            onChange={(e) => {
              setStripMetadata(e.target.checked);
              invalidateResult();
            }}
            className="h-3.5 w-3.5 accent-primary"
          />
          <span>Strip document metadata (author, title, creator, timestamps)</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={flattenForms}
            onChange={(e) => {
              setFlattenForms(e.target.checked);
              invalidateResult();
            }}
            className="h-3.5 w-3.5 accent-primary"
          />
          <span>Flatten interactive form fields</span>
        </label>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-error/40 bg-error/10 p-3 text-xs text-error"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold text-on-surface">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>
                {result.usedOriginalFallback
                  ? 'Already optimally compressed — original preserved'
                  : `Saved ${formatPdfBytes(result.savedBytes)} (${result.savedPercent.toFixed(1)}%)`}
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-outline">
              <span>
                Before:{' '}
                <strong className="text-on-surface">{formatPdfBytes(result.originalSize)}</strong>
              </span>
              <span>
                After:{' '}
                <strong className="text-on-surface">{formatPdfBytes(result.compressedSize)}</strong>
              </span>
            </div>
          </div>

          {(result.streamsOptimized > 0 || result.imagesOptimized > 0) && (
            <div className="flex flex-wrap gap-2 text-[11px] text-on-surface-variant">
              {result.streamsOptimized > 0 && (
                <span className="rounded bg-surface-container px-2 py-0.5">
                  {result.streamsOptimized} streams re-deflated
                </span>
              )}
              {result.imagesOptimized > 0 && (
                <span className="rounded bg-surface-container px-2 py-0.5">
                  {result.imagesOptimized} JPEG images optimized
                </span>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-outline-variant/40 pt-3">
        <button
          type="button"
          onClick={handleCompress}
          disabled={isCompressing}
          className="flex items-center gap-1.5 rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-40"
        >
          {isCompressing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Minimize2 className="h-3.5 w-3.5 text-primary" />
          )}
          <span>
            {isCompressing ? 'Compressing...' : result ? 'Compress Again' : 'Optimize & Compress'}
          </span>
        </button>

        {result && (
          <button
            type="button"
            onClick={() => downloadPdfBytes(result.data, buildCompressedFilename(file.name))}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Compressed PDF</span>
          </button>
        )}
      </div>
    </div>
  );
};
