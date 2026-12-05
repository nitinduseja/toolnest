import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle2, CircleOff, AlertCircle } from 'lucide-react';
import { CronJobItem } from './types';
import { parseCron } from './cronEngine';
import { JOB_COLORS } from './presets';

interface TimelineJobsManagerProps {
  jobs: CronJobItem[];
  onToggleJob: (id: string) => void;
  onUpdateJob: (id: string, updates: Partial<CronJobItem>) => void;
  onDeleteJob: (id: string) => void;
  onAddJob: (job: Omit<CronJobItem, 'id'>) => void;
}

export const TimelineJobsManager: React.FC<TimelineJobsManagerProps> = ({
  jobs,
  onToggleJob,
  onUpdateJob,
  onDeleteJob,
  onAddJob,
}) => {
  const [newName, setNewName] = useState('');
  const [newExpr, setNewExpr] = useState('0 0 * * *');
  const [newCmd, setNewCmd] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseCron(newExpr);
    if (!parsed.valid || !newName.trim()) return;

    const nextColor = JOB_COLORS[jobs.length % JOB_COLORS.length];
    onAddJob({
      name: newName.trim(),
      expression: newExpr.trim(),
      color: nextColor,
      enabled: true,
      command: newCmd.trim() || undefined,
    });

    setNewName('');
    setNewExpr('0 0 * * *');
    setNewCmd('');
    setIsAdding(false);
  };

  return (
    <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-on-surface">Scheduled Jobs ({jobs.length})</h3>
        <button
          type="button"
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-on-primary transition-colors hover:bg-primary/90"
        >
          <Plus className="h-3.5 w-3.5" /> Add Job
        </button>
      </div>

      {isAdding && (
        <form
          onSubmit={handleCreate}
          className="mb-4 space-y-3 rounded-xl border border-primary/30 bg-surface p-3"
        >
          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
            <div>
              <label
                htmlFor="new-job-name"
                className="mb-1 block text-[11px] font-medium text-on-surface-variant"
              >
                Job Name
              </label>
              <input
                id="new-job-name"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Daily Data Sync"
                className="w-full rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1.5 text-xs text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="new-job-cron"
                className="mb-1 block text-[11px] font-medium text-on-surface-variant"
              >
                Cron Expression (5-part)
              </label>
              <input
                id="new-job-cron"
                type="text"
                required
                value={newExpr}
                onChange={(e) => setNewExpr(e.target.value)}
                placeholder="0 0 * * *"
                className="w-full rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1.5 font-mono text-xs text-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="new-job-cmd"
                className="mb-1 block text-[11px] font-medium text-on-surface-variant"
              >
                Command / Script (Optional)
              </label>
              <input
                id="new-job-cmd"
                type="text"
                value={newCmd}
                onChange={(e) => setNewCmd(e.target.value)}
                placeholder="/usr/bin/python task.py"
                className="w-full rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1.5 font-mono text-xs text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-2.5 py-1 text-xs text-on-surface-variant hover:text-on-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-primary px-3 py-1 text-xs font-medium text-on-primary hover:bg-primary/90"
            >
              Save Job
            </button>
          </div>
        </form>
      )}

      <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
        {jobs.map((job) => {
          const parsed = parseCron(job.expression);
          return (
            <div
              key={job.id}
              className={`flex flex-col justify-between gap-2 rounded-lg border p-2.5 transition-all sm:flex-row sm:items-center ${
                job.enabled
                  ? 'border-outline-variant/60 bg-surface'
                  : 'border-outline-variant/40 bg-surface-container-low/50 opacity-60'
              }`}
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onToggleJob(job.id)}
                  title={job.enabled ? 'Disable Job' : 'Enable Job'}
                  className="text-on-surface-variant transition-colors hover:text-on-surface"
                >
                  {job.enabled ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <CircleOff className="h-4 w-4 text-outline" />
                  )}
                </button>
                <div
                  className="h-3 w-3 flex-shrink-0 rounded-full"
                  style={{ backgroundColor: job.color }}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-on-surface">{job.name}</span>
                    <span className="rounded border border-outline-variant bg-surface-container px-1.5 py-0.5 font-mono text-[10px] text-primary">
                      {job.expression}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 text-[11px] text-on-surface-variant">
                    {parsed.valid ? (
                      parsed.humanDescription
                    ) : (
                      <span className="flex items-center gap-0.5 text-rose-500">
                        <AlertCircle className="h-3 w-3" /> Invalid cron expression
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pl-7 sm:pl-0">
                <input
                  type="color"
                  value={job.color}
                  onChange={(e) => onUpdateJob(job.id, { color: e.target.value })}
                  title="Change Job Color"
                  className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <button
                  type="button"
                  onClick={() => onDeleteJob(job.id)}
                  title="Remove Job"
                  className="p-1 text-on-surface-variant transition-colors hover:text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
