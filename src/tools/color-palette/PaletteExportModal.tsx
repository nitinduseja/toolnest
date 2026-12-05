import React, { useState } from 'react';
import { X, Copy, Check, Download, Code2 } from 'lucide-react';
import { exportPaletteAsCss, exportPaletteAsTailwind } from './paletteLogic';
import { downloadFile } from '@/lib/downloads';

interface PaletteExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  colors: string[];
}

type ExportTab = 'css' | 'tailwind' | 'json';

export const PaletteExportModal: React.FC<PaletteExportModalProps> = ({
  isOpen,
  onClose,
  colors,
}) => {
  const [activeTab, setActiveTab] = useState<ExportTab>('css');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const getExportText = () => {
    switch (activeTab) {
      case 'css':
        return exportPaletteAsCss(colors);
      case 'tailwind':
        return exportPaletteAsTailwind(colors);
      case 'json':
        return JSON.stringify(colors, null, 2);
    }
  };

  const codeText = getExportText();

  const handleCopy = () => {
    navigator.clipboard.writeText(codeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSvg = () => {
    const swatchWidth = 80;
    const swatchHeight = 80;
    const totalWidth = colors.length * swatchWidth;
    const rects = colors
      .map(
        (hex, i) =>
          `<rect x="${i * swatchWidth}" y="0" width="${swatchWidth}" height="${swatchHeight}" fill="${hex}" />
           <text x="${i * swatchWidth + 10}" y="${swatchHeight - 12}" fill="#ffffff" font-family="monospace" font-size="11" font-weight="bold">${hex}</text>`
      )
      .join('\n');

    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${swatchHeight}" width="${totalWidth}" height="${swatchHeight}">
      ${rects}
    </svg>`;

    downloadFile(svgContent, { filename: 'palette.svg', mimeType: 'image/svg+xml' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="animate-in fade-in zoom-in-95 w-full max-w-lg overflow-hidden rounded-2xl border border-outline-variant/80 bg-surface shadow-2xl duration-150">
        <div className="flex items-center justify-between border-b border-outline-variant/40 bg-surface-container-low p-4">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-bold text-on-surface">Export Color Palette</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex gap-2 border-b border-outline-variant/40 bg-surface-container-low px-4 pt-2">
          {(['css', 'tailwind', 'json'] as ExportTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-t-lg border-b-2 px-3 py-1.5 text-xs font-semibold uppercase transition-colors ${
                activeTab === tab
                  ? 'border-primary bg-surface text-primary'
                  : 'border-transparent text-outline hover:text-on-surface'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Code Content */}
        <div className="space-y-3 p-4">
          <div className="relative">
            <pre className="max-h-48 overflow-x-auto rounded-xl border border-outline-variant/50 bg-surface-container-high p-3 font-mono text-xs text-on-surface">
              <code>{codeText}</code>
            </pre>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="flex items-center gap-1.5 rounded-xl border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface transition-all hover:bg-surface-container"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download SVG</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-1.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-primary/90"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Code'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
