import React, { useState } from 'react';
import { Copy, Check, Terminal, ExternalLink } from 'lucide-react';
import { HttpStatusCode } from './statusCodesData';
import { getStatusCategoryBadge, generateCurlSnippet } from './httpLookupLogic';
import { copyToClipboard } from '@/lib/clipboard';

export interface StatusCodeCardProps {
  status: HttpStatusCode;
}

export const StatusCodeCard: React.FC<StatusCodeCardProps> = ({ status }) => {
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedCurl, setCopiedCurl] = useState<boolean>(false);
  const badge = getStatusCategoryBadge(status.category);

  const handleCopyCode = async () => {
    const ok = await copyToClipboard(`${status.code} ${status.name}`);
    if (ok) {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1500);
    }
  };

  const handleCopyCurl = async () => {
    const snippet = generateCurlSnippet(status.code);
    const ok = await copyToClipboard(snippet);
    if (ok) {
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 1500);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4 shadow-2xs transition-colors hover:border-primary/50">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xl font-bold tracking-tight text-on-surface">
            {status.code}
          </span>
          <span
            className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badge.bg} ${badge.text} ${badge.border}`}
          >
            {status.name}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleCopyCurl}
            title="Copy test curl command"
            className="rounded-lg bg-surface-container p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
          >
            {copiedCurl ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Terminal className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={handleCopyCode}
            title="Copy status code and name"
            className="rounded-lg bg-surface-container p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
          >
            {copiedCode ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      <p className="text-xs leading-relaxed font-medium text-on-surface">{status.summary}</p>
      <p className="text-xs leading-relaxed text-on-surface-variant">{status.description}</p>

      <div className="flex items-center justify-between border-t border-outline-variant/40 pt-2 text-[11px] text-outline">
        <span className="flex items-center gap-1 font-mono">
          <ExternalLink className="h-3 w-3 text-primary" />
          {status.rfc}
        </span>
        <span className="font-medium">{status.cachable ? 'Cacheable: Yes' : 'Cacheable: No'}</span>
      </div>
    </div>
  );
};
