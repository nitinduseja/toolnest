import React, { useState } from 'react';
import { Eye, Code, Copy, Check, Download } from 'lucide-react';
import { SvgOptimizationStats } from './types';

export interface SvgPreviewStageProps {
  rawSvg: string;
  optimizedSvg: string;
  stats: SvgOptimizationStats;
  onDownload: () => void;
}

export const SvgPreviewStage: React.FC<SvgPreviewStageProps> = ({
  rawSvg,
  optimizedSvg,
  stats,
  onDownload,
}) => {
  const [activeTab, setActiveTab] = useState<'visual' | 'code'>('visual');
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(optimizedSvg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const rawDataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(rawSvg)}`;
  const optDataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(optimizedSvg)}`;

  return (
    <div className="space-y-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low">
      {/* Stage Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant bg-surface-container p-3.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('visual')}
            className={`flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'visual'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Visual Preview</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className={`flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'code'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest'
            }`}
          >
            <Code className="h-3.5 w-3.5" />
            <span>Optimized Code</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container-high px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-highest"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-primary" />
            )}
            <span>{copied ? 'Copied' : 'Copy SVG'}</span>
          </button>

          <button
            type="button"
            onClick={onDownload}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-on-primary shadow-xs hover:bg-primary/90"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Stage Body */}
      {activeTab === 'visual' ? (
        <div className="grid min-h-[280px] grid-cols-1 divide-y divide-outline-variant/60 md:grid-cols-2 md:divide-x md:divide-y-0">
          {/* Raw Render */}
          <div className="flex flex-col items-center justify-center space-y-2 bg-surface-container-lowest p-4">
            <span className="text-[11px] font-semibold text-outline">
              Raw Original ({stats.originalBytes.toLocaleString()} bytes)
            </span>
            <div className="flex max-h-[220px] max-w-[220px] items-center justify-center p-2">
              <img
                src={rawDataUrl}
                alt="Raw SVG"
                className="max-h-[200px] max-w-full object-contain"
              />
            </div>
          </div>

          {/* Optimized Render */}
          <div className="flex flex-col items-center justify-center space-y-2 bg-surface-container-lowest p-4">
            <span className="text-[11px] font-semibold text-primary">
              Optimized Output ({stats.optimizedBytes.toLocaleString()} bytes • -
              {stats.savingsPercentage}%)
            </span>
            <div className="flex max-h-[220px] max-w-[220px] items-center justify-center p-2">
              <img
                src={optDataUrl}
                alt="Optimized SVG"
                className="max-h-[200px] max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="max-h-[380px] overflow-x-auto bg-surface-container-lowest p-4">
          <pre className="font-mono text-xs leading-relaxed break-all whitespace-pre-wrap text-on-surface">
            {optimizedSvg}
          </pre>
        </div>
      )}
    </div>
  );
};
