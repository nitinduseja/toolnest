import React from 'react';
import { Command } from 'cmdk';
import { Search, X } from 'lucide-react';

interface CommandPaletteHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  onClear: () => void;
  onClose: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

export const CommandPaletteHeader: React.FC<CommandPaletteHeaderProps> = ({
  search,
  onSearchChange,
  onClear,
  onClose,
  inputRef,
}) => {
  return (
    <div className="relative flex h-16 items-center border-b border-outline-variant/60 bg-surface px-4 backdrop-blur-md sm:px-6 dark:bg-surface-container-lowest">
      <div className="pointer-events-none mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Search className="h-4 w-4" />
      </div>

      <Command.Input
        ref={inputRef}
        value={search}
        onValueChange={onSearchChange}
        placeholder="Type to search..."
        className="w-full bg-transparent text-sm font-medium text-on-surface outline-none placeholder:text-outline/70 sm:text-base"
        autoFocus
      />

      <div className="ml-3 flex shrink-0 items-center gap-2">
        {search && (
          <button
            type="button"
            tabIndex={-1}
            onClick={onClear}
            className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
            aria-label="Clear search query"
            title="Clear query"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <kbd className="hidden rounded-md border border-outline-variant/70 bg-surface-container px-2 py-0.5 font-mono text-[10px] text-outline shadow-2xs sm:inline-block">
          ESC
        </kbd>

        <button
          type="button"
          tabIndex={-1}
          onClick={onClose}
          aria-label="Close command palette"
          className="rounded-lg px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-surface-container sm:hidden"
        >
          Done
        </button>
      </div>
    </div>
  );
};
