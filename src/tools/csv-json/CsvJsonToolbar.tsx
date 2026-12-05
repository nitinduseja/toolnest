import React from 'react';
import { Copy, Check, Download, Upload, Trash2, ArrowLeftRight } from 'lucide-react';
import {
  CrossToolHandoffButton,
  HandoffTarget,
} from '@/components/molecules/CrossToolHandoffButton';

export type ConversionDirection = 'csv-to-json' | 'json-to-csv';

interface CsvJsonToolbarProps {
  direction: ConversionDirection;
  setDirection: (d: ConversionDirection) => void;
  handleSwap: () => void;
  delimiter: string;
  setDelimiter: (d: string) => void;
  hasHeader: boolean;
  setHasHeader: (h: boolean) => void;
  skipEmptyLines: boolean;
  setSkipEmptyLines: (s: boolean) => void;
  indent: number;
  setIndent: (n: number) => void;
  onUploadClick: () => void;
  onLoadSample: () => void;
  onClear: () => void;
  handleCopy: () => void;
  copied: boolean;
  handleDownload: () => void;
  hasOutput: boolean;
  handoffTargets?: HandoffTarget[];
  getHandoffData?: () => string;
}

export const CsvJsonToolbar: React.FC<CsvJsonToolbarProps> = ({
  direction,
  setDirection,
  handleSwap,
  delimiter,
  setDelimiter,
  hasHeader,
  setHasHeader,
  skipEmptyLines,
  setSkipEmptyLines,
  indent,
  setIndent,
  onUploadClick,
  onLoadSample,
  onClear,
  handleCopy,
  copied,
  handleDownload,
  hasOutput,
  handoffTargets,
  getHandoffData,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 rounded-xl border border-outline-variant/60 bg-surface-container-high p-1">
          <button
            type="button"
            onClick={() => setDirection('csv-to-json')}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              direction === 'csv-to-json'
                ? 'bg-primary-container text-on-primary-container shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            CSV to JSON
          </button>
          <button
            type="button"
            onClick={() => setDirection('json-to-csv')}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              direction === 'json-to-csv'
                ? 'bg-primary-container text-on-primary-container shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            JSON to CSV
          </button>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
          title="Swap input and output"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Swap</span>
        </button>

        <div className="h-4 w-px bg-outline-variant" />

        {/* Delimiter */}
        <div className="flex items-center gap-1.5 text-xs text-outline">
          <span>Delimiter:</span>
          <select
            value={delimiter}
            onChange={(e) => setDelimiter(e.target.value)}
            className="h-8 rounded-lg border border-outline-variant bg-surface px-2 text-xs text-on-surface focus:outline-none"
          >
            <option value=",">Comma (,)</option>
            <option value=";">Semicolon (;)</option>
            <option value="&#9;">Tab (\t)</option>
            <option value="|">Pipe (|)</option>
          </select>
        </div>

        <label className="flex cursor-pointer items-center gap-1.5 text-xs text-on-surface select-none">
          <input
            type="checkbox"
            checked={hasHeader}
            onChange={(e) => setHasHeader(e.target.checked)}
            className="rounded border-outline-variant text-primary focus:ring-primary"
          />
          <span>Include Headers</span>
        </label>

        {direction === 'csv-to-json' && (
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-on-surface select-none">
            <input
              type="checkbox"
              checked={skipEmptyLines}
              onChange={(e) => setSkipEmptyLines(e.target.checked)}
              className="rounded border-outline-variant text-primary focus:ring-primary"
            />
            <span>Skip Blank Lines</span>
          </label>
        )}

        {direction === 'csv-to-json' && (
          <div className="flex items-center gap-1.5 text-xs text-outline">
            <span>Indent:</span>
            <select
              value={indent}
              onChange={(e) => setIndent(Number(e.target.value))}
              className="h-8 rounded-lg border border-outline-variant bg-surface px-2 text-xs text-on-surface focus:outline-none"
            >
              <option value={2}>2 Spaces</option>
              <option value={4}>4 Spaces</option>
              <option value={0}>Minified</option>
            </select>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onUploadClick}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-on-surface-variant transition-colors hover:bg-surface-container"
          title="Upload File"
        >
          <Upload className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Upload</span>
        </button>
        <button
          type="button"
          onClick={onLoadSample}
          className="rounded-lg px-2.5 py-1.5 text-xs text-on-surface-variant transition-colors hover:bg-surface-container"
        >
          Sample
        </button>
        <button
          type="button"
          onClick={onClear}
          className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-red-500"
          title="Clear Input"
        >
          <Trash2 className="h-4 w-4" />
        </button>
        <div className="h-4 w-px bg-outline-variant" />
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!hasOutput}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-3 py-1.5 text-xs font-semibold text-on-primary-container shadow-sm transition-opacity hover:opacity-95 disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download</span>
        </button>
        {handoffTargets && getHandoffData && (
          <CrossToolHandoffButton
            targets={handoffTargets}
            getData={getHandoffData}
            sourceSlug="csv-json"
            disabled={!hasOutput}
          />
        )}
      </div>
    </div>
  );
};
