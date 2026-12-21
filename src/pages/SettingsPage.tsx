import React, { useState, useRef } from 'react';
import {
  Sun,
  Moon,
  Monitor,
  Shield,
  Trash2,
  CheckCircle2,
  Download,
  Upload,
  AlertTriangle,
} from 'lucide-react';
import { useTheme } from '@/features/theme/useTheme';
import { ThemePreference } from '@/features/theme/themeContext';
import { useFavorites } from '@/features/favorites/useFavorites';
import { useRecentTools } from '@/features/recent-tools/useRecentTools';
import { GithubIcon } from '@/components/atoms/GithubIcon';
import { downloadFile } from '@/lib/downloads';
import {
  createUniversalBackupPayload,
  restoreUniversalBackup,
} from '@/lib/backup/workspaceBackupLogic';
import { PrivacyStorageDashboard } from '@/features/privacy-dashboard/PrivacyStorageDashboard';
import { PwaOfflineSection } from '@/components/molecules/PwaOfflineSection';

export const SettingsPage: React.FC = () => {
  const { preference, setPreference } = useTheme();
  const { favorites, clearFavorites, setFavoritesList } = useFavorites();
  const { recentToolIds, clearRecentTools } = useRecentTools();
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleClearAllStorage = () => {
    if (window.confirm('Reset all Toolnest preferences and local history?')) {
      clearRecentTools();
      clearFavorites();
      setPreference('system');
      setImportStatus('All local storage reset successfully.');
      setTimeout(() => setImportStatus(null), 3000);
    }
  };

  const handleExportBackup = async () => {
    try {
      const backup = await createUniversalBackupPayload({
        theme: preference,
        favorites,
        recentToolIds,
      });
      downloadFile(JSON.stringify(backup, null, 2), {
        filename: `toolnest-universal-backup-${new Date().toISOString().slice(0, 10)}.json`,
        mimeType: 'application/json',
      });
      setImportStatus('Universal workspace backup exported successfully.');
      setTimeout(() => setImportStatus(null), 3500);
    } catch {
      setImportError('Failed to generate backup.');
      setTimeout(() => setImportError(null), 3500);
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const raw = await file.text();
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object') {
        throw new Error('Invalid JSON format.');
      }

      const favs = data.settings?.favorites || data.favorites;
      if (Array.isArray(favs)) {
        setFavoritesList(favs);
      }

      const th = data.settings?.theme || data.theme;
      if (th === 'light' || th === 'dark' || th === 'system') {
        setPreference(th);
      }

      const summary = await restoreUniversalBackup(data);
      setImportError(null);
      setImportStatus(
        `Restored: ${summary.restoredDocuments} scans, ${summary.restoredCollections} collections, ${summary.restoredEnvironments} envs, ${summary.restoredWorkspaces} workspaces.`
      );
      setTimeout(() => setImportStatus(null), 4500);
    } catch (err: unknown) {
      setImportStatus(null);
      setImportError(err instanceof Error ? err.message : 'Failed to import backup file.');
      setTimeout(() => setImportError(null), 4000);
    } finally {
      e.target.value = '';
    }
  };

  const themeOptions: { id: ThemePreference; label: string; icon: React.ReactNode }[] = [
    { id: 'system', label: 'System Theme', icon: <Monitor className="h-4 w-4" /> },
    { id: 'light', label: 'Light Mode', icon: <Sun className="h-4 w-4" /> },
    { id: 'dark', label: 'Dark Mode', icon: <Moon className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <input
        ref={importInputRef}
        type="file"
        accept=".json"
        onChange={handleImportBackup}
        className="hidden"
      />

      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-on-surface">
          Settings &amp; Preferences
        </h1>
        <p className="text-xs text-on-surface-variant sm:text-sm">
          Configure appearance, view privacy specifications, and manage local browser state.
        </p>
      </div>

      {/* Notifications */}
      {importStatus && (
        <div className="animate-in fade-in flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-500">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{importStatus}</span>
        </div>
      )}
      {importError && (
        <div className="animate-in fade-in flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{importError}</span>
        </div>
      )}

      {/* Theme Preference */}
      <section className="space-y-4 rounded-xl border border-outline-variant bg-surface-container-low p-6">
        <h2 className="text-sm font-semibold tracking-wider text-on-surface uppercase">
          Appearance
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {themeOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPreference(opt.id)}
              className={`flex items-center gap-3 rounded-xl border p-3.5 transition-all ${
                preference === opt.id
                  ? 'border-primary bg-primary-container/10 font-semibold text-primary'
                  : 'border-outline-variant bg-surface text-on-surface hover:bg-surface-container'
              }`}
            >
              {opt.icon}
              <span className="text-xs">{opt.label}</span>
              {preference === opt.id && <CheckCircle2 className="ml-auto h-4 w-4" />}
            </button>
          ))}
        </div>
      </section>

      {/* Privacy Guarantee */}
      <section className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-6">
        <div className="flex items-center gap-2.5">
          <Shield className="h-5 w-5 text-emerald-500" />
          <h2 className="text-sm font-semibold tracking-wider text-on-surface uppercase">
            Zero-Telemetry &amp; Privacy Guarantee
          </h2>
        </div>
        <p className="text-xs leading-relaxed text-on-surface-variant sm:text-sm">
          Toolnest is deliberately built without servers, databases, or remote telemetry. Inputs
          entered into any tool (such as passwords, tokens, hashes, JSON strings, or CSV files) are
          computed strictly inside your browser&#39;s local memory and never sent over the network.
        </p>
        <div className="flex flex-wrap gap-2 pt-1 text-xs">
          <span className="rounded border border-outline-variant bg-surface px-2.5 py-1 font-mono text-[11px] text-on-surface">
            No Remote APIs
          </span>
          <span className="rounded border border-outline-variant bg-surface px-2.5 py-1 font-mono text-[11px] text-on-surface">
            No Third-Party Analytics
          </span>
          <span className="rounded border border-outline-variant bg-surface px-2.5 py-1 font-mono text-[11px] text-on-surface">
            100% In-Memory Computations
          </span>
        </div>
      </section>

      {/* Local Privacy & Storage Inspector */}
      <PrivacyStorageDashboard
        onDataPurged={(msg) => {
          setImportStatus(msg);
          setTimeout(() => setImportStatus(null), 3000);
        }}
      />

      {/* Local Data Storage Management */}
      <section className="space-y-4 rounded-xl border border-outline-variant bg-surface-container-low p-6">
        <h2 className="text-sm font-semibold tracking-wider text-on-surface uppercase">
          Local Storage &amp; Backup
        </h2>
        <div className="flex flex-col justify-between gap-4 text-xs sm:flex-row sm:items-center">
          <div className="space-y-0.5">
            <div className="font-medium text-on-surface">Browser State</div>
            <div className="text-on-surface-variant">
              Favorites ({favorites.length}) • Recent history items ({recentToolIds.length})
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface px-3 py-1.5 font-medium text-on-surface transition-colors hover:bg-surface-container"
              title="Download JSON backup"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Backup</span>
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface px-3 py-1.5 font-medium text-on-surface transition-colors hover:bg-surface-container"
              title="Restore from JSON backup"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import Backup</span>
            </button>
            <button
              type="button"
              onClick={handleClearAllStorage}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 font-medium text-red-500 transition-colors hover:bg-red-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Reset Data</span>
            </button>
          </div>
        </div>
      </section>

      {/* Progressive Web App (PWA) Offline Status */}
      <PwaOfflineSection />

      {/* About & Version Information */}
      <section className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-6">
        <h2 className="text-sm font-semibold tracking-wider text-on-surface uppercase">
          About Toolnest
        </h2>
        <div className="space-y-2 text-xs text-on-surface-variant sm:text-sm">
          <p>Version 2.10.13 • MIT Open Source License</p>
          <p>Deployable as a static client-side SPA on Netlify.</p>
        </div>
        <div className="pt-2">
          <a
            href="https://github.com/nitinduseja/toolnest"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container"
          >
            <GithubIcon className="h-4 w-4" />
            <span>View Source on GitHub</span>
          </a>
        </div>
      </section>
    </div>
  );
};
