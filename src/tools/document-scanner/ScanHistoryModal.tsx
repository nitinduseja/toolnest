import React, { useState, useEffect } from 'react';
import { History, X, Trash2, FolderOpen, Calendar, Layers } from 'lucide-react';
import { SavedScanDocument, listDocuments, deleteDocument } from './scannerDb';

export interface ScanHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDocument: (doc: SavedScanDocument) => void;
}

export const ScanHistoryModal: React.FC<ScanHistoryModalProps> = ({
  isOpen,
  onClose,
  onSelectDocument,
}) => {
  const [docs, setDocs] = useState<SavedScanDocument[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadList = async () => {
    setLoading(true);
    try {
      const list = await listDocuments();
      setDocs(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) void loadList();
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteDocument(id);
    setDocs((prev) => prev.filter((d) => d.id !== id));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant p-4">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-on-surface">Local Scan History</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* List Content */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {loading ? (
            <div className="p-8 text-center text-xs text-outline">Loading saved scans...</div>
          ) : docs.length === 0 ? (
            <div className="space-y-2 rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest p-10 text-center">
              <FolderOpen className="mx-auto h-8 w-8 text-outline" />
              <p className="text-xs font-semibold text-on-surface">No saved scan documents found</p>
              <p className="text-[11px] text-outline">
                Scanned documents are automatically saved to your browser&apos;s local IndexedDB.
              </p>
            </div>
          ) : (
            docs.map((doc) => (
              <div
                key={doc.id}
                onClick={() => {
                  onSelectDocument(doc);
                  onClose();
                }}
                className="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-3.5 transition-colors hover:border-primary/50"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {doc.pages[0]?.processedDataUrl ? (
                    <img
                      src={doc.pages[0].processedDataUrl}
                      alt="Thumbnail"
                      className="h-16 w-12 shrink-0 rounded border border-outline-variant/60 bg-white object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded bg-surface-container">
                      <Layers className="h-5 w-5 text-outline" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <h4 className="truncate text-xs font-semibold text-on-surface transition-colors group-hover:text-primary">
                      {doc.title || 'Untitled Document'}
                    </h4>
                    <div className="mt-1 flex items-center gap-3 text-[11px] text-outline">
                      <span className="flex items-center gap-1">
                        <Layers className="h-3 w-3 text-primary" />
                        {doc.pages.length} {doc.pages.length === 1 ? 'page' : 'pages'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(doc.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleDelete(doc.id, e)}
                  title="Delete from history"
                  className="shrink-0 rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-error"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
