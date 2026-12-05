import React from 'react';
import { X, Columns2 } from 'lucide-react';
import { ToolDefinition } from '@/registry/types';
import { TOOL_SLUG_MAP } from '@/registry/tool-registry';
import { getAvailableSecondaryTools } from './splitViewLogic';

export interface SecondaryToolPaneProps {
  currentToolId: string;
  selectedSlug: string;
  onSelectSlug: (slug: string) => void;
  onClose: () => void;
}

export const SecondaryToolPane: React.FC<SecondaryToolPaneProps> = ({
  currentToolId,
  selectedSlug,
  onSelectSlug,
  onClose,
}) => {
  const availableTools = getAvailableSecondaryTools(currentToolId);
  const secondaryTool = TOOL_SLUG_MAP.get(selectedSlug) || availableTools[0];
  const Component = secondaryTool ? secondaryTool.component : null;

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-sm">
      {/* Pane Top Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-outline-variant bg-surface-container p-3">
        <div className="flex min-w-0 items-center gap-2">
          <Columns2 className="h-4 w-4 shrink-0 text-primary" />
          <span className="shrink-0 text-xs font-semibold text-outline">SPLIT PANE:</span>
          <select
            value={secondaryTool ? secondaryTool.slug : ''}
            onChange={(e) => onSelectSlug(e.target.value)}
            className="cursor-pointer truncate rounded-lg border border-outline-variant bg-surface-container-high px-2.5 py-1 text-xs font-medium text-on-surface"
          >
            {availableTools.map((t: ToolDefinition) => (
              <option key={t.id} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onClose}
          title="Close split pane"
          className="cursor-pointer rounded-lg p-1 text-outline hover:bg-surface-container-high hover:text-on-surface"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Pane Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {Component ? (
          <React.Suspense
            fallback={
              <div className="p-12 text-center text-xs text-outline">Loading secondary tool...</div>
            }
          >
            <Component />
          </React.Suspense>
        ) : (
          <div className="p-12 text-center text-xs text-outline">No secondary tool selected.</div>
        )}
      </div>
    </div>
  );
};
