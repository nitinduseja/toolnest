import React, { useRef } from 'react';
import { Copy, Check, Upload, AlertTriangle } from 'lucide-react';

interface FileChecksumHasherProps {
  selectedFile: File | null;
  handleFileProcess: (file: File) => void;
  fileLoading: boolean;
  fileError: string | null;
  fileHashes: Record<string, string>;
  formatHash: (val: string) => string;
  handleCopyHash: (id: string, val: string) => void;
  copiedId: string | null;
}

export const FileChecksumHasher: React.FC<FileChecksumHasherProps> = ({
  selectedFile,
  handleFileProcess,
  fileLoading,
  fileError,
  fileHashes,
  formatHash,
  handleCopyHash,
  copiedId,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-4">
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFileProcess(e.target.files[0]);
          }
        }}
        className="hidden"
      />

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileProcess(e.dataTransfer.files[0]);
          }
        }}
        onClick={() => fileInputRef.current?.click()}
        className="cursor-pointer space-y-2 rounded-2xl border-2 border-dashed border-outline-variant bg-surface-container-low p-8 text-center transition-colors hover:border-primary"
      >
        <Upload className="mx-auto h-8 w-8 text-primary" />
        <div className="text-sm font-semibold text-on-surface">
          {selectedFile ? selectedFile.name : 'Click or drag a file here to calculate checksums'}
        </div>
        <div className="text-xs text-outline">
          {selectedFile
            ? `${(selectedFile.size / 1024).toFixed(1)} KB — Click to change file`
            : 'Files are read strictly client-side and never uploaded'}
        </div>
      </div>

      {fileError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{fileError}</span>
        </div>
      )}

      {selectedFile && (
        <div className="space-y-2.5">
          <span className="px-1 text-xs font-semibold tracking-wider text-on-surface-variant uppercase">
            File Checksums {fileLoading && '(calculating...)'}
          </span>

          {(['SHA-256', 'SHA-512', 'SHA-1'] as const).map((algo) => {
            const val = fileHashes[algo];
            const formatted = formatHash(val);
            const isCopied = copiedId === `file-${algo}`;
            return (
              <div
                key={algo}
                className="space-y-1.5 rounded-xl border border-outline-variant bg-surface-container-low p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-on-surface">{algo} Checksum</span>
                  <button
                    type="button"
                    onClick={() => handleCopyHash(`file-${algo}`, val)}
                    disabled={!val}
                    className="inline-flex items-center gap-1 rounded-lg bg-surface-container-high px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-highest disabled:opacity-40"
                  >
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5 text-green-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="rounded-lg bg-surface-container-lowest p-2.5 font-mono text-xs break-all text-on-surface select-all">
                  {formatted || <span className="text-outline italic">Calculating...</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
