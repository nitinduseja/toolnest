import React, { useState } from 'react';
import { Terminal, Copy, Check, Sliders } from 'lucide-react';
import { ChmodState, CommandOptions } from './types';
import { generateChmodCommands } from './chmodLogic';

interface CommandPreviewProps {
  state: ChmodState;
}

export const CommandPreview: React.FC<CommandPreviewProps> = ({ state }) => {
  const [options, setOptions] = useState<CommandOptions>({
    path: state.isDirectory ? 'public_html/' : 'file.txt',
    recursive: false,
    verbose: false,
    changesOnly: false,
    silent: false,
    sudo: false,
  });

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const commands = generateChmodCommands(state, options);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const toggleOption = (key: keyof Omit<CommandOptions, 'path'>) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-xs sm:p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-bold text-on-surface">
          <Terminal className="h-4 w-4 text-primary" />
          Terminal Command Generator
        </h3>
        <span className="font-mono text-[11px] text-outline">Bash / Zsh / POSIX</span>
      </div>

      {/* Target Path & Options Strip */}
      <div className="grid grid-cols-1 gap-3 pt-1 md:grid-cols-2">
        <div>
          <label
            htmlFor="target-path-input"
            className="mb-1 block text-xs font-semibold text-on-surface-variant"
          >
            Target File or Directory Path
          </label>
          <input
            id="target-path-input"
            type="text"
            value={options.path}
            onChange={(e) => setOptions({ ...options, path: e.target.value })}
            placeholder="e.g., /var/www/html or script.sh"
            className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 font-mono text-xs text-on-surface transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div>
          <span className="mb-1 block flex items-center gap-1 text-xs font-semibold text-on-surface-variant">
            <Sliders className="h-3 w-3" /> Execution Modifiers
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { key: 'recursive' as const, label: '-R Recursive' },
              { key: 'verbose' as const, label: '-v Verbose' },
              { key: 'changesOnly' as const, label: '-c Changes' },
              { key: 'silent' as const, label: '-f Silent' },
              { key: 'sudo' as const, label: 'sudo Prefix' },
            ].map(({ key, label }) => {
              const active = options[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleOption(key)}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-all ${
                    active
                      ? 'border-primary bg-primary font-bold text-white shadow-xs'
                      : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Generated Commands List */}
      <div className="space-y-2.5 pt-2">
        {[
          {
            key: 'octal',
            title: 'Standard Octal Command',
            cmd: commands.octalCommand,
            desc: 'Widely used in deployment scripts and automation',
          },
          {
            key: 'symbolic',
            title: 'Symbolic Notation Command',
            cmd: commands.symbolicCommand,
            desc: 'Applies relative user/group/others flags',
          },
          {
            key: 'find',
            title: 'Bulk Tree Find Command',
            cmd: commands.findCommand,
            desc: 'Safely target only files or directories in folder trees',
          },
        ].map(({ key, title, cmd, desc }) => (
          <div
            key={key}
            className="space-y-1.5 rounded-xl border border-outline-variant/50 bg-surface p-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-on-surface">{title}</span>
              <span className="text-[10px] text-outline">{desc}</span>
            </div>
            <div className="flex items-center justify-between gap-2 overflow-x-auto rounded-lg bg-surface-container-high/60 p-2 font-mono text-xs text-on-surface">
              <code className="text-primary select-all dark:text-indigo-400">{cmd}</code>
              <button
                type="button"
                onClick={() => handleCopy(cmd, key)}
                className="shrink-0 rounded-md p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
                title="Copy command"
              >
                {copiedKey === key ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
