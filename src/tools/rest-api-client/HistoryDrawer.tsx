import React, { useState, useMemo } from 'react';
import { X, Trash2, Bookmark, Clock, ArrowRight, Search } from 'lucide-react';
import { HistoryItem, ApiRequest } from './types';
import { CollectionsList } from './CollectionsList';

export interface HistoryDrawerProps {
  isOpen: boolean;
  history: HistoryItem[];
  collections: ApiRequest[];
  currentRequest: ApiRequest;
  onClose: () => void;
  onSelectRequest: (req: ApiRequest) => void;
  onClearHistory: () => void;
  onSaveToCollection: (collectionName: string, requestName: string) => void;
  onDeleteFromCollection: (id: string) => void;
  onDeleteCollection: (collectionName: string) => void;
  onRenameCollection: (oldName: string, newName: string) => void;
  onDuplicateRequest: (req: ApiRequest) => void;
  onRunCollection: (collectionName: string, requests: ApiRequest[]) => void;
  onExportCollection: (collectionName: string, requests: ApiRequest[]) => void;
  onExportAll: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  history,
  collections,
  currentRequest,
  onClose,
  onSelectRequest,
  onClearHistory,
  onSaveToCollection,
  onDeleteFromCollection,
  onDeleteCollection,
  onRenameCollection,
  onDuplicateRequest,
  onRunCollection,
  onExportCollection,
  onExportAll,
}) => {
  const [tab, setTab] = useState<'history' | 'collections'>('history');
  const [historySearch, setHistorySearch] = useState<string>('');

  const filteredHistory = useMemo(() => {
    if (!historySearch.trim()) return history;
    const term = historySearch.toLowerCase();
    return history.filter(
      (h) =>
        h.request.url.toLowerCase().includes(term) ||
        h.request.method.toLowerCase().includes(term) ||
        (h.request.name && h.request.name.toLowerCase().includes(term))
    );
  }, [history, historySearch]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col overflow-hidden border-l border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant p-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('history')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tab === 'history'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface hover:bg-surface-container'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>History ({history.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('collections')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tab === 'collections'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface hover:bg-surface-container'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>Collections ({collections.length})</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {tab === 'history' && (
            <>
              <div className="relative">
                <Search className="absolute top-2.5 left-2.5 h-3.5 w-3.5 text-outline" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Filter history..."
                  className="w-full rounded-lg border border-outline-variant bg-surface-container py-1.5 pr-2.5 pl-8 text-xs text-on-surface focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-between border-b border-outline-variant/40 pb-1 text-xs text-outline">
                <span>RECENT REQUESTS</span>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="flex cursor-pointer items-center gap-1 text-[11px] text-red-500 hover:underline"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Clear All</span>
                  </button>
                )}
              </div>

              {filteredHistory.length === 0 ? (
                <p className="py-4 text-center text-xs text-outline italic">
                  {historySearch ? 'No matching history found.' : 'No history recorded yet.'}
                </p>
              ) : (
                <div className="space-y-2">
                  {filteredHistory.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        onSelectRequest(item.request);
                        onClose();
                      }}
                      className="group cursor-pointer space-y-1.5 rounded-xl border border-outline-variant bg-surface-container p-3 transition-colors hover:bg-surface-container-high"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-bold text-primary">
                          {item.request.method}
                        </span>
                        <span className="text-[10px] text-outline">
                          {new Date(item.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="truncate font-mono text-xs text-on-surface">
                        {item.request.url}
                      </p>
                      <div className="flex items-center justify-end text-[11px] text-primary transition-transform group-hover:translate-x-0.5">
                        <span>Load request</span>
                        <ArrowRight className="ml-0.5 h-3 w-3" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'collections' && (
            <CollectionsList
              collections={collections}
              currentRequest={currentRequest}
              onSelectRequest={(req) => {
                onSelectRequest(req);
                onClose();
              }}
              onSaveToCollection={onSaveToCollection}
              onDeleteRequest={onDeleteFromCollection}
              onDeleteCollection={onDeleteCollection}
              onRenameCollection={onRenameCollection}
              onDuplicateRequest={onDuplicateRequest}
              onRunCollection={onRunCollection}
              onExportCollection={onExportCollection}
              onExportAll={onExportAll}
            />
          )}
        </div>
      </div>
    </div>
  );
};
