import React, { useState } from 'react';
import { Copy, Check, Globe } from 'lucide-react';
import { ParsedUrl } from './urlLogic';
import { copyToClipboard } from '@/lib/clipboard';

export interface UrlComponentsCardProps {
  parsed: ParsedUrl;
}

interface ComponentItem {
  label: string;
  value: string;
  fallback?: string;
}

export const UrlComponentsCard: React.FC<UrlComponentsCardProps> = ({ parsed }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (val: string, key: string) => {
    if (!val) return;
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    }
  };

  const components: ComponentItem[] = [
    { label: 'Protocol', value: parsed.protocol },
    { label: 'Hostname', value: parsed.hostname },
    { label: 'Port', value: parsed.port, fallback: 'Default (80/443)' },
    { label: 'Pathname', value: parsed.pathname },
    { label: 'Hash / Fragment', value: parsed.hash, fallback: 'None' },
  ];

  return (
    <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
      <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-outline uppercase">
        <Globe className="h-4 w-4 text-primary" />
        <span>URL Components</span>
      </div>

      <div className="grid grid-cols-1 gap-2 text-xs md:grid-cols-2">
        {components.map((item) => {
          const displayVal = item.value || item.fallback || '-';
          const canCopy = Boolean(item.value);
          return (
            <div
              key={item.label}
              className="flex items-center justify-between gap-2 rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-2.5"
            >
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold text-outline uppercase">
                  {item.label}
                </span>
                <span className="block truncate font-mono text-on-surface" title={displayVal}>
                  {displayVal}
                </span>
              </div>
              {canCopy && (
                <button
                  type="button"
                  onClick={() => handleCopy(item.value, item.label)}
                  title={`Copy ${item.label}`}
                  className="shrink-0 rounded p-1 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
                >
                  {copiedKey === item.label ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
