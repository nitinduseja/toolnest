import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Sparkles, Upload, Copy, Check, FileCode, Archive } from 'lucide-react';
import { GeneratedIconItem } from './types';
import {
  generateIcons,
  generateHtmlSnippet,
  generateManifestJson,
  createSampleLogoFile,
} from './faviconLogic';
import { IconPreviewGrid } from './IconPreviewGrid';
import { downloadFile, downloadZip } from '@/lib/downloads';
import { copyToClipboard } from '@/lib/clipboard';

export const FaviconGeneratorTool: React.FC = () => {
  const [icons, setIcons] = useState<GeneratedIconItem[]>([]);
  const [icoIcon, setIcoIcon] = useState<GeneratedIconItem | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [copiedHtml, setCopiedHtml] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    setIsProcessing(true);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = async () => {
      try {
        const res = await generateIcons(img);
        setIcons(res.pngIcons);
        setIcoIcon(res.icoIcon);
      } finally {
        URL.revokeObjectURL(url);
        setIsProcessing(false);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setIsProcessing(false);
    };
    img.src = url;
  }, []);

  const handleLoadSample = useCallback(async () => {
    const file = await createSampleLogoFile();
    await processFile(file);
  }, [processFile]);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) void handleLoadSample();
    });
    return () => {
      cancelled = true;
    };
  }, [handleLoadSample]);

  const handleDownloadAll = async () => {
    const all = icoIcon ? [icoIcon, ...icons] : icons;
    if (all.length === 0) return;

    const filesToZip: Record<string, Uint8Array | string> = {};
    for (const item of all) {
      const buf = await item.blob.arrayBuffer();
      filesToZip[item.filename] = new Uint8Array(buf);
    }

    filesToZip['site.webmanifest'] = generateManifestJson({
      name: 'Toolnest',
      shortName: 'Tools',
      themeColor: '#6366f1',
      backgroundColor: '#ffffff',
    });

    downloadZip(filesToZip, 'favicon-suite.zip');
  };

  const handleCopyHtml = async () => {
    const ok = await copyToClipboard(generateHtmlSnippet());
    if (ok) {
      setCopiedHtml(true);
      setTimeout(() => setCopiedHtml(false), 2000);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-outline-variant bg-surface-container-low p-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-on-surface">Favicon & App Icon Generator</h2>
            <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
              Multi-Size Suite
            </span>
          </div>
          <p className="mt-0.5 text-xs text-outline">
            Generate standard multi-resolution .ico, Apple Touch, Android PWA icons, and
            manifest.json.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            disabled={isProcessing}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Sample Logo</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-xs hover:bg-primary/90"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload Logo / Icon</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.png,.jpg,.jpeg,.webp,.svg"
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              if (e.target.files?.[0]) processFile(e.target.files[0]);
              e.target.value = '';
            }}
            className="hidden"
          />
        </div>
      </div>

      {/* Generated Icons Preview */}
      <IconPreviewGrid
        icons={icons}
        icoIcon={icoIcon}
        onDownload={(item) => downloadFile(item.blob, { filename: item.filename })}
      />

      {/* Action Bar */}
      {icons.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <span className="text-xs font-semibold text-on-surface">
            Ready to deploy to your static web root (`/`)
          </span>
          <button
            type="button"
            onClick={handleDownloadAll}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow-xs hover:bg-primary/90"
          >
            <Archive className="h-3.5 w-3.5" />
            <span>Download ZIP Suite ({icons.length + 1} assets)</span>
          </button>
        </div>
      )}

      {/* HTML Snippet Card */}
      <div className="space-y-3 rounded-2xl border border-outline-variant bg-surface-container-low p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-outline">
            <FileCode className="h-3.5 w-3.5 text-primary" />
            <span>HTML &lt;HEAD&gt; TAGS</span>
          </span>
          <button
            type="button"
            onClick={handleCopyHtml}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1 text-xs font-semibold text-on-surface hover:bg-surface-container-high"
          >
            {copiedHtml ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-primary" />
            )}
            <span>{copiedHtml ? 'Copied' : 'Copy HTML'}</span>
          </button>
        </div>

        <pre className="overflow-x-auto rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-3 font-mono text-xs text-on-surface">
          {generateHtmlSnippet()}
        </pre>
      </div>
    </div>
  );
};

export default FaviconGeneratorTool;
