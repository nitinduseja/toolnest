import React, { useState } from 'react';
import { Copy, Check, ShieldAlert } from 'lucide-react';
import { HttpHeaderInfo } from './headersData';
import { copyToClipboard } from '@/lib/clipboard';

export interface HeaderCardProps {
  header: HttpHeaderInfo;
}

export const HeaderCard: React.FC<HeaderCardProps> = ({ header }) => {
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(`${header.name}: ${header.example}`);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4 shadow-2xs transition-colors hover:border-primary/50">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold break-all text-on-surface">
              {header.name}
            </span>
            <span className="rounded border border-outline-variant/40 bg-surface-container px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-on-surface-variant uppercase">
              {header.direction}
            </span>
          </div>
          <span className="inline-block text-[11px] font-medium text-primary capitalize">
            {header.category.replace('-', ' ')}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          title="Copy header and example value"
          className="shrink-0 rounded-lg bg-surface-container p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      <p className="text-xs leading-relaxed font-medium text-on-surface">{header.summary}</p>
      <p className="text-xs leading-relaxed text-on-surface-variant">{header.description}</p>

      <div className="rounded-lg border border-outline-variant/50 bg-surface-container-lowest p-2">
        <span className="mb-0.5 block text-[10px] font-semibold tracking-wider text-outline uppercase">
          Example Value
        </span>
        <code className="block font-mono text-xs break-all text-on-surface select-all">
          {header.example}
        </code>
      </div>

      <div className="flex items-center justify-between border-t border-outline-variant/40 pt-2 text-[11px] text-outline">
        <span className="font-mono">{header.rfc}</span>
        <span className="flex items-center gap-1">
          <ShieldAlert className="h-3 w-3 text-primary" />
          Standard
        </span>
      </div>
    </div>
  );
};
