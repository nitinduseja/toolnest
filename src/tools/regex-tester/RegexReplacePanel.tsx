import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { copyToClipboard } from '@/lib/clipboard';

interface RegexReplacePanelProps {
  testText: string;
  onTestTextChange: (text: string) => void;
  replacement: string;
  onReplacementChange: (text: string) => void;
  replacedOutput: string;
}

export const RegexReplacePanel: React.FC<RegexReplacePanelProps> = ({
  testText,
  onTestTextChange,
  replacement,
  onReplacementChange,
  replacedOutput,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyReplacement = async () => {
    if (!replacedOutput) return;
    const ok = await copyToClipboard(replacedOutput);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <label className="block px-1 text-xs font-medium text-outline">Test Text Input</label>
          <textarea
            value={testText}
            onChange={(e) => onTestTextChange(e.target.value)}
            placeholder="Type test string..."
            className="h-40 w-full resize-y rounded-xl border border-outline-variant bg-surface-container-low p-4 font-mono text-xs text-on-surface focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="block px-1 text-xs font-medium text-outline">
            Replacement Pattern ($1, $&amp;, etc.)
          </label>
          <input
            type="text"
            value={replacement}
            onChange={(e) => onReplacementChange(e.target.value)}
            placeholder="Replacement string..."
            className="h-10 w-full rounded-lg border border-outline-variant bg-surface px-3 font-mono text-xs text-on-surface focus:ring-2 focus:ring-primary-container focus:outline-none"
          />
          <div className="pt-1 font-mono text-[11px] text-outline">
            Supports $&amp; (full match), $1-$9 (capture groups), $$ (literal $).
          </div>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-on-surface">Replaced Output</span>
          <button
            type="button"
            onClick={handleCopyReplacement}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-outline-variant bg-surface px-2.5 py-1 text-xs font-medium text-on-surface hover:bg-surface-container"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? 'Copied' : 'Copy Result'}</span>
          </button>
        </div>
        <pre className="overflow-x-auto rounded-lg bg-surface p-3 font-mono text-xs whitespace-pre-wrap text-on-surface">
          {replacedOutput}
        </pre>
      </div>
    </div>
  );
};
