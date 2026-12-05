import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { CronJobItem } from './types';
import { parseCrontabInput } from './timelineLogic';

interface ImportCrontabModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (jobs: Omit<CronJobItem, 'id'>[]) => void;
}

export const ImportCrontabModal: React.FC<ImportCrontabModalProps> = ({
  isOpen,
  onClose,
  onImport,
}) => {
  const [content, setContent] = useState('');

  if (!isOpen) return null;

  const handleImportSubmit = () => {
    const jobs = parseCrontabInput(content);
    if (jobs.length > 0) {
      onImport(jobs);
      setContent('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg space-y-4 rounded-2xl border border-outline-variant bg-surface p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Upload className="h-4 w-4 text-sky-500" />
            <h3 className="text-sm font-semibold text-on-surface">Import Crontab</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-on-surface-variant hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-on-surface-variant">
          Paste the output of <code className="font-mono text-primary">crontab -l</code> or any
          standard crontab file below. Lines starting with{' '}
          <code className="font-mono text-outline">#</code> will be used as job titles.
        </p>

        <textarea
          rows={7}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={`# Nightly DB Backup\n0 2 * * * /usr/local/bin/backup-db\n\n# Hourly Health Ping\n0 * * * * curl -s https://api.site.com/health`}
          className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest p-3 font-mono text-xs text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
        />

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs text-on-surface-variant hover:text-on-surface"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImportSubmit}
            disabled={!content.trim()}
            className="rounded-lg bg-primary px-4 py-1.5 text-xs font-medium text-on-primary transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            Import Jobs
          </button>
        </div>
      </div>
    </div>
  );
};
