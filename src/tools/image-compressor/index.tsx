import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Sparkles, Trash2, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { CompressionOptions, ImageFileItem, TargetImageFormat } from './types';
import {
  compressImageFile,
  calculateTotalStats,
  getOutputFilename,
  createSampleImageFile,
} from './compressorLogic';
import { downloadFile, downloadZip } from '@/lib/downloads';
import { ImageDropZone } from './ImageDropZone';
import { CompressionControls } from './CompressionControls';
import { ImageListTable } from './ImageListTable';
import { ImageComparisonModal } from './ImageComparisonModal';
import { CompressionStatsBar } from './CompressionStatsBar';

const DEFAULT_OPTIONS: CompressionOptions = {
  quality: 0.75,
  format: 'original' as TargetImageFormat,
  maxWidth: 0,
  maxHeight: 0,
  grayscale: false,
};

export const ImageCompressorTool: React.FC = () => {
  const [items, setItems] = useState<ImageFileItem[]>([]);
  const [options, setOptions] = useState<CompressionOptions>(DEFAULT_OPTIONS);
  const [comparisonItem, setComparisonItem] = useState<ImageFileItem | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const itemsRef = useRef<ImageFileItem[]>(items);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => {
        if (item.originalUrl) URL.revokeObjectURL(item.originalUrl);
        if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
      });
    };
  }, []);

  const processSingleFile = useCallback(
    async (file: File, opts: CompressionOptions, id: string): Promise<Partial<ImageFileItem>> => {
      try {
        const result = await compressImageFile(file, opts);
        const compUrl = URL.createObjectURL(result.blob);
        return {
          id,
          originalWidth: result.origWidth,
          originalHeight: result.origHeight,
          compressedBlob: result.blob,
          compressedUrl: compUrl,
          compressedSize: result.blob.size,
          compressedWidth: result.width,
          compressedHeight: result.height,
          status: 'done',
        };
      } catch (err) {
        return {
          id,
          status: 'error',
          errorMessage: err instanceof Error ? err.message : 'Compression failed',
        };
      }
    },
    []
  );

  const handleFilesSelected = useCallback(
    async (files: File[]) => {
      setIsProcessing(true);
      const newEntries: ImageFileItem[] = files.map((file) => ({
        id: `img_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        name: file.name,
        originalFile: file,
        originalUrl: URL.createObjectURL(file),
        originalSize: file.size,
        originalWidth: 0,
        originalHeight: 0,
        compressedBlob: null,
        compressedUrl: null,
        compressedSize: 0,
        compressedWidth: 0,
        compressedHeight: 0,
        status: 'processing',
      }));

      setItems((prev) => [...prev, ...newEntries]);

      for (const entry of newEntries) {
        const update = await processSingleFile(entry.originalFile, options, entry.id);
        setItems((prev) =>
          prev.map((item) => (item.id === entry.id ? { ...item, ...update } : item))
        );
      }
      setIsProcessing(false);
    },
    [options, processSingleFile]
  );

  const handleRecompressAll = useCallback(
    async (newOpts: CompressionOptions) => {
      setOptions(newOpts);
      if (items.length === 0) return;
      setIsProcessing(true);

      setItems((prev) =>
        prev.map((i) => {
          if (i.compressedUrl) URL.revokeObjectURL(i.compressedUrl);
          return { ...i, status: 'processing', compressedBlob: null, compressedUrl: null };
        })
      );

      for (const item of items) {
        const update = await processSingleFile(item.originalFile, newOpts, item.id);
        setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, ...update } : i)));
      }
      setIsProcessing(false);
    },
    [items, processSingleFile]
  );

  const handleDownload = (item: ImageFileItem) => {
    if (!item.compressedBlob) return;
    const name = getOutputFilename(item.name, options.format);
    downloadFile(item.compressedBlob, { filename: name, mimeType: options.format });
  };

  const handleDownloadAll = async () => {
    const doneItems = items.filter((i) => i.status === 'done' && i.compressedBlob);
    if (doneItems.length === 0) return;
    if (doneItems.length === 1) {
      handleDownload(doneItems[0]);
      return;
    }

    const filesToZip: Record<string, Uint8Array> = {};
    for (const item of doneItems) {
      if (item.compressedBlob) {
        const buf = await item.compressedBlob.arrayBuffer();
        const filename = getOutputFilename(item.name, options.format);
        filesToZip[filename] = new Uint8Array(buf);
      }
    }
    downloadZip(filesToZip, 'compressed-images.zip');
  };

  const handleRemove = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (target) {
      if (target.originalUrl) URL.revokeObjectURL(target.originalUrl);
      if (target.compressedUrl) URL.revokeObjectURL(target.compressedUrl);
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleClearAll = () => {
    items.forEach((item) => {
      if (item.originalUrl) URL.revokeObjectURL(item.originalUrl);
      if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
    });
    setItems([]);
  };

  const handleLoadSample = async () => {
    const sample = await createSampleImageFile();
    await handleFilesSelected([sample]);
  };

  const stats = calculateTotalStats(items);
  const doneCount = items.filter((i) => i.status === 'done').length;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Banner and Quick Actions */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-outline-variant bg-surface-container-low p-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-on-surface">Image Compressor & Converter</h2>
            <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
              100% In-Browser
            </span>
          </div>
          <p className="mt-0.5 text-xs text-outline">
            Lossy and lossless compression, dimension resizing, and WebP conversion with zero cloud
            uploads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            disabled={isProcessing}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-3 py-1.5 text-xs font-medium text-on-surface hover:bg-surface-container-high"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Sample Image</span>
          </button>

          {items.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              disabled={isProcessing}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-3 py-1.5 text-xs font-medium text-outline hover:bg-surface-container-high hover:text-red-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      <ImageDropZone onFilesSelected={handleFilesSelected} disabled={isProcessing} />

      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-outline">
            <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
            <span>COMPRESSION & CONVERSION SETTINGS</span>
          </span>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => handleRecompressAll(options)}
              disabled={isProcessing}
              className="flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline"
            >
              <RefreshCw className={`h-3 w-3 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>Recompress All</span>
            </button>
          )}
        </div>
        <CompressionControls
          options={options}
          onChange={(newOpts) => handleRecompressAll(newOpts)}
          disabled={isProcessing}
        />
      </div>

      <CompressionStatsBar
        stats={stats}
        doneCount={doneCount}
        totalCount={items.length}
        onDownloadAll={handleDownloadAll}
      />

      <ImageListTable
        items={items}
        onCompare={(item) => setComparisonItem(item)}
        onDownload={handleDownload}
        onRemove={handleRemove}
      />

      <ImageComparisonModal item={comparisonItem} onClose={() => setComparisonItem(null)} />
    </div>
  );
};

export default ImageCompressorTool;
