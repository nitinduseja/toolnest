import React, { useState } from 'react';
import {
  Copy,
  Download,
  Check,
  AlertTriangle,
  Clock,
  HardDrive,
  Eye,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { ApiResponse } from './types';
import { copyToClipboard } from '@/lib/clipboard';

export interface ResponseViewerProps {
  response: ApiResponse | null;
  isLoading: boolean;
}

function getStatusBadgeColor(status: number): string {
  if (status >= 200 && status < 300)
    return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30';
  if (status >= 300 && status < 400) return 'bg-blue-500/10 text-blue-600 border-blue-500/30';
  if (status >= 400 && status < 500) return 'bg-amber-500/10 text-amber-600 border-amber-500/30';
  return 'bg-red-500/10 text-red-600 border-red-500/30';
}

function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const ResponseViewer: React.FC<ResponseViewerProps> = ({ response, isLoading }) => {
  const [tab, setTab] = useState<'pretty' | 'raw' | 'headers' | 'tests'>('pretty');
  const [copied, setCopied] = useState<boolean>(false);

  if (isLoading) {
    return (
      <div className="flex min-h-[220px] flex-col items-center justify-center space-y-2 rounded-2xl border border-outline-variant bg-surface-container-low p-8 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-xs font-semibold text-on-surface">Sending HTTP request...</p>
      </div>
    );
  }

  if (!response) {
    return (
      <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-outline-variant bg-surface-container-low p-8 text-center text-xs text-outline">
        <Eye className="mb-2 h-8 w-8 opacity-50" />
        <p className="font-semibold">No response yet</p>
        <p className="text-[11px]">
          Configure your request above and click &quot;Send&quot; to inspect response status and
          data.
        </p>
      </div>
    );
  }

  const handleCopy = async () => {
    const ok = await copyToClipboard(response.body);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleDownload = () => {
    const ext = response.isJson ? 'json' : 'txt';
    const blob = new Blob([response.body], {
      type: response.isJson ? 'application/json' : 'text/plain',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `response.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const passedTests = (response.assertionResults || []).filter((r) => r.passed).length;
  const totalTests = response.assertionResults?.length || 0;

  return (
    <div className="space-y-3 overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low p-4">
      {/* Response Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${getStatusBadgeColor(response.status)}`}
          >
            {response.status ? `${response.status} ${response.statusText}` : response.statusText}
          </span>
          <span className="flex items-center gap-1 font-mono text-xs text-outline">
            <Clock className="h-3.5 w-3.5" />
            <span>{response.timeMs} ms</span>
          </span>
          <span className="flex items-center gap-1 font-mono text-xs text-outline">
            <HardDrive className="h-3.5 w-3.5" />
            <span>{formatByteSize(response.sizeBytes)}</span>
          </span>
          {totalTests > 0 && (
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                passedTests === totalTests
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600'
                  : 'border-red-500/30 bg-red-500/10 text-red-600'
              }`}
            >
              Tests: {passedTests}/{totalTests} passed
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs text-on-surface hover:bg-surface-container-high"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs text-on-surface hover:bg-surface-container-high"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* CORS Notice */}
      {response.isCorsError && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-600">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="space-y-1">
            <p className="font-semibold">Browser CORS / Cross-Origin Restriction</p>
            <p className="text-[11px] text-on-surface-variant">
              The target server did not return a permissive{' '}
              <code className="font-mono">Access-Control-Allow-Origin</code> header. Browsers block
              client-side scripts from reading cross-origin responses unless the server allows it.
            </p>
          </div>
        </div>
      )}

      {/* Response Navigation */}
      <div className="flex flex-nowrap items-center gap-2 overflow-x-auto border-b border-outline-variant/60 pb-2 text-xs sm:flex-wrap">
        <button
          type="button"
          onClick={() => setTab('pretty')}
          className={`shrink-0 cursor-pointer border-b-2 pb-1 font-semibold transition-colors ${
            tab === 'pretty'
              ? 'border-primary text-primary'
              : 'border-transparent text-outline hover:text-on-surface'
          }`}
        >
          Body (Formatted)
        </button>
        <button
          type="button"
          onClick={() => setTab('raw')}
          className={`shrink-0 cursor-pointer border-b-2 pb-1 font-semibold transition-colors ${
            tab === 'raw'
              ? 'border-primary text-primary'
              : 'border-transparent text-outline hover:text-on-surface'
          }`}
        >
          Raw Body
        </button>
        <button
          type="button"
          onClick={() => setTab('headers')}
          className={`shrink-0 cursor-pointer border-b-2 pb-1 font-semibold transition-colors ${
            tab === 'headers'
              ? 'border-primary text-primary'
              : 'border-transparent text-outline hover:text-on-surface'
          }`}
        >
          Headers ({Object.keys(response.headers).length})
        </button>
        {totalTests > 0 && (
          <button
            type="button"
            onClick={() => setTab('tests')}
            className={`shrink-0 cursor-pointer border-b-2 pb-1 font-semibold transition-colors ${
              tab === 'tests'
                ? 'border-primary text-primary'
                : 'border-transparent text-outline hover:text-on-surface'
            }`}
          >
            Test Results ({passedTests}/{totalTests})
          </button>
        )}
      </div>

      {/* Body Content */}
      {tab === 'pretty' && (
        <pre className="max-h-[400px] overflow-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-3 font-mono text-xs leading-relaxed text-on-surface">
          {response.isJson
            ? JSON.stringify(JSON.parse(response.body), null, 2)
            : response.body || response.error || 'Empty response'}
        </pre>
      )}

      {tab === 'raw' && (
        <pre className="max-h-[400px] overflow-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-3 font-mono text-xs whitespace-pre-wrap text-on-surface">
          {response.body || response.error || 'Empty response'}
        </pre>
      )}

      {tab === 'headers' && (
        <div className="max-h-[300px] overflow-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-3">
          {Object.entries(response.headers).length === 0 ? (
            <p className="text-xs text-outline italic">No response headers captured.</p>
          ) : (
            <div className="space-y-1">
              {Object.entries(response.headers).map(([k, v]) => (
                <div
                  key={k}
                  className="flex flex-col gap-0.5 border-b border-outline-variant/30 py-1 font-mono text-xs last:border-0 sm:flex-row sm:items-start sm:gap-2"
                >
                  <span className="shrink-0 font-semibold break-all text-primary sm:w-44">
                    {k}:
                  </span>
                  <span className="break-all text-on-surface-variant">{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'tests' && response.assertionResults && (
        <div className="space-y-2 p-1">
          {response.assertionResults.map((t) => (
            <div
              key={t.id}
              className={`flex items-center justify-between rounded-lg border p-2.5 text-xs ${
                t.passed
                  ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-600'
                  : 'border-red-500/20 bg-red-500/5 text-red-600'
              }`}
            >
              <div className="flex items-center gap-2">
                {t.passed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0" />
                )}
                <span className="font-medium">{t.label}</span>
              </div>
              {t.actual && <span className="font-mono text-[11px] opacity-80">{t.actual}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
