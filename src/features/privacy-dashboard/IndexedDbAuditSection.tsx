import React from 'react';
import { Database, Trash2 } from 'lucide-react';
import { IndexedDbAuditSummary } from './storageAuditLogic';

interface IndexedDbAuditSectionProps {
  indexedDb: IndexedDbAuditSummary;
  onPurgeScanner: () => void;
  onPurgeRestApi: () => void;
}

export const IndexedDbAuditSection: React.FC<IndexedDbAuditSectionProps> = ({
  indexedDb,
  onPurgeScanner,
  onPurgeRestApi,
}) => {
  const restTotal = indexedDb.apiCollections + indexedDb.apiEnvironments + indexedDb.apiHistory;

  return (
    <div className="space-y-2">
      <span className="flex items-center gap-1.5 text-xs font-semibold text-on-surface">
        <Database className="h-3.5 w-3.5 text-primary" />
        <span>IndexedDB Databases</span>
      </span>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface p-3">
          <div>
            <div className="text-xs font-medium text-on-surface">Document Scanner Scans</div>
            <div className="font-mono text-[11px] text-outline">
              {indexedDb.scannerDocuments} saved{' '}
              {indexedDb.scannerDocuments === 1 ? 'document' : 'documents'}
            </div>
          </div>
          <button
            type="button"
            disabled={indexedDb.scannerDocuments === 0}
            onClick={onPurgeScanner}
            aria-label="Purge Document Scanner Database"
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1 text-[11px] text-on-surface transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3 w-3" />
            <span>Purge</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface p-3">
          <div>
            <div className="text-xs font-medium text-on-surface">
              REST API Collections &amp; History
            </div>
            <div className="font-mono text-[11px] text-outline">
              {indexedDb.apiCollections} collections • {indexedDb.apiEnvironments} envs •{' '}
              {indexedDb.apiHistory} history
            </div>
          </div>
          <button
            type="button"
            disabled={restTotal === 0}
            onClick={onPurgeRestApi}
            aria-label="Purge REST API Database"
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1 text-[11px] text-on-surface transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3 w-3" />
            <span>Purge</span>
          </button>
        </div>
      </div>
    </div>
  );
};
