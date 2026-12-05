import React from 'react';
import { ShieldCheck, CornerDownLeft } from 'lucide-react';

export const CommandPaletteFooter: React.FC = () => {
  return (
    <div className="flex items-center justify-between border-t border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-[11px] text-outline select-none sm:px-6 dark:bg-surface-container-lowest">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1">
          <kbd className="rounded border border-outline-variant/60 bg-surface-container px-1.5 py-0.5 font-mono text-[10px] text-on-surface-variant">
            ↑
          </kbd>
          <kbd className="rounded border border-outline-variant/60 bg-surface-container px-1.5 py-0.5 font-mono text-[10px] text-on-surface-variant">
            ↓
          </kbd>
          <span className="ml-0.5 hidden sm:inline">Navigate</span>
        </span>

        <span className="flex items-center gap-1">
          <kbd className="rounded border border-outline-variant/60 bg-surface-container px-1.5 py-0.5 font-mono text-[10px] text-on-surface-variant">
            <CornerDownLeft className="h-2.5 w-2.5" />
          </kbd>
          <span className="ml-0.5 hidden sm:inline">Select</span>
        </span>

        <span className="flex items-center gap-1">
          <kbd className="rounded border border-outline-variant/60 bg-surface-container px-1.5 py-0.5 font-mono text-[10px] text-on-surface-variant">
            Esc
          </kbd>
          <span className="ml-0.5 hidden sm:inline">Close</span>
        </span>
      </div>

      <div className="flex items-center gap-1.5 font-mono text-[10px] text-on-surface-variant">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
        <span className="hidden sm:inline">100% In-Browser Engine</span>
      </div>
    </div>
  );
};
