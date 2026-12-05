import React from 'react';
import { PasswordOptions, PassphraseOptions } from './passwordLogic';

export interface PasswordControlsProps {
  mode: 'password' | 'passphrase';
  onModeChange: (m: 'password' | 'passphrase') => void;
  pwdOptions: PasswordOptions;
  onPwdOptionsChange: (opts: PasswordOptions) => void;
  passOptions: PassphraseOptions;
  onPassOptionsChange: (opts: PassphraseOptions) => void;
  quantity: number;
  onQuantityChange: (q: number) => void;
}

const SEPARATORS = [
  { label: 'Hyphen (-)', val: '-' },
  { label: 'Space ( )', val: ' ' },
  { label: 'Underscore (_)', val: '_' },
  { label: 'Period (.)', val: '.' },
];

const QUANTITIES = [1, 5, 10];

export const PasswordControls: React.FC<PasswordControlsProps> = ({
  mode,
  onModeChange,
  pwdOptions,
  onPwdOptionsChange,
  passOptions,
  onPassOptionsChange,
  quantity,
  onQuantityChange,
}) => {
  return (
    <div className="space-y-4 rounded-xl border border-outline-variant bg-surface-container-low p-4">
      {/* Mode Switcher */}
      <div className="flex rounded-lg border border-outline-variant/40 bg-surface-container p-0.5">
        <button
          type="button"
          onClick={() => onModeChange('password')}
          className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
            mode === 'password'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          Password
        </button>
        <button
          type="button"
          onClick={() => onModeChange('passphrase')}
          className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
            mode === 'passphrase'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          Passphrase
        </button>
      </div>

      {mode === 'password' ? (
        <div className="space-y-3">
          {/* Length Slider */}
          <div>
            <div className="mb-1 flex justify-between text-xs font-medium text-on-surface">
              <span>Password Length</span>
              <span className="font-mono font-bold text-primary">{pwdOptions.length}</span>
            </div>
            <input
              type="range"
              min={8}
              max={64}
              value={pwdOptions.length}
              onChange={(e) =>
                onPwdOptionsChange({ ...pwdOptions, length: Number(e.target.value) })
              }
              className="w-full cursor-pointer accent-primary"
            />
          </div>

          {/* Charset Checkboxes */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <label className="flex cursor-pointer items-center gap-2 text-on-surface select-none">
              <input
                type="checkbox"
                checked={pwdOptions.useUpper}
                onChange={(e) => onPwdOptionsChange({ ...pwdOptions, useUpper: e.target.checked })}
                className="rounded accent-primary"
              />
              <span>Uppercase (A-Z)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-on-surface select-none">
              <input
                type="checkbox"
                checked={pwdOptions.useLower}
                onChange={(e) => onPwdOptionsChange({ ...pwdOptions, useLower: e.target.checked })}
                className="rounded accent-primary"
              />
              <span>Lowercase (a-z)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-on-surface select-none">
              <input
                type="checkbox"
                checked={pwdOptions.useNumbers}
                onChange={(e) =>
                  onPwdOptionsChange({ ...pwdOptions, useNumbers: e.target.checked })
                }
                className="rounded accent-primary"
              />
              <span>Numbers (0-9)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-on-surface select-none">
              <input
                type="checkbox"
                checked={pwdOptions.useSymbols}
                onChange={(e) =>
                  onPwdOptionsChange({ ...pwdOptions, useSymbols: e.target.checked })
                }
                className="rounded accent-primary"
              />
              <span>Symbols (!@#$)</span>
            </label>
          </div>

          <label className="flex cursor-pointer items-center gap-2 border-t border-outline-variant/40 pt-1 text-xs text-on-surface-variant select-none">
            <input
              type="checkbox"
              checked={pwdOptions.excludeAmbiguous}
              onChange={(e) =>
                onPwdOptionsChange({ ...pwdOptions, excludeAmbiguous: e.target.checked })
              }
              className="rounded accent-primary"
            />
            <span>Avoid Ambiguous Characters (0, O, 1, l, I)</span>
          </label>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Word Count Slider */}
          <div>
            <div className="mb-1 flex justify-between text-xs font-medium text-on-surface">
              <span>Word Count</span>
              <span className="font-mono font-bold text-primary">
                {passOptions.wordCount} words
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={10}
              value={passOptions.wordCount}
              onChange={(e) =>
                onPassOptionsChange({ ...passOptions, wordCount: Number(e.target.value) })
              }
              className="w-full cursor-pointer accent-primary"
            />
          </div>

          {/* Separator */}
          <div>
            <span className="mb-1 block text-xs font-medium text-on-surface">Word Separator</span>
            <div className="grid grid-cols-2 gap-1.5">
              {SEPARATORS.map((sep) => (
                <button
                  key={sep.val}
                  type="button"
                  onClick={() => onPassOptionsChange({ ...passOptions, separator: sep.val })}
                  className={`rounded-lg border px-2 py-1 text-left text-xs font-medium transition-colors ${
                    passOptions.separator === sep.val
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-outline-variant/60 bg-surface-container text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {sep.label}
                </button>
              ))}
            </div>
          </div>

          {/* Capitalization & Number */}
          <div className="flex items-center justify-between gap-2 border-t border-outline-variant/40 pt-1 text-xs">
            <label className="flex cursor-pointer items-center gap-2 text-on-surface select-none">
              <input
                type="checkbox"
                checked={passOptions.capitalize === 'title'}
                onChange={(e) =>
                  onPassOptionsChange({
                    ...passOptions,
                    capitalize: e.target.checked ? 'title' : 'none',
                  })
                }
                className="rounded accent-primary"
              />
              <span>Capitalize Words</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-on-surface select-none">
              <input
                type="checkbox"
                checked={passOptions.includeNumber}
                onChange={(e) =>
                  onPassOptionsChange({ ...passOptions, includeNumber: e.target.checked })
                }
                className="rounded accent-primary"
              />
              <span>Add Number</span>
            </label>
          </div>
        </div>
      )}

      {/* Batch Quantity */}
      <div className="flex items-center justify-between border-t border-outline-variant/40 pt-2">
        <span className="text-xs font-medium text-on-surface">Generate Batch</span>
        <div className="flex rounded-lg border border-outline-variant/40 bg-surface-container p-0.5">
          {QUANTITIES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onQuantityChange(q)}
              className={`rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors ${
                quantity === q
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
