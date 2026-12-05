import React, { useState } from 'react';
import { X, Copy, Check, Code } from 'lucide-react';
import { KeyEventRecord, KeySnippetFormat } from './types';
import { generateKeySnippet } from './keycodeLogic';
import { copyToClipboard } from '@/lib/clipboard';

interface KeySnippetModalProps {
  event: KeyEventRecord;
  onClose: () => void;
}

export const KeySnippetModal: React.FC<KeySnippetModalProps> = ({ event, onClose }) => {
  const [format, setFormat] = useState<KeySnippetFormat>('react-ts');
  const [copied, setCopied] = useState(false);

  const snippet = generateKeySnippet(event, format);

  const handleCopy = async () => {
    const ok = await copyToClipboard(snippet);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formats: { id: KeySnippetFormat; label: string }[] = [
    { id: 'react-ts', label: 'React (TypeScript)' },
    { id: 'vanilla-js', label: 'Vanilla JS' },
    { id: 'shortcut-guard', label: 'If Statement' },
  ];

  return (
    <div className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs duration-150">
      <div className="flex w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant/60 px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <Code className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-on-surface">Event Listener Snippet</h3>
              <p className="text-xs text-outline">
                Key code listener for {event.code} ({event.key})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Format Selector */}
        <div className="flex gap-2 px-5 pt-4">
          {formats.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFormat(f.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                format === f.id
                  ? 'border-primary bg-primary text-white shadow-xs'
                  : 'border-outline-variant/60 bg-surface-container text-outline hover:text-on-surface'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Code Content */}
        <div className="space-y-4 p-5">
          <pre className="overflow-x-auto rounded-xl border border-outline-variant/50 bg-surface-container-highest/60 p-4 font-mono text-xs leading-relaxed text-on-surface">
            {snippet}
          </pre>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-outline-variant px-4 py-2 text-xs font-semibold text-on-surface transition-all hover:bg-surface-container"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-xs transition-all hover:bg-primary/90"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied Snippet!' : 'Copy Code'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
