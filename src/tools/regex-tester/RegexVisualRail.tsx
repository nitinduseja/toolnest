import React, { useState } from 'react';
import { ArrowRight, Info, Layers } from 'lucide-react';
import { RegexTokenExplanation, RegexTokenType } from './regexVisualizerLogic';

interface RegexVisualRailProps {
  tokens: RegexTokenExplanation[];
}

const TYPE_STYLES: Record<RegexTokenType, { bg: string; text: string; border: string }> = {
  anchor: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-500/30',
  },
  'character-class': {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-500/30',
  },
  quantifier: {
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-600 dark:text-indigo-400',
    border: 'border-indigo-500/30',
  },
  group: {
    bg: 'bg-sky-500/10',
    text: 'text-sky-600 dark:text-sky-400',
    border: 'border-sky-500/30',
  },
  alternation: {
    bg: 'bg-rose-500/10',
    text: 'text-rose-600 dark:text-rose-400',
    border: 'border-rose-500/30',
  },
  escape: {
    bg: 'bg-purple-500/10',
    text: 'text-purple-600 dark:text-purple-400',
    border: 'border-purple-500/30',
  },
  literal: {
    bg: 'bg-surface-container',
    text: 'text-on-surface',
    border: 'border-outline-variant',
  },
};

export const RegexVisualRail: React.FC<RegexVisualRailProps> = ({ tokens }) => {
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(tokens[0]?.id || null);

  const selectedToken = tokens.find((t) => t.id === selectedTokenId) || tokens[0];

  if (tokens.length === 0) {
    return (
      <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low p-6 text-center text-xs text-outline">
        Enter a regular expression above to visualize its grammatical structure and tokens.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Visual Token Rail */}
      <div className="space-y-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-xs sm:p-5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-bold text-on-surface">
            <Layers className="h-4 w-4 text-primary" /> Visual Syntax Pipeline
          </span>
          <span className="text-[11px] text-outline">Click any token to inspect</span>
        </div>

        {/* Scrollable Flow Rail */}
        <div className="flex min-h-[58px] flex-wrap items-center gap-1.5 overflow-x-auto rounded-xl border border-outline-variant/40 bg-surface p-3">
          {tokens.map((token, idx) => {
            const style = TYPE_STYLES[token.type] || TYPE_STYLES.literal;
            const isSelected = token.id === selectedToken?.id;
            return (
              <React.Fragment key={token.id}>
                <button
                  type="button"
                  onClick={() => setSelectedTokenId(token.id)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold transition-all ${
                    isSelected
                      ? 'scale-105 shadow-xs ring-2 ring-primary ' +
                        style.bg +
                        ' ' +
                        style.text +
                        ' ' +
                        style.border
                      : style.bg +
                        ' ' +
                        style.text +
                        ' ' +
                        style.border +
                        ' opacity-85 hover:scale-102 hover:opacity-100'
                  }`}
                >
                  <span className="max-w-[120px] truncate">{token.raw}</span>
                </button>
                {idx < tokens.length - 1 && (
                  <ArrowRight className="h-3 w-3 shrink-0 text-outline/30" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Selected Token Inspector Card */}
      {selectedToken && (
        <div className="space-y-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-xs sm:p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-1 font-mono text-sm font-extrabold text-primary">
                {selectedToken.raw}
              </span>
              <div>
                <h4 className="text-xs font-bold text-on-surface">{selectedToken.label}</h4>
                <span className="text-[10px] font-semibold tracking-wider text-outline uppercase">
                  {selectedToken.type}
                </span>
              </div>
            </div>
            <div className="rounded-lg border border-outline-variant/40 bg-surface p-1.5 text-outline">
              <Info className="h-4 w-4 text-primary" />
            </div>
          </div>

          <p className="rounded-xl border border-outline-variant/40 bg-surface p-3 text-xs leading-relaxed text-on-surface-variant">
            {selectedToken.explanation}
          </p>
        </div>
      )}

      {/* Token Summary Table */}
      <div className="overflow-hidden rounded-2xl border border-outline-variant/60 bg-surface-container-low shadow-xs">
        <div className="flex items-center justify-between border-b border-outline-variant/40 bg-surface p-3">
          <span className="text-xs font-bold text-on-surface">Token Breakdown Table</span>
          <span className="font-mono text-[10px] text-outline">{tokens.length} total tokens</span>
        </div>
        <div className="max-h-64 divide-y divide-outline-variant/30 overflow-y-auto">
          {tokens.map((t) => {
            const style = TYPE_STYLES[t.type] || TYPE_STYLES.literal;
            return (
              <div
                key={t.id}
                onClick={() => setSelectedTokenId(t.id)}
                className={`flex cursor-pointer items-center justify-between p-2.5 px-3.5 text-xs transition-colors hover:bg-surface-container ${
                  t.id === selectedToken?.id ? 'bg-primary/5 font-semibold' : ''
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-xs ${style.bg} ${style.text} ${style.border}`}
                  >
                    {t.raw}
                  </span>
                  <span className="text-[11px] text-on-surface">{t.label}</span>
                </div>
                <span className="max-w-[200px] truncate text-[10px] text-outline sm:max-w-xs">
                  {t.explanation}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
