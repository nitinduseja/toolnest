import React from 'react';
import { Link } from 'react-router-dom';
import { History, Trash2, ArrowRight } from 'lucide-react';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { ToolCard } from '@/components/molecules/ToolCard';
import { useRecentTools } from '@/features/recent-tools/useRecentTools';

export const RecentPage: React.FC = () => {
  const { recentToolIds, removeRecentTool, clearRecentTools } = useRecentTools();

  // Preserves recent order
  const recentTools = recentToolIds
    .map((id) => ALL_TOOLS.find((t) => t.id === id))
    .filter((t): t is (typeof ALL_TOOLS)[0] => Boolean(t));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-on-surface">Recent History</h1>
          </div>
          <p className="text-xs text-on-surface-variant sm:text-sm">
            Recently opened tools during your sessions. Stored strictly in local browser memory.
          </p>
        </div>

        {recentTools.length > 0 && (
          <button
            type="button"
            onClick={clearRecentTools}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-outline-variant px-3 py-1.5 text-xs text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-red-500 sm:self-center"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {recentTools.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {recentTools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              onRemove={() => removeRecentTool(tool.id)}
              removeLabel={`Remove ${tool.name} from history`}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest/50 py-20 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-high text-outline">
            <History className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-semibold text-on-surface">No recent tools visited</h3>
          <p className="mx-auto max-w-sm text-xs text-on-surface-variant">
            Your recently used tools will automatically appear here as you navigate the toolbox.
          </p>
          <div className="pt-2">
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-3 py-1.5 text-xs font-semibold text-on-primary-container transition-opacity hover:opacity-95"
            >
              <span>Browse Catalog</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
