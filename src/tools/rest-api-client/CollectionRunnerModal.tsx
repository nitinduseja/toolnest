import React, { useState, useEffect, useCallback } from 'react';
import { Play, CheckCircle2, XCircle, Clock, X, RotateCcw, Loader2 } from 'lucide-react';
import { ApiRequest, Environment, CollectionRunReport, CollectionRunItemResult } from './types';
import { runCollectionSequence } from './collectionRunnerLogic';

export interface CollectionRunnerModalProps {
  isOpen: boolean;
  collectionName: string;
  requests: ApiRequest[];
  environment: Environment | null;
  onClose: () => void;
}

export const CollectionRunnerModal: React.FC<CollectionRunnerModalProps> = ({
  isOpen,
  collectionName,
  requests,
  environment,
  onClose,
}) => {
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedResults, setCompletedResults] = useState<CollectionRunItemResult[]>([]);
  const [report, setReport] = useState<CollectionRunReport | null>(null);

  const startRun = useCallback(async () => {
    if (requests.length === 0) return;
    setIsRunning(true);
    setCompletedResults([]);
    setReport(null);

    const finalReport = await runCollectionSequence(
      { collectionName, requests, env: environment },
      (itemResult) => {
        setCompletedResults((prev) => [...prev, itemResult]);
      }
    );

    setReport(finalReport);
    setIsRunning(false);
  }, [collectionName, requests, environment]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) void startRun();
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, startRun]);

  if (!isOpen) return null;

  const passedCount = completedResults.filter((r) => r.passed).length;
  const failedCount = completedResults.length - passedCount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant p-4">
          <div className="flex items-center gap-2">
            <Play className="h-5 w-5 text-primary" />
            <div>
              <span className="block text-sm font-semibold text-on-surface">
                Collection Runner: {collectionName}
              </span>
              <span className="text-[11px] text-outline">
                {requests.length} requests in sequence
                {environment ? ` • Env: ${environment.name}` : ''}
              </span>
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

        {/* Progress & Metrics */}
        <div className="space-y-3 border-b border-outline-variant/60 bg-surface-container-lowest/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-on-surface">
              {isRunning
                ? `Running (${completedResults.length} / ${requests.length})`
                : 'Execution Finished'}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1 font-semibold text-emerald-600">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{passedCount} Passed</span>
              </span>
              <span className="flex items-center gap-1 font-semibold text-red-600">
                <XCircle className="h-3.5 w-3.5" />
                <span>{failedCount} Failed</span>
              </span>
              {report && (
                <span className="flex items-center gap-1 text-outline">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{report.totalTimeMs} ms</span>
                </span>
              )}
            </div>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container">
            <div
              className={`h-full transition-all duration-300 ${failedCount > 0 ? 'bg-amber-500' : 'bg-primary'}`}
              style={{
                width: `${requests.length > 0 ? (completedResults.length / requests.length) * 100 : 0}%`,
              }}
            />
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {completedResults.map((item, idx) => (
            <div
              key={`${item.requestId}_${idx}`}
              className="flex flex-col items-start justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container p-3 text-xs sm:flex-row sm:items-center sm:gap-3"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                {item.passed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                )}
                <span className="shrink-0 font-mono text-[11px] font-bold text-primary">
                  {item.method}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-on-surface">{item.requestName}</p>
                  <p className="truncate font-mono text-[11px] text-outline">{item.url}</p>
                  {item.error && <p className="truncate text-[10px] text-red-500">{item.error}</p>}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                    item.status >= 200 && item.status < 300
                      ? 'bg-emerald-500/10 text-emerald-600'
                      : 'bg-red-500/10 text-red-600'
                  }`}
                >
                  {item.status || 'ERR'} {item.statusText}
                </span>
                <span className="font-mono text-[10px] text-outline">{item.timeMs}ms</span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-outline-variant bg-surface-container-lowest p-3">
          <span className="text-xs text-outline">
            {isRunning && (
              <span className="flex items-center gap-1.5 text-primary">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Executing requests...
              </span>
            )}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={startRun}
              disabled={isRunning}
              className="flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Run Again</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-on-primary hover:bg-primary/90"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
