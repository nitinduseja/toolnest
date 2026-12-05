import React, { useState, useMemo } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { parseStructuredData, computeStructuralDiff, calculateDiffSummary } from './diffLogic';
import { DiffResultsView } from './DiffResultsView';

const SAMPLE_LEFT_JSON = JSON.stringify(
  {
    name: 'Toolnest Studio',
    version: '2.8.0',
    features: ['workspaces', 'pwa', 'dark-mode'],
    config: {
      port: 3000,
      debug: false,
    },
  },
  null,
  2
);

const SAMPLE_RIGHT_YAML = `name: Toolnest Studio Pro
version: '2.9.0'
features:
  - workspaces
  - pwa
  - dark-mode
  - structural-diff
config:
  port: 8080
  telemetry: false
`;

export const JsonYamlDiffTool: React.FC = () => {
  const [leftFormat, setLeftFormat] = useState<'json' | 'yaml'>('json');
  const [rightFormat, setRightFormat] = useState<'json' | 'yaml'>('yaml');
  const [leftInput, setLeftInput] = useState<string>(SAMPLE_LEFT_JSON);
  const [rightInput, setRightInput] = useState<string>(SAMPLE_RIGHT_YAML);

  const leftParsed = useMemo(
    () => parseStructuredData(leftInput, leftFormat),
    [leftInput, leftFormat]
  );
  const rightParsed = useMemo(
    () => parseStructuredData(rightInput, rightFormat),
    [rightInput, rightFormat]
  );

  const diffEntries = useMemo(() => {
    if (leftParsed.error || rightParsed.error) return [];
    if (!leftParsed.data && !rightParsed.data) return [];
    return computeStructuralDiff(leftParsed.data, rightParsed.data);
  }, [leftParsed, rightParsed]);

  const summary = useMemo(() => calculateDiffSummary(diffEntries), [diffEntries]);

  const handleSwap = () => {
    setLeftInput(rightInput);
    setRightInput(leftInput);
    const tempFmt = leftFormat;
    setLeftFormat(rightFormat);
    setRightFormat(tempFmt);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-outline-variant bg-surface-container-low p-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-on-surface">
              JSON / YAML Structural Diff &amp; Patch
            </h2>
            <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
              Studio Tool
            </span>
          </div>
          <p className="mt-0.5 text-xs text-outline">
            Compare JSON and YAML data structures semantically, inspect key-level additions, and
            export RFC 6902 patches.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSwap}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-primary" />
            <span>Swap Panes</span>
          </button>
        </div>
      </div>

      {/* Dual Editor Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left Pane (Original) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-on-surface">Original (Left)</span>
              <div className="flex items-center rounded-lg border border-outline-variant bg-surface text-[11px]">
                <button
                  type="button"
                  onClick={() => setLeftFormat('json')}
                  className={`cursor-pointer rounded px-2 py-0.5 ${leftFormat === 'json' ? 'bg-primary-container font-semibold text-on-primary-container' : 'text-outline'}`}
                >
                  JSON
                </button>
                <button
                  type="button"
                  onClick={() => setLeftFormat('yaml')}
                  className={`cursor-pointer rounded px-2 py-0.5 ${leftFormat === 'yaml' ? 'bg-primary-container font-semibold text-on-primary-container' : 'text-outline'}`}
                >
                  YAML
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLeftInput('')}
              className="cursor-pointer text-xs text-outline hover:text-red-500"
            >
              Clear
            </button>
          </div>

          <textarea
            rows={12}
            value={leftInput}
            onChange={(e) => setLeftInput(e.target.value)}
            placeholder="Paste original JSON or YAML..."
            className="w-full rounded-xl border border-outline-variant bg-surface-container-low p-3.5 font-mono text-xs text-on-surface focus:border-primary focus:outline-hidden"
          />
          {leftParsed.error && (
            <p className="font-mono text-[11px] text-red-500">
              Left syntax error: {leftParsed.error}
            </p>
          )}
        </div>

        {/* Right Pane (Modified) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-on-surface">Modified (Right)</span>
              <div className="flex items-center rounded-lg border border-outline-variant bg-surface text-[11px]">
                <button
                  type="button"
                  onClick={() => setRightFormat('json')}
                  className={`cursor-pointer rounded px-2 py-0.5 ${rightFormat === 'json' ? 'bg-primary-container font-semibold text-on-primary-container' : 'text-outline'}`}
                >
                  JSON
                </button>
                <button
                  type="button"
                  onClick={() => setRightFormat('yaml')}
                  className={`cursor-pointer rounded px-2 py-0.5 ${rightFormat === 'yaml' ? 'bg-primary-container font-semibold text-on-primary-container' : 'text-outline'}`}
                >
                  YAML
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRightInput('')}
              className="cursor-pointer text-xs text-outline hover:text-red-500"
            >
              Clear
            </button>
          </div>

          <textarea
            rows={12}
            value={rightInput}
            onChange={(e) => setRightInput(e.target.value)}
            placeholder="Paste modified JSON or YAML..."
            className="w-full rounded-xl border border-outline-variant bg-surface-container-low p-3.5 font-mono text-xs text-on-surface focus:border-primary focus:outline-hidden"
          />
          {rightParsed.error && (
            <p className="font-mono text-[11px] text-red-500">
              Right syntax error: {rightParsed.error}
            </p>
          )}
        </div>
      </div>

      {/* Structural Diff Results */}
      <DiffResultsView entries={diffEntries} summary={summary} />
    </div>
  );
};

export default JsonYamlDiffTool;
