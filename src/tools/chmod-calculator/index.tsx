import React, { useState } from 'react';
import { Key, Copy, Check, RotateCcw } from 'lucide-react';
import { ChmodState } from './types';
import {
  DEFAULT_CHMOD_STATE,
  calculateOctalString,
  calculateSymbolicString,
  parseOctalInput,
  parseSymbolicInput,
} from './chmodLogic';
import { PermissionMatrix } from './PermissionMatrix';
import { ChmodPresets } from './ChmodPresets';
import { CommandPreview } from './CommandPreview';
import { PermissionExplainer } from './PermissionExplainer';

export const ChmodCalculatorTool: React.FC = () => {
  const [state, setState] = useState<ChmodState>(DEFAULT_CHMOD_STATE);
  const [octalText, setOctalText] = useState<string>('755');
  const [symbolicText, setSymbolicText] = useState<string>('-rwxr-xr-x');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const currentOctal = calculateOctalString(state);
  const currentSymbolic = calculateSymbolicString(state);

  const syncState = (newState: ChmodState) => {
    setState(newState);
    setOctalText(calculateOctalString(newState));
    setSymbolicText(calculateSymbolicString(newState));
  };

  const handleOctalChange = (val: string) => {
    setOctalText(val);
    const parsed = parseOctalInput(val);
    if (parsed) {
      const nextState: ChmodState = {
        ...state,
        owner: parsed.owner ?? state.owner,
        group: parsed.group ?? state.group,
        others: parsed.others ?? state.others,
        special: parsed.special ?? state.special,
      };
      setState(nextState);
      setSymbolicText(calculateSymbolicString(nextState));
    }
  };

  const handleSymbolicChange = (val: string) => {
    setSymbolicText(val);
    const parsed = parseSymbolicInput(val);
    if (parsed) {
      const nextState: ChmodState = {
        ...state,
        owner: parsed.owner ?? state.owner,
        group: parsed.group ?? state.group,
        others: parsed.others ?? state.others,
        special: parsed.special ?? state.special,
        isDirectory: parsed.isDirectory ?? state.isDirectory,
      };
      setState(nextState);
      setOctalText(calculateOctalString(nextState));
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleReset = () => {
    syncState(DEFAULT_CHMOD_STATE);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      {/* Top Banner & Fast Interactive Inputs */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 sm:p-5 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-primary/10 p-2 text-primary">
              <Key className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-on-surface">
                Chmod / Linux Permissions Calculator
              </h2>
              <p className="mt-0.5 text-xs text-outline">
                Calculate octal permissions, symbolic flags, command strings, and security audits.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Octal Input Box */}
          <div className="flex items-center gap-2 rounded-xl border border-outline-variant/60 bg-surface px-3 py-1.5 shadow-2xs">
            <span className="text-[10px] font-semibold tracking-wider text-outline uppercase">
              Octal
            </span>
            <input
              type="text"
              maxLength={4}
              value={octalText}
              onChange={(e) => handleOctalChange(e.target.value)}
              className="w-14 bg-transparent font-mono text-sm font-bold text-primary focus:outline-none"
              title="Type octal permission code (e.g., 755 or 1777)"
            />
            <button
              type="button"
              onClick={() => handleCopy(currentOctal, 'octal')}
              className="p-1 text-on-surface-variant transition-colors hover:text-on-surface"
              title="Copy octal"
            >
              {copiedKey === 'octal' ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {/* Symbolic Input Box */}
          <div className="flex items-center gap-2 rounded-xl border border-outline-variant/60 bg-surface px-3 py-1.5 shadow-2xs">
            <span className="text-[10px] font-semibold tracking-wider text-outline uppercase">
              Symbolic
            </span>
            <input
              type="text"
              maxLength={10}
              value={symbolicText}
              onChange={(e) => handleSymbolicChange(e.target.value)}
              className="w-24 bg-transparent font-mono text-sm font-bold text-on-surface focus:outline-none"
              title="Type symbolic permissions (e.g., -rwxr-xr-x or drwxrwxrwt)"
            />
            <button
              type="button"
              onClick={() => handleCopy(currentSymbolic, 'symbolic')}
              className="p-1 text-on-surface-variant transition-colors hover:text-on-surface"
              title="Copy symbolic string"
            >
              {copiedKey === 'symbolic' ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl border border-outline-variant p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
            title="Reset to default (755)"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Interactive Permission Checkbox Matrix */}
      <PermissionMatrix state={state} onChange={syncState} />

      {/* Common Presets Selector */}
      <ChmodPresets state={state} onSelectPreset={syncState} />

      {/* Terminal Command Generator */}
      <CommandPreview state={state} />

      {/* Permission Explanation and Security Advisory */}
      <PermissionExplainer state={state} />
    </div>
  );
};

export default ChmodCalculatorTool;
