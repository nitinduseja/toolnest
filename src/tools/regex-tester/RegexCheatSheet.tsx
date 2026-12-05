import React, { useState } from 'react';
import { BookOpen, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react';

const CHEAT_SHEET_CATEGORIES = [
  {
    category: 'Character Classes',
    items: [
      { token: '\\d', desc: 'Any digit [0-9]' },
      { token: '\\D', desc: 'Any non-digit [^0-9]' },
      { token: '\\w', desc: 'Word character [a-zA-Z0-9_]' },
      { token: '\\W', desc: 'Non-word character' },
      { token: '\\s', desc: 'Whitespace (spaces, tabs, newlines)' },
      { token: '.', desc: 'Any character except newline' },
    ],
  },
  {
    category: 'Quantifiers',
    items: [
      { token: '+', desc: '1 or more times (greedy)' },
      { token: '*', desc: '0 or more times (greedy)' },
      { token: '?', desc: '0 or 1 time (optional)' },
      { token: '{n,m}', desc: 'Between n and m times' },
      { token: '+?', desc: '1 or more times (lazy / shortest)' },
    ],
  },
  {
    category: 'Anchors & Groups',
    items: [
      { token: '^', desc: 'Start of line or string' },
      { token: '$', desc: 'End of line or string' },
      { token: '\\b', desc: 'Word boundary' },
      { token: '(...)', desc: 'Capturing group' },
      { token: '(?:...)', desc: 'Non-capturing group' },
      { token: '(?=...)', desc: 'Positive lookahead' },
    ],
  },
];

interface RegexCheatSheetProps {
  onInsertToken: (token: string) => void;
}

export const RegexCheatSheet: React.FC<RegexCheatSheetProps> = ({ onInsertToken }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const handleCopy = (token: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(token);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 1500);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-outline-variant/60 bg-surface-container-low shadow-xs">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between p-3.5 text-left transition-colors hover:bg-surface-container"
      >
        <span className="flex items-center gap-2 text-xs font-bold text-on-surface">
          <BookOpen className="h-4 w-4 text-primary" /> Regex Quick Reference & Cheat Sheet
        </span>
        <span className="text-outline">
          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>

      {isOpen && (
        <div className="grid grid-cols-1 gap-3 border-t border-outline-variant/40 bg-surface p-4 pt-1 md:grid-cols-3">
          {CHEAT_SHEET_CATEGORIES.map(({ category, items }) => (
            <div key={category} className="space-y-1.5">
              <span className="block text-[10px] font-bold tracking-wider text-outline uppercase">
                {category}
              </span>
              <div className="space-y-1">
                {items.map(({ token, desc }) => (
                  <div
                    key={token}
                    onClick={() => onInsertToken(token)}
                    className="group flex cursor-pointer items-center justify-between rounded-lg border border-outline-variant/30 bg-surface-container-low p-1.5 px-2 text-xs transition-all hover:bg-surface-container"
                  >
                    <div className="flex items-center gap-2">
                      <code className="rounded bg-primary/10 px-1 font-mono text-[11px] font-bold text-primary">
                        {token}
                      </code>
                      <span className="max-w-[130px] truncate text-[11px] text-on-surface-variant">
                        {desc}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleCopy(token, e)}
                      className="p-0.5 text-outline opacity-0 transition-opacity group-hover:opacity-100 hover:text-on-surface"
                      title="Copy token"
                    >
                      {copiedToken === token ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
