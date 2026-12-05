import React, { useState } from 'react';
import { Upload, X, Terminal, FileCode } from 'lucide-react';
import { autoImportContent } from './collectionImportLogic';
import { ApiRequest } from './types';

export interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSingle: (reqUpdates: Partial<ApiRequest>) => void;
  onImportCollection: (requests: ApiRequest[]) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onImportSingle,
  onImportCollection,
}) => {
  const [rawText, setRawText] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleImport = () => {
    try {
      setErrorMsg(null);
      if (!rawText.trim()) return;
      const res = autoImportContent(rawText);

      if (res.collection && res.collection.length > 0) {
        onImportCollection(res.collection);
        setRawText('');
        onClose();
        return;
      }

      if (res.single && res.single.url) {
        onImportSingle(res.single);
        setRawText('');
        onClose();
        return;
      }

      setErrorMsg('Could not detect a valid URL, Postman Collection, or OpenAPI specification.');
    } catch {
      setErrorMsg('Failed to parse input.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant p-4">
          <div className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-on-surface">
              Import cURL, Postman, or OpenAPI
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-3 p-4">
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-outline">
            <span className="flex items-center gap-1">
              <Terminal className="h-3.5 w-3.5 text-primary" />
              <span>cURL Command</span>
            </span>
            <span className="flex items-center gap-1">
              <FileCode className="h-3.5 w-3.5 text-blue-500" />
              <span>Postman Collection v2</span>
            </span>
            <span className="flex items-center gap-1">
              <FileCode className="h-3.5 w-3.5 text-emerald-500" />
              <span>OpenAPI / Swagger JSON</span>
            </span>
          </div>

          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={8}
            placeholder={`Paste cURL command or Postman/OpenAPI JSON:\n\ncurl -X POST "https://api.example.com/v1/users" \\\n  -H "Content-Type: application/json" \\\n  -d '{"name": "Alice"}'`}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest p-3 font-mono text-xs text-on-surface focus:outline-hidden"
          />
          {errorMsg && <p className="text-xs font-semibold text-red-500">{errorMsg}</p>}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-outline-variant bg-surface-container-lowest p-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={!rawText.trim()}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow-xs hover:bg-primary/90 disabled:opacity-40"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Parse & Import</span>
          </button>
        </div>
      </div>
    </div>
  );
};
