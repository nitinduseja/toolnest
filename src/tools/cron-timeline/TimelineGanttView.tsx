import React, { useState } from 'react';
import { Clock, Info } from 'lucide-react';
import { CronJobItem, TimelineRun, ViewHorizon } from './types';

interface TimelineGanttViewProps {
  jobs: CronJobItem[];
  runs: TimelineRun[];
  horizon: ViewHorizon;
  rangeStart: Date;
  rangeEnd: Date;
}

export const TimelineGanttView: React.FC<TimelineGanttViewProps> = ({
  jobs,
  runs,
  horizon,
  rangeStart,
  rangeEnd,
}) => {
  const [activeTooltip, setActiveTooltip] = useState<TimelineRun | null>(null);

  const startMs = rangeStart.getTime();
  const totalMs = Math.max(1, rangeEnd.getTime() - startMs);
  const activeJobs = jobs.filter((j) => j.enabled);

  const hourMarkers =
    horizon === '24h'
      ? Array.from({ length: 25 }, (_, i) => `${String(i).padStart(2, '0')}:00`)
      : ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];

  return (
    <div className="overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-low p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-on-surface">
          <Clock className="h-4 w-4 text-primary" />
          Execution Timeline ({horizon === '24h' ? '24 Hours' : '7 Days'})
        </h3>
        <span className="text-[11px] text-on-surface-variant">
          Showing {runs.length} execution points across {activeJobs.length} active jobs
        </span>
      </div>

      <div className="relative min-w-[650px] overflow-x-auto rounded-lg border border-outline-variant bg-surface p-3">
        {/* Time Axis Labels */}
        <div className="mb-3 flex justify-between border-b border-outline-variant pb-2 font-mono text-[10px] text-outline">
          {hourMarkers.map((label, idx) => (
            <span key={idx} className="truncate">
              {idx % (horizon === '24h' ? 4 : 1) === 0 ? label : ''}
            </span>
          ))}
        </div>

        {/* Lanes for each job */}
        <div className="space-y-3">
          {activeJobs.map((job) => {
            const jobRuns = runs.filter((r) => r.jobId === job.id);
            return (
              <div key={job.id} className="group relative">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: job.color }}
                    />
                    <span className="font-medium text-on-surface">{job.name}</span>
                    <span className="font-mono text-[10px] text-outline">({job.expression})</span>
                  </div>
                  <span className="font-mono text-[10px] text-on-surface-variant">
                    {jobRuns.length} {jobRuns.length === 1 ? 'run' : 'runs'}
                  </span>
                </div>

                {/* Track Bar */}
                <div className="relative h-6 w-full overflow-visible rounded-md border border-outline-variant/60 bg-surface-container">
                  {/* Grid lines */}
                  <div className="pointer-events-none absolute inset-0 flex justify-between opacity-20">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div key={i} className="h-full border-r border-outline-variant" />
                    ))}
                  </div>

                  {/* Execution Markers */}
                  {jobRuns.map((run, rIdx) => {
                    const offsetPct = Math.min(
                      100,
                      Math.max(0, ((run.timestamp - startMs) / totalMs) * 100)
                    );
                    return (
                      <button
                        key={rIdx}
                        type="button"
                        onClick={() => setActiveTooltip(run)}
                        onMouseEnter={() => setActiveTooltip(run)}
                        style={{
                          left: `${offsetPct}%`,
                          backgroundColor: job.color,
                        }}
                        className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 border-surface shadow-sm transition-transform hover:scale-125 focus:outline-none"
                        title={`${run.jobName} at ${run.formattedTime} (${run.relativeTime})`}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Tooltip Drawer */}
        {activeTooltip && (
          <div className="mt-4 flex items-center justify-between rounded-lg border border-outline-variant bg-surface-container-high p-2.5 text-xs">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: activeTooltip.color }}
              />
              <span className="font-semibold text-on-surface">{activeTooltip.jobName}</span>
              <span className="text-on-surface-variant">•</span>
              <span className="font-mono font-medium text-primary">
                {activeTooltip.formattedDate} {activeTooltip.formattedTime}
              </span>
              <span className="rounded border border-outline-variant/40 bg-surface-container px-1.5 py-0.5 text-[10px] text-on-surface-variant">
                {activeTooltip.relativeTime}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTooltip(null)}
              className="px-2 py-0.5 text-xs text-on-surface-variant hover:text-on-surface"
            >
              Close
            </button>
          </div>
        )}

        {activeJobs.length === 0 && (
          <div className="py-8 text-center text-xs text-outline">
            <Info className="mx-auto mb-1 h-5 w-5 opacity-40" />
            No active jobs enabled. Enable or add a job above to visualize its timeline.
          </div>
        )}
      </div>
    </div>
  );
};
