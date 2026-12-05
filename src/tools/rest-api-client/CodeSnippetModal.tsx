import React, { useState } from 'react';
import { Code, X, Copy, Check } from 'lucide-react';
import { ApiRequest } from './types';
import { SnippetLanguage, generateCodeSnippet } from './codeGenLogic';
import { copyToClipboard } from '@/lib/clipboard';

export interface CodeSnippetModalProps {
  isOpen: boolean;
  request: ApiRequest;
  onClose: () => void;
}

const LANGUAGES: { id: SnippetLanguage; label: string }[] = [
  { id: 'javascript-fetch', label: 'JS (fetch)' },
  { id: 'javascript-axios', label: 'JS (axios)' },
  { id: 'python-requests', label: 'Python (requests)' },
  { id: 'go-http', label: 'Go (net/http)' },
  { id: 'curl', label: 'cURL' },
];

export const CodeSnippetModal: React.FC<CodeSnippetModalProps> = ({ isOpen, request, onClose }) => {
  const [lang, setLang] = useState<SnippetLanguage>('javascript-fetch');
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const snippet = generateCodeSnippet(request, lang);

  const handleCopy = async () => {
    const ok = await copyToClipboard(snippet);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant p-4">
          <div className="flex items-center gap-2">
            <Code className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-on-surface">
              Generate Client Code Snippet
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Language Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant/60 bg-surface-container-lowest p-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLang(l.id)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all ${
                  lang === l.id
                    ? 'border-primary bg-primary text-on-primary shadow-xs'
                    : 'border-outline-variant bg-surface-container text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 rounded-lg border border-outline-variant bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-primary" />
            )}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>

        {/* Code Content */}
        <div className="flex-1 overflow-auto bg-surface-container-lowest p-4">
          <pre className="overflow-x-auto font-mono text-xs leading-relaxed whitespace-pre text-on-surface">
            {snippet}
          </pre>
        </div>
      </div>
    </div>
  );
};
