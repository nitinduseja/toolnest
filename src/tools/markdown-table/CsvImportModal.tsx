import React, { useState } from 'react';

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (csvText: string) => void;
}

export const CsvImportModal: React.FC<CsvImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const [csvText, setCsvText] = useState<string>('');

  if (!isOpen) return null;

  const handleImport = () => {
    if (!csvText.trim()) return;
    onImport(csvText);
    setCsvText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg space-y-4 rounded-2xl border border-outline-variant bg-surface-container-low p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-outline-variant pb-2">
          <span className="text-sm font-bold text-on-surface">Import CSV / Delimited Data</span>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-outline hover:text-on-surface"
          >
            Cancel
          </button>
        </div>
        <textarea
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder="Paste comma or tab delimited rows here..."
          className="h-40 w-full rounded-xl border border-outline-variant bg-surface-container-lowest p-3 font-mono text-xs text-on-surface placeholder:text-outline focus:outline-none"
        />
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            className="rounded-lg bg-primary-container px-3.5 py-1.5 text-xs font-semibold text-on-primary-container transition-opacity hover:opacity-95"
          >
            Import to Grid
          </button>
        </div>
      </div>
    </div>
  );
};
