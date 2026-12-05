import React from 'react';
import { Download, Copy, Check } from 'lucide-react';

interface QrPreviewCardProps {
  size: number;
  dataUrl: string;
  svgString: string;
  copiedSvg: boolean;
  handleDownloadPng: () => void;
  handleDownloadSvg: () => void;
  handleCopySvg: () => void;
}

export const QrPreviewCard: React.FC<QrPreviewCardProps> = ({
  size,
  dataUrl,
  svgString,
  copiedSvg,
  handleDownloadPng,
  handleDownloadSvg,
  handleCopySvg,
}) => {
  return (
    <div className="flex flex-col items-center justify-between space-y-4 rounded-2xl border border-outline-variant bg-surface-container-low p-6 text-center">
      <div className="flex w-full items-center justify-between text-xs text-outline">
        <span className="font-semibold uppercase">QR Code Preview</span>
        <span className="font-mono text-[11px]">
          {size}x{size}
        </span>
      </div>

      <div className="rounded-xl border border-outline-variant/60 bg-white p-3 shadow-md">
        {dataUrl ? (
          <img src={dataUrl} alt="Generated QR Code" className="h-48 w-48 rounded object-contain" />
        ) : (
          <div className="flex h-48 w-48 items-center justify-center text-xs text-zinc-400 italic">
            Enter payload to render
          </div>
        )}
      </div>

      <div className="w-full space-y-2">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={!dataUrl}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary-container text-xs font-semibold text-on-primary-container shadow-sm transition-opacity hover:opacity-95 disabled:opacity-40"
        >
          <Download className="h-4 w-4" />
          <span>Download PNG Image</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleDownloadSvg}
            disabled={!svgString}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface text-xs font-medium text-on-surface transition-colors hover:bg-surface-container disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Vector SVG</span>
          </button>

          <button
            type="button"
            onClick={handleCopySvg}
            disabled={!svgString}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface text-xs font-medium text-on-surface transition-colors hover:bg-surface-container disabled:opacity-40"
          >
            {copiedSvg ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copiedSvg ? 'Copied' : 'Copy SVG'}</span>
          </button>
        </div>

        <p className="pt-1 text-[11px] text-outline">
          Generated locally via Canvas &amp; SVG vector rendering. Zero external servers.
        </p>
      </div>
    </div>
  );
};
