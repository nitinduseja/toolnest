import React, { useState, useMemo } from 'react';
import {
  BookmarkPlus,
  Play,
  Download,
  Trash2,
  Edit2,
  Copy,
  ChevronDown,
  ChevronRight,
  Search,
  Folder,
} from 'lucide-react';
import { ApiRequest } from './types';
import { groupRequestsByCollection } from './collectionGroupLogic';

export interface CollectionsListProps {
  collections: ApiRequest[];
  currentRequest: ApiRequest;
  onSelectRequest: (req: ApiRequest) => void;
  onSaveToCollection: (collectionName: string, requestName: string) => void;
  onDeleteRequest: (id: string) => void;
  onDeleteCollection: (collectionName: string) => void;
  onRenameCollection: (oldName: string, newName: string) => void;
  onDuplicateRequest: (req: ApiRequest) => void;
  onRunCollection: (collectionName: string, requests: ApiRequest[]) => void;
  onExportCollection: (collectionName: string, requests: ApiRequest[]) => void;
  onExportAll: () => void;
}

export const CollectionsList: React.FC<CollectionsListProps> = ({
  collections,
  currentRequest,
  onSelectRequest,
  onSaveToCollection,
  onDeleteRequest,
  onDeleteCollection,
  onRenameCollection,
  onDuplicateRequest,
  onRunCollection,
  onExportCollection,
  onExportAll,
}) => {
  const [search, setSearch] = useState<string>('');
  const [collectionName, setCollectionName] = useState<string>('Default Collection');
  const [requestName, setRequestName] = useState<string>('');
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});

  const groups = useMemo(() => groupRequestsByCollection(collections), [collections]);

  const existingCollectionNames = useMemo(
    () => Array.from(new Set(groups.map((g) => g.name))),
    [groups]
  );

  const toggleFolder = (name: string) => {
    setExpandedFolders((prev) => ({ ...prev, [name]: prev[name] === false }));
  };

  const handleSave = () => {
    if (!requestName.trim() || !currentRequest.url.trim()) return;
    onSaveToCollection(collectionName.trim() || 'Default Collection', requestName.trim());
    setRequestName('');
  };

  const filteredGroups = useMemo(() => {
    if (!search.trim()) return groups;
    const term = search.toLowerCase();
    return groups
      .map((g) => ({
        ...g,
        requests: g.requests.filter(
          (r) =>
            r.name?.toLowerCase().includes(term) ||
            r.url.toLowerCase().includes(term) ||
            r.method.toLowerCase().includes(term) ||
            g.name.toLowerCase().includes(term)
        ),
      }))
      .filter((g) => g.requests.length > 0);
  }, [groups, search]);

  return (
    <div className="space-y-4">
      {/* Save current request */}
      <div className="space-y-2 rounded-xl border border-outline-variant bg-surface-container p-3">
        <span className="text-xs font-semibold text-outline">Save Current Request</span>
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              list="existing-collections"
              value={collectionName}
              onChange={(e) => setCollectionName(e.target.value)}
              placeholder="Collection / Folder name"
              className="flex-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-xs text-on-surface focus:outline-hidden"
            />
            <datalist id="existing-collections">
              {existingCollectionNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={requestName}
              onChange={(e) => setRequestName(e.target.value)}
              placeholder="Request name (e.g. Get User Profile)"
              className="flex-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-xs text-on-surface focus:outline-hidden"
            />
            <button
              type="button"
              onClick={handleSave}
              disabled={!requestName.trim() || !currentRequest.url.trim()}
              className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary disabled:opacity-40"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              <span>Save</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search and Export All */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute top-2.5 left-2.5 h-3.5 w-3.5 text-outline" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search collections & endpoints..."
            className="w-full rounded-lg border border-outline-variant bg-surface-container py-1.5 pr-2.5 pl-8 text-xs text-on-surface focus:outline-hidden"
          />
        </div>
        {collections.length > 0 && (
          <button
            type="button"
            onClick={onExportAll}
            title="Export all collections as Postman JSON"
            className="flex items-center gap-1 rounded-lg border border-outline-variant bg-surface-container p-1.5 text-xs text-on-surface hover:bg-surface-container-high"
          >
            <Download className="h-3.5 w-3.5 text-primary" />
            <span>All</span>
          </button>
        )}
      </div>

      {/* Groups List */}
      {filteredGroups.length === 0 ? (
        <p className="py-4 text-center text-xs text-outline italic">
          {search ? 'No matching requests found.' : 'No saved collections yet.'}
        </p>
      ) : (
        <div className="space-y-3">
          {filteredGroups.map((group) => {
            const isExpanded = expandedFolders[group.name] !== false; // default open
            return (
              <div
                key={group.name}
                className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container"
              >
                {/* Folder Header */}
                <div className="flex items-center justify-between gap-2 bg-surface-container-high p-2.5">
                  <button
                    type="button"
                    onClick={() => toggleFolder(group.name)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-outline" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-outline" />
                    )}
                    <Folder className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate text-xs font-semibold text-on-surface">
                      {group.name}
                    </span>
                    <span className="rounded-full bg-surface-container-lowest px-1.5 py-0.5 font-mono text-[10px] text-outline">
                      {group.requests.length}
                    </span>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onRunCollection(group.name, group.requests)}
                      title="Run Collection (Automated sequence)"
                      className="rounded p-1 text-primary hover:bg-surface-container"
                    >
                      <Play className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onExportCollection(group.name, group.requests)}
                      title="Export collection as Postman v2.1 JSON"
                      className="rounded p-1 text-outline hover:bg-surface-container hover:text-on-surface"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const newName = prompt('Enter new collection name:', group.name);
                        if (newName && newName.trim() && newName.trim() !== group.name) {
                          onRenameCollection(group.name, newName.trim());
                        }
                      }}
                      title="Rename collection"
                      className="rounded p-1 text-outline hover:bg-surface-container hover:text-on-surface"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete collection "${group.name}" and all its requests?`)) {
                          onDeleteCollection(group.name);
                        }
                      }}
                      title="Delete collection"
                      className="rounded p-1 text-outline hover:bg-surface-container hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Folder Requests */}
                {isExpanded && (
                  <div className="space-y-1.5 p-2">
                    {group.requests.map((req) => (
                      <div
                        key={req.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-outline-variant/60 bg-surface-container-low p-2 transition-colors hover:bg-surface-container-lowest"
                      >
                        <div
                          onClick={() => onSelectRequest(req)}
                          className="min-w-0 flex-1 cursor-pointer space-y-0.5"
                        >
                          <span className="block truncate text-xs font-medium text-on-surface">
                            {req.name || 'Untitled'}
                          </span>
                          <p className="truncate font-mono text-[11px] text-outline">
                            <span className="mr-1 font-bold text-primary">{req.method}</span>
                            {req.url}
                          </p>
                        </div>

                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => onDuplicateRequest(req)}
                            title="Duplicate request"
                            className="rounded p-1 text-outline hover:bg-surface-container hover:text-on-surface"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRequest(req.id)}
                            title="Delete request"
                            className="rounded p-1 text-outline hover:bg-surface-container hover:text-red-500"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
