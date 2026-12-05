import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Layers, Plus, Trash2, ArrowUpRight, Sparkles } from 'lucide-react';
import {
  WorkspaceSession,
  CURATED_WORKSPACES,
  getCustomWorkspaces,
  saveCustomWorkspace,
  deleteCustomWorkspace,
  buildWorkspacePath,
} from './workspaceLogic';
import { TOOL_SLUG_MAP } from '@/registry/tool-registry';

interface WorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentToolSlug?: string;
  currentSecondarySlug?: string;
  isSplit?: boolean;
}

export const WorkspaceModal: React.FC<WorkspaceModalProps> = ({
  isOpen,
  onClose,
  currentToolSlug,
  currentSecondarySlug,
  isSplit = false,
}) => {
  const navigate = useNavigate();
  const [customList, setCustomList] = useState<WorkspaceSession[]>(getCustomWorkspaces);
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  if (!isOpen) return null;

  const handleLaunch = (workspace: WorkspaceSession) => {
    const path = buildWorkspacePath(workspace);
    navigate(path);
    onClose();
  };

  const handleSaveCurrent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentToolSlug || !newName.trim()) return;

    const saved = saveCustomWorkspace({
      name: newName,
      description: newDesc,
      primaryToolSlug: currentToolSlug,
      secondaryToolSlug: isSplit ? currentSecondarySlug : undefined,
      isSplit,
    });

    setCustomList([saved, ...customList]);
    setIsCreating(false);
    setNewName('');
    setNewDesc('');
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteCustomWorkspace(id);
    setCustomList((prev) => prev.filter((w) => w.id !== id));
  };

  const getToolName = (slug?: string) => (slug ? TOOL_SLUG_MAP.get(slug)?.name || slug : '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs select-none">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant p-4">
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-primary/10 p-2 text-primary">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-on-surface">Multi-Tool Workspaces</h2>
              <p className="text-[11px] text-outline">
                Curated dual-pane suites and saved customized developer workflows.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          {/* Save Current Session Form */}
          {currentToolSlug && (
            <div className="rounded-xl border border-outline-variant/60 bg-surface-container p-3.5">
              {!isCreating ? (
                <div className="flex items-center justify-between">
                  <div className="text-xs">
                    <span className="font-semibold text-on-surface">Current Active Layout: </span>
                    <span className="font-mono text-primary">{getToolName(currentToolSlug)}</span>
                    {isSplit && currentSecondarySlug && (
                      <span className="text-outline">
                        {' '}
                        +{' '}
                        <span className="font-mono text-primary">
                          {getToolName(currentSecondarySlug)}
                        </span>{' '}
                        (Split View)
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreating(true);
                      setNewName(
                        `${getToolName(currentToolSlug)}${isSplit ? ` & ${getToolName(currentSecondarySlug)}` : ''} Workspace`
                      );
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-xs transition-opacity hover:opacity-95"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Save Layout</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSaveCurrent} className="space-y-3">
                  <div className="text-xs font-semibold text-on-surface">
                    Save Current Session as Preset
                  </div>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Workspace Name (e.g. My API Testing Suite)"
                    className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
                    required
                  />
                  <input
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Brief description (optional)"
                    className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="rounded-lg px-2.5 py-1 text-xs text-outline hover:text-on-surface"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-on-primary shadow-xs hover:opacity-95"
                    >
                      Save Workspace
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* User Custom Workspaces */}
          {customList.length > 0 && (
            <div className="space-y-2">
              <div className="px-1 text-xs font-bold tracking-wider text-outline uppercase">
                Your Saved Workspaces ({customList.length})
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {customList.map((ws) => (
                  <div
                    key={ws.id}
                    onClick={() => handleLaunch(ws)}
                    className="group flex cursor-pointer flex-col justify-between rounded-xl border border-outline-variant/60 bg-surface-container p-3 transition-all hover:border-primary/50"
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-on-surface transition-colors group-hover:text-primary">
                          {ws.name}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleDelete(ws.id, e)}
                          title="Delete workspace"
                          className="rounded p-1 text-outline transition-colors hover:bg-surface-container-high hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="line-clamp-1 text-[11px] text-outline">{ws.description}</p>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between border-t border-outline-variant/30 pt-2 font-mono text-[10px] text-outline">
                      <span>
                        {getToolName(ws.primaryToolSlug)} + {getToolName(ws.secondaryToolSlug)}
                      </span>
                      <ArrowUpRight className="h-3 w-3 text-primary transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Curated Presets */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 px-1 text-xs font-bold tracking-wider text-outline uppercase">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Curated Presets ({CURATED_WORKSPACES.length})</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {CURATED_WORKSPACES.map((ws) => (
                <div
                  key={ws.id}
                  onClick={() => handleLaunch(ws)}
                  className="group flex cursor-pointer flex-col justify-between rounded-xl border border-outline-variant/60 bg-surface p-3 transition-all hover:border-primary/50 hover:bg-surface-container"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-on-surface transition-colors group-hover:text-primary">
                        {ws.name}
                      </span>
                      <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[9px] font-semibold text-primary">
                        PRESET
                      </span>
                    </div>
                    <p className="line-clamp-2 text-[11px] leading-relaxed text-outline">
                      {ws.description}
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between border-t border-outline-variant/30 pt-2 font-mono text-[10px] text-outline">
                    <span>
                      {getToolName(ws.primaryToolSlug)} + {getToolName(ws.secondaryToolSlug)}
                    </span>
                    <ArrowUpRight className="h-3 w-3 text-primary transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
