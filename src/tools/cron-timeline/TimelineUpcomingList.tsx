import React from 'react';
import { Calendar, Clock } from 'lucide-react';
import { TimelineRun } from './types';

interface TimelineUpcomingListProps {
  runs: TimelineRun[];
  limit?: number;
}

export const TimelineUpcomingList: React.FC<TimelineUpcomingListProps> = ({ runs, limit = 20 }) => {
  const displayedRuns = runs.slice(0, limit);

  return (
    <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-on-surface">
          <Clock className="h-4 w-4 text-sky-500" />
          Upcoming Execution Stream ({displayedRuns.length})
        </h3>
        <span className="text-[11px] text-on-surface-variant">Chronological execution order</span>
      </div>

      {displayedRuns.length === 0 ? (
        <div className="py-8 text-center text-xs text-outline">
          No upcoming executions in the selected time range.
        </div>
      ) : (
        <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
          {displayedRuns.map((run, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between gap-2 rounded-lg border border-outline-variant bg-surface p-2.5 text-xs transition-colors hover:border-outline sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                  style={{ backgroundColor: run.color }}
                />
                <span className="font-semibold text-on-surface">{run.jobName}</span>
              </div>

              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span className="flex items-center gap-1 text-on-surface-variant">
                  <Calendar className="h-3 w-3 text-outline" />
                  {run.formattedDate}
                </span>
                <span className="flex items-center gap-1 font-bold text-primary">
                  <Clock className="h-3 w-3 text-primary" />
                  {run.formattedTime}
                </span>
                <span className="rounded border border-outline-variant/40 bg-surface-container px-2 py-0.5 font-sans text-[10px] text-amber-700 dark:text-amber-300">
                  {run.relativeTime}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
