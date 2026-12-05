import React from 'react';
import { Copy, Check } from 'lucide-react';

export interface HashResultItem {
  id: string;
  name: string;
  bits: string;
  value: string;
}

interface MultiHashTextDigestProps {
  textInput: string;
  setTextInput: (val: string) => void;
  textLoading: boolean;
  hashItems: HashResultItem[];
  formatHash: (val: string) => string;
  handleCopyHash: (id: string, val: string) => void;
  copiedId: string | null;
}

export const MultiHashTextDigest: React.FC<MultiHashTextDigestProps> = ({
  textInput,
  setTextInput,
  textLoading,
  hashItems,
  formatHash,
  handleCopyHash,
  copiedId,
}) => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1 text-xs text-outline">
          <label htmlFor="hash-input" className="font-medium text-on-surface">
            Input Plaintext ({textInput.length} characters)
          </label>
          <button
            type="button"
            onClick={() => setTextInput('')}
            className="transition-colors hover:text-red-500"
          >
            Clear
          </button>
        </div>
        <textarea
          id="hash-input"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="Type or paste text to compute digests in real-time..."
          className="h-28 w-full resize-y rounded-xl border border-outline-variant bg-surface-container-low p-3.5 font-mono text-xs text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary-container focus:outline-none"
        />
      </div>

      <div className="space-y-2.5">
        <span className="px-1 text-xs font-semibold tracking-wider text-on-surface-variant uppercase">
          Available Digests {textLoading && '(computing...)'}
        </span>

        <div className="grid grid-cols-1 gap-2.5">
          {hashItems.map((item) => {
            const formatted = formatHash(item.value);
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className="space-y-1.5 rounded-xl border border-outline-variant bg-surface-container-low p-3 transition-colors hover:border-outline"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-on-surface">{item.name}</span>
                    <span className="rounded bg-surface-container-high px-1.5 py-0.5 font-mono text-[10px] text-on-surface-variant">
                      {item.bits}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyHash(item.id, item.value)}
                    disabled={!item.value}
                    className="inline-flex items-center gap-1 rounded-lg bg-surface-container-high px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-highest disabled:opacity-40"
                  >
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5 text-green-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="rounded-lg bg-surface-container-lowest p-2.5 font-mono text-xs break-all text-on-surface select-all">
                  {formatted || <span className="text-outline italic">No input provided</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
