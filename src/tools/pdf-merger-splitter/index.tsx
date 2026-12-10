import React, { useState } from 'react';
import { FileStack, Scissors, Minimize2, ShieldCheck, Sparkles, RotateCcw } from 'lucide-react';
import { PdfFileItem, getPdfPageCount, createSamplePdf } from './pdfLogic';
import { PdfMergeView } from './PdfMergeView';
import { PdfSplitRotateView } from './PdfSplitRotateView';
import { PdfCompressView } from './PdfCompressView';
import { PdfDropZone } from './PdfDropZone';

type MainTab = 'merge' | 'split' | 'compress';

async function loadPdfItemFromFile(file: File, idPrefix: string): Promise<PdfFileItem> {
  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const pageCount = await getPdfPageCount(bytes);
  return {
    id: `${idPrefix}_${Date.now()}_${Math.random()}`,
    name: file.name,
    size: file.size,
    pageCount,
    data: bytes,
  };
}

export const PdfMergerSplitterTool: React.FC = () => {
  const [tab, setTab] = useState<MainTab>('merge');
  const [mergeFiles, setMergeFiles] = useState<PdfFileItem[]>([]);
  const [splitFile, setSplitFile] = useState<PdfFileItem | null>(null);
  const [compressFile, setCompressFile] = useState<PdfFileItem | null>(null);

  const handleAddMergeFiles = async (files: File[]) => {
    const newItems: PdfFileItem[] = [];
    for (const file of files) {
      newItems.push(await loadPdfItemFromFile(file, 'pdf'));
    }
    setMergeFiles((prev) => [...prev, ...newItems]);
  };

  const handleSelectSplitFile = async (files: File[]) => {
    if (files.length === 0) return;
    setSplitFile(await loadPdfItemFromFile(files[0], 'split'));
  };

  const handleSelectCompressFile = async (files: File[]) => {
    if (files.length === 0) return;
    setCompressFile(await loadPdfItemFromFile(files[0], 'compress'));
  };

  const handleLoadSample = async () => {
    const sample1 = await createSamplePdf('Chapter 1 Overview', 3);
    const sample2 = await createSamplePdf('Chapter 2 Details', 2);
    setMergeFiles([
      {
        id: 'sample_1',
        name: 'Sample-Doc-1.pdf',
        size: sample1.length,
        pageCount: 3,
        data: sample1,
      },
      {
        id: 'sample_2',
        name: 'Sample-Doc-2.pdf',
        size: sample2.length,
        pageCount: 2,
        data: sample2,
      },
    ]);
    const multiSample = await createSamplePdf('Multi-Page Sample Document', 6);
    setSplitFile({
      id: 'sample_multi',
      name: 'Sample-Report-6Pages.pdf',
      size: multiSample.length,
      pageCount: 6,
      data: multiSample,
    });
    const compressSample = await createSamplePdf('Compression Benchmark Report', 8, {
      useObjectStreams: false,
    });
    setCompressFile({
      id: 'sample_compress',
      name: 'Sample-Report-Unoptimized.pdf',
      size: compressSample.length,
      pageCount: 8,
      data: compressSample,
    });
  };

  const handleReset = () => {
    setMergeFiles([]);
    setSplitFile(null);
    setCompressFile(null);
  };

  return (
    <div className="space-y-6">
      {/* Privacy Notice Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
          <span>
            <strong>100% Client-Side PDF Engine:</strong> All merging, extraction, rotation, and
            compression occur in browser memory. Documents never touch an external server.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Load Samples</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Mode Tabs */}
      <div className="flex max-w-2xl rounded-xl border border-outline-variant bg-surface-container-low p-1">
        <button
          type="button"
          onClick={() => setTab('merge')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
            tab === 'merge'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <FileStack className="h-3.5 w-3.5" />
          <span>Merge Documents ({mergeFiles.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('split')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
            tab === 'split'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Scissors className="h-3.5 w-3.5" />
          <span>Split / Extract / Rotate</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('compress')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
            tab === 'compress'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Minimize2 className="h-3.5 w-3.5" />
          <span>Compress PDF</span>
        </button>
      </div>

      {/* Mode Workspace */}
      {tab === 'merge' && (
        <PdfMergeView
          files={mergeFiles}
          onAddFiles={handleAddMergeFiles}
          onReorder={setMergeFiles}
          onRemove={(id) => setMergeFiles((prev) => prev.filter((f) => f.id !== id))}
        />
      )}

      {tab === 'split' &&
        (splitFile ? (
          <PdfSplitRotateView file={splitFile} onClear={() => setSplitFile(null)} />
        ) : (
          <PdfDropZone
            onFilesSelected={handleSelectSplitFile}
            multiple={false}
            label="Drop a PDF file to extract or rotate pages"
          />
        ))}

      {tab === 'compress' &&
        (compressFile ? (
          <PdfCompressView file={compressFile} onClear={() => setCompressFile(null)} />
        ) : (
          <PdfDropZone
            onFilesSelected={handleSelectCompressFile}
            multiple={false}
            label="Drop a PDF file to compress and optimize size"
          />
        ))}
    </div>
  );
};

export default PdfMergerSplitterTool;
