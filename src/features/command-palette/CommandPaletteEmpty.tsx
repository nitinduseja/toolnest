import React from 'react';
import { Command } from 'cmdk';
import { Search, Sparkles } from 'lucide-react';

interface CommandPaletteEmptyProps {
  search: string;
  onClearSearch: () => void;
}

export const CommandPaletteEmpty: React.FC<CommandPaletteEmptyProps> = ({
  search,
  onClearSearch,
}) => {
  return (
    <Command.Empty className="space-y-4 px-6 py-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-outline-variant/60 bg-surface-container-high text-outline">
        <Search className="h-5 w-5" />
      </div>

      <div className="mx-auto max-w-sm space-y-1.5">
        <h3 className="text-sm font-semibold text-on-surface">
          No results found for &ldquo;{search}&rdquo;
        </h3>
        <p className="text-xs leading-relaxed text-on-surface-variant">
          Try searching by tool name (e.g., &ldquo;JSON&rdquo;, &ldquo;Regex&rdquo;,
          &ldquo;cURL&rdquo;), or search by keywords like &ldquo;format&rdquo; or
          &ldquo;convert&rdquo;.
        </p>
      </div>

      <div className="flex items-center justify-center gap-2 pt-2">
        <button
          type="button"
          tabIndex={-1}
          onClick={onClearSearch}
          className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant/70 bg-surface-container px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
        >
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span>Clear search & view all</span>
        </button>
      </div>
    </Command.Empty>
  );
};
