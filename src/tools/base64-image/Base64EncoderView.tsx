import React, { useState, useRef } from 'react';
import { Upload, Copy, Check, Trash2 } from 'lucide-react';
import { fileToBase64, generateImageSnippet, SnippetFormat } from './base64ImageLogic';
import { copyToClipboard } from '@/lib/clipboard';
import { Base64EncodedItem } from './types';

interface Base64EncoderViewProps {
  onNotifyCopy?: () => void;
}

export const Base64EncoderView: React.FC<Base64EncoderViewProps> = () => {
  const [items, setItems] = useState<Base64EncodedItem[]>([]);
  const [globalFormat, setGlobalFormat] = useState<SnippetFormat>('data-url');
  const [altText, setAltText] = useState<string>('Image');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = async (files: File[]) => {
    const newItems: Base64EncodedItem[] = [];
    for (const file of files) {
      try {
        const b64 = await fileToBase64(file);
        newItems.push({
          id: `b64_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          fileName: file.name,
          fileSize: file.size,
          dataUrl: b64,
          format: globalFormat,
          altText,
        });
      } catch {
        // Skip unreadable files
      }
    }
    setItems((prev) => [...prev, ...newItems]);
  };

  const handleCopySingle = async (text: string, id: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleCopyAll = async () => {
    const combined = items
      .map((it) => generateImageSnippet(it.dataUrl, globalFormat, altText))
      .join('\n\n');
    const ok = await copyToClipboard(combined);
    if (ok) {
      setCopiedId('all');
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => {
          if (e.target.files) {
            processFiles(Array.from(e.target.files));
            e.target.value = '';
          }
        }}
        className="hidden"
      />

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files) {
            processFiles(Array.from(e.dataTransfer.files));
          }
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`cursor-pointer space-y-2 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
          isDragging
            ? 'border-primary bg-primary-container/10'
            : 'border-outline-variant bg-surface-container-low hover:border-primary'
        }`}
      >
        <Upload className="mx-auto h-8 w-8 text-primary" />
        <div className="text-sm font-semibold text-on-surface">
          Click or drag &amp; drop image(s) to encode into Base64
        </div>
        <p className="text-xs text-outline">
          Supports PNG, JPG, WebP, SVG, and GIF. Multi-file batch conversion supported.
        </p>
      </div>

      {/* Format and Batch Controls */}
      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-outline">Format:</span>
            {[
              { id: 'data-url', label: 'Data URI' },
              { id: 'raw-base64', label: 'Raw Base64' },
              { id: 'html-img', label: 'HTML <img>' },
              { id: 'css-bg', label: 'CSS Background' },
              { id: 'markdown', label: 'Markdown' },
            ].map((fmt) => (
              <button
                key={fmt.id}
                type="button"
                onClick={() => setGlobalFormat(fmt.id as SnippetFormat)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  globalFormat === fmt.id
                    ? 'bg-primary-container font-semibold text-on-primary-container'
                    : 'border border-outline-variant bg-surface text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {fmt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {(globalFormat === 'html-img' || globalFormat === 'markdown') && (
              <div className="mr-2 flex items-center gap-1.5">
                <span className="text-xs text-outline">Alt:</span>
                <input
                  type="text"
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  className="h-7 w-28 rounded-md border border-outline-variant bg-surface px-2 text-xs text-on-surface"
                />
              </div>
            )}
            {items.length > 1 && (
              <button
                type="button"
                onClick={handleCopyAll}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-xs hover:opacity-90"
              >
                {copiedId === 'all' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copiedId === 'all' ? 'Copied All!' : 'Copy All Snippets'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setItems([])}
              className="cursor-pointer rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-red-500"
              title="Clear All"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Items List */}
      {items.length > 0 && (
        <div className="space-y-3">
          {items.map((item) => {
            const snippet = generateImageSnippet(item.dataUrl, globalFormat, altText);
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className="flex flex-col items-start gap-3.5 rounded-xl border border-outline-variant bg-surface-container-low p-3.5 md:flex-row md:items-center"
              >
                {/* Thumbnail */}
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-outline-variant bg-surface p-1">
                  <img
                    src={item.dataUrl}
                    alt={item.fileName}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-xs font-semibold text-on-surface">
                      {item.fileName}
                    </span>
                    <span className="font-mono text-[11px] text-outline">
                      {(item.fileSize / 1024).toFixed(1)} KB → Base64:{' '}
                      {(snippet.length / 1024).toFixed(1)} KB
                    </span>
                  </div>
                  <input
                    readOnly
                    value={snippet}
                    className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-2.5 py-1 font-mono text-[11px] text-on-surface focus:outline-none"
                  />
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopySingle(snippet, item.id)}
                    className="flex cursor-pointer items-center gap-1 rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs text-on-surface hover:bg-surface-container"
                  >
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((it) => it.id !== item.id))}
                    className="cursor-pointer rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
