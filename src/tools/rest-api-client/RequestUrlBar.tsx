import React from 'react';
import {
  Send,
  Code,
  ShieldCheck,
  Upload,
  History,
  Loader2,
  Sparkles,
  Settings,
} from 'lucide-react';
import { HttpMethod, ApiRequest, Environment } from './types';
import { SAMPLE_REQUESTS } from './sampleRequests';

export interface RequestUrlBarProps {
  method: HttpMethod;
  url: string;
  isLoading: boolean;
  environments: Environment[];
  activeEnvId: string;
  onMethodChange: (m: HttpMethod) => void;
  onUrlChange: (u: string) => void;
  onSend: () => void;
  onOpenCodeSnippet: () => void;
  onOpenWebhookSigner: () => void;
  onOpenImport: () => void;
  onOpenHistory: () => void;
  onSelectSample: (req: ApiRequest) => void;
  onSelectEnv: (id: string) => void;
  onOpenEnvModal: () => void;
}

const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30',
  POST: 'bg-blue-500/10 text-blue-600 border-blue-500/30',
  PUT: 'bg-amber-500/10 text-amber-600 border-amber-500/30',
  PATCH: 'bg-purple-500/10 text-purple-600 border-purple-500/30',
  DELETE: 'bg-red-500/10 text-red-600 border-red-500/30',
  HEAD: 'bg-slate-500/10 text-slate-600 border-slate-500/30',
  OPTIONS: 'bg-teal-500/10 text-teal-600 border-teal-500/30',
};

export const RequestUrlBar: React.FC<RequestUrlBarProps> = ({
  method,
  url,
  isLoading,
  environments,
  activeEnvId,
  onMethodChange,
  onUrlChange,
  onSend,
  onOpenCodeSnippet,
  onOpenWebhookSigner,
  onOpenImport,
  onOpenHistory,
  onSelectSample,
  onSelectEnv,
  onOpenEnvModal,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey || !isLoading)) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="space-y-3">
      {/* Top action row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenHistory}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1.5 font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <History className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              History<span className="hidden sm:inline"> & Collections</span>
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenImport}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1.5 font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Upload className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span>Import</span>
          </button>
          <button
            type="button"
            onClick={onOpenCodeSnippet}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1.5 font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Code className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              Code<span className="hidden sm:inline"> Snippet</span>
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenWebhookSigner}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1.5 font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
            <span>
              <span className="hidden sm:inline">Sign </span>Webhook
            </span>
          </button>
        </div>

        {/* Environment & Sample Dropdown */}
        <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-start">
          {/* Environment dropdown */}
          <div className="flex flex-1 items-center gap-1 sm:flex-initial">
            <select
              value={activeEnvId}
              onChange={(e) => onSelectEnv(e.target.value)}
              className="w-full rounded-lg border border-outline-variant bg-surface-container px-2 py-1.5 text-xs text-on-surface focus:outline-hidden sm:w-auto"
            >
              <option value="">No Environment</option>
              {environments.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onOpenEnvModal}
              title="Manage environments"
              className="shrink-0 cursor-pointer rounded-lg border border-outline-variant bg-surface-container p-1.5 text-on-surface hover:bg-surface-container-high"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-1 items-center gap-1 sm:flex-initial">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" />
            <select
              defaultValue=""
              onChange={(e) => {
                const sample = SAMPLE_REQUESTS.find((s) => s.id === e.target.value);
                if (sample) onSelectSample(sample.req);
                e.target.value = '';
              }}
              className="w-full rounded-lg border border-outline-variant bg-surface-container px-2 py-1.5 text-xs text-on-surface focus:outline-hidden sm:w-auto"
            >
              <option value="" disabled>
                Samples...
              </option>
              {SAMPLE_REQUESTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Bar */}
      <div className="flex flex-col items-stretch gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-1.5 shadow-xs sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <select
            value={method}
            onChange={(e) => onMethodChange(e.target.value as HttpMethod)}
            className={`shrink-0 cursor-pointer rounded-lg border px-2.5 py-2 font-mono text-xs font-bold uppercase focus:outline-hidden sm:px-3 ${METHOD_COLORS[method]}`}
          >
            {(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'] as HttpMethod[]).map(
              (m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              )
            )}
          </select>

          <input
            type="text"
            value={url}
            onChange={(e) => onUrlChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="https://api.example.com/v1/resource or {{baseUrl}}/posts"
            className="min-w-0 flex-1 bg-transparent px-2 py-2 font-mono text-xs text-on-surface focus:outline-hidden"
          />
        </div>

        <button
          type="button"
          onClick={onSend}
          disabled={isLoading || !url.trim()}
          className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-on-primary shadow-xs transition-all hover:bg-primary/90 active:scale-95 disabled:opacity-40"
        >
          {isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" />
          )}
          <span>Send</span>
        </button>
      </div>
    </div>
  );
};
