import React from 'react';
import { ListChecks } from 'lucide-react';
import type { RegexMatch } from './regexLogic';

interface RegexMatchDetailsProps {
  matches: RegexMatch[];
}

export const RegexMatchDetails: React.FC<RegexMatchDetailsProps> = ({ matches }) => {
  return (
    <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListChecks className="h-4 w-4 text-primary" />
          <h3 className="text-xs font-semibold text-outline uppercase">Match Details</h3>
        </div>
        <span className="font-mono text-xs text-outline">{matches.length} items</span>
      </div>

      {matches.length > 0 ? (
        <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
          {matches.map((m, idx) => (
            <div
              key={`${m.match}-${m.index}-${idx}`}
              className="flex flex-col justify-between gap-2 rounded-lg border border-outline-variant bg-surface p-2.5 text-xs sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-outline">#{idx + 1}</span>
                <span className="rounded bg-primary-container/10 px-1.5 py-0.5 font-mono font-semibold text-primary">
                  &quot;{m.match}&quot;
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px] text-outline">
                <span>Pos: {m.index}</span>
                <span>Len: {m.length}</span>
                {m.groups && (
                  <span className="text-on-surface">Groups: {JSON.stringify(m.groups)}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-6 text-center text-xs text-outline italic">
          No matches found in the current text string.
        </div>
      )}
    </div>
  );
};
