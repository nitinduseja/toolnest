import React, { useState } from 'react';
import { Copy, Check, GitCommit, FileCode } from 'lucide-react';
import { DiffEntry, DiffSummary } from './types';
import { generateJsonPatch } from './diffLogic';
import { copyToClipboard } from '@/lib/clipboard';

interface DiffResultsViewProps {
  entries: DiffEntry[];
  summary: DiffSummary;
}

export const DiffResultsView: React.FC<DiffResultsViewProps> = ({ entries, summary }) => {
  const [showPatch, setShowPatch] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const jsonPatch = JSON.stringify(generateJsonPatch(entries), null, 2);

  const handleCopyPatch = async () => {
    const ok = await copyToClipboard(jsonPatch);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-outline-variant bg-surface-container-low p-8 text-center">
        <GitCommit className="mx-auto mb-2 h-8 w-8 text-emerald-500 opacity-80" />
        <p className="text-sm font-semibold text-on-surface">No Structural Differences Found</p>
        <p className="mt-1 text-xs text-outline">
          Both data structures are semantically identical.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant bg-surface-container-low p-4">
      {/* Header & Badges */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <GitCommit className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-bold text-on-surface">
            Structural Changes ({summary.total})
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600">
            +{summary.added} Added
          </span>
          <span className="rounded-full bg-red-500/10 px-2.5 py-0.5 text-[11px] font-bold text-red-600">
            -{summary.removed} Removed
          </span>
          <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-600">
            ~{summary.replaced} Modified
          </span>
          <button
            type="button"
            onClick={() => setShowPatch(!showPatch)}
            className="ml-1 flex cursor-pointer items-center gap-1 rounded-lg border border-outline-variant bg-surface px-2.5 py-1 text-xs font-semibold text-on-surface hover:bg-surface-container"
          >
            <FileCode className="h-3.5 w-3.5 text-primary" />
            <span>{showPatch ? 'Show Diff List' : 'RFC 6902 Patch'}</span>
          </button>
        </div>
      </div>

      {/* JSON Patch view */}
      {showPatch ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-outline">RFC 6902 JSON Patch</span>
            <button
              type="button"
              onClick={handleCopyPatch}
              className="flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline"
            >
              {copied ? (
                <Check className="h-3 w-3 text-emerald-500" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              <span>{copied ? 'Copied' : 'Copy Patch'}</span>
            </button>
          </div>
          <pre className="max-h-64 overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-3.5 font-mono text-xs text-on-surface">
            <code>{jsonPatch}</code>
          </pre>
        </div>
      ) : (
        /* Structural entries table */
        <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-outline-variant bg-surface-container-high/60 font-medium text-outline">
              <tr>
                <th className="px-3 py-2">Path</th>
                <th className="px-3 py-2">Action</th>
                <th className="px-3 py-2">Original (Left)</th>
                <th className="px-3 py-2">Modified (Right)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40 font-mono text-[11px]">
              {entries.map((entry, idx) => {
                const badgeColor =
                  entry.op === 'add'
                    ? 'bg-emerald-500/10 text-emerald-600'
                    : entry.op === 'remove'
                      ? 'bg-red-500/10 text-red-600'
                      : 'bg-amber-500/10 text-amber-600';

                return (
                  <tr key={idx} className="transition-colors hover:bg-surface-container/30">
                    <td className="px-3 py-2 font-semibold text-primary">{entry.path}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${badgeColor}`}
                      >
                        {entry.op}
                      </span>
                    </td>
                    <td className="max-w-xs truncate px-3 py-2 text-red-600/80">
                      {entry.oldValue !== undefined ? JSON.stringify(entry.oldValue) : '-'}
                    </td>
                    <td className="max-w-xs truncate px-3 py-2 text-emerald-600/90">
                      {entry.newValue !== undefined ? JSON.stringify(entry.newValue) : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
