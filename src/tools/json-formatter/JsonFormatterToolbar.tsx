import React from 'react';
import { Copy, Check, Download, Upload, Trash2, Wand2, Minimize2, CheckCircle } from 'lucide-react';
import { CrossToolHandoffButton } from '@/components/molecules/CrossToolHandoffButton';

interface JsonFormatterToolbarProps {
  indent: 2 | 4 | 'tab';
  onIndentChange: (indent: 2 | 4 | 'tab') => void;
  onPrettify: () => void;
  onMinify: () => void;
  onValidate: () => void;
  onUploadClick: () => void;
  onSample: () => void;
  onClear: () => void;
  onCopy: () => void;
  copied: boolean;
  onDownload: () => void;
  getHandoffData: () => string;
}

const HANDOFF_TARGETS = [
  {
    toolId: 'json-to-typescript',
    label: 'Generate Types / Zod',
    description: 'Create TypeScript interfaces or Zod schemas',
  },
  {
    toolId: 'data-chart',
    label: 'Visualize Chart',
    description: 'Plot charts and summarize datasets',
  },
  {
    toolId: 'csv-json',
    label: 'Convert to CSV',
    description: 'Convert JSON to CSV format',
  },
];

export const JsonFormatterToolbar: React.FC<JsonFormatterToolbarProps> = ({
  indent,
  onIndentChange,
  onPrettify,
  onMinify,
  onValidate,
  onUploadClick,
  onSample,
  onClear,
  onCopy,
  copied,
  onDownload,
  getHandoffData,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onPrettify}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-3 py-1.5 text-xs font-semibold text-on-primary-container shadow-sm transition-opacity hover:opacity-95"
        >
          <Wand2 className="h-3.5 w-3.5" />
          <span>Prettify</span>
        </button>

        <div className="flex items-center rounded-lg border border-outline-variant/40 bg-surface-container p-0.5 text-xs">
          {([2, 4, 'tab'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onIndentChange(opt)}
              className={`rounded px-2 py-1 font-mono text-[11px] transition-colors ${
                indent === opt
                  ? 'bg-primary font-semibold text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {opt === 'tab' ? 'Tab' : `${opt} Sp`}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onMinify}
          className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant/60 bg-surface px-3 py-1.5 text-xs text-on-surface transition-colors hover:bg-surface-container"
        >
          <Minimize2 className="h-3.5 w-3.5" />
          <span>Compact</span>
        </button>

        <button
          type="button"
          onClick={onValidate}
          className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant/60 bg-surface px-3 py-1.5 text-xs text-on-surface transition-colors hover:bg-surface-container"
        >
          <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
          <span>Validate</span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <CrossToolHandoffButton
          sourceToolId="json-formatter"
          targets={HANDOFF_TARGETS}
          getData={getHandoffData}
        />
        <div className="h-4 w-px bg-outline-variant" />
        <button
          type="button"
          onClick={onUploadClick}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
          title="Upload JSON File"
        >
          <Upload className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Upload</span>
        </button>
        <button
          type="button"
          onClick={onSample}
          className="rounded-lg px-2.5 py-1.5 text-xs text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
        >
          Sample
        </button>
        <button
          type="button"
          onClick={onClear}
          className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-red-500"
          title="Clear All"
        >
          <Trash2 className="h-4 w-4" />
        </button>
        <div className="h-4 w-px bg-outline-variant" />
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant/60 bg-surface px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container"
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
          onClick={onDownload}
          className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
          title="Download JSON"
        >
          <Download className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
