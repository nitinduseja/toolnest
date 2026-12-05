import React, { useState, useCallback, useMemo } from 'react';
import { Database, Copy, Check, Trash2, Download, Sparkles, Minimize2 } from 'lucide-react';
import { formatSql, minifySql, getSampleSql, KeywordCase, IndentSize } from './sqlLogic';
import { copyToClipboard } from '@/lib/clipboard';
import { downloadFile } from '@/lib/downloads';
import { CrossToolHandoffButton } from '@/components/molecules/CrossToolHandoffButton';
import { useToolHandoff } from '@/lib/handoff/crossToolHandoff';

export const SqlFormatterTool: React.FC = () => {
  const [input, setInput] = useState<string>(getSampleSql());
  const [keywordCase, setKeywordCase] = useState<KeywordCase>('upper');
  const [indent, setIndent] = useState<IndentSize>('2');
  const [copied, setCopied] = useState<boolean>(false);

  useToolHandoff('sql-formatter', (payload) => {
    if (payload) {
      setInput(payload);
    }
  });

  const handoffTargets = useMemo(
    () => [
      {
        toolId: 'sql-to-schema',
        label: 'Generate Schema',
        description: 'Convert SQL DDL to TypeScript, Prisma, or Zod schemas',
      },
    ],
    []
  );

  const [overrideState, setOverrideState] = useState<{
    input: string;
    keywordCase: KeywordCase;
    indent: IndentSize;
    output: string;
  } | null>(null);

  const formattedOutput = useMemo(() => {
    if (!input.trim()) return '';
    return formatSql(input, { keywordCase, indent });
  }, [input, keywordCase, indent]);

  const output =
    overrideState &&
    overrideState.input === input &&
    overrideState.keywordCase === keywordCase &&
    overrideState.indent === indent
      ? overrideState.output
      : formattedOutput;

  const getHandoffData = useCallback(() => output || input, [output, input]);

  const handleMinify = () => {
    if (!input.trim()) return;
    setOverrideState({ input, keywordCase, indent, output: minifySql(input) });
  };

  const handleCopy = async () => {
    if (!output) return;
    const ok = await copyToClipboard(output);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!output) return;
    downloadFile(output, {
      filename: 'query.sql',
      mimeType: 'text/plain;charset=utf-8',
    });
  };

  return (
    <div className="space-y-4">
      {/* Notice Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 shrink-0 text-primary" />
          <span>
            <strong>Client-Side SQL Engine:</strong> Formats, indents, and beautifies SQL queries
            in-browser with zero network transmission.
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setInput(getSampleSql())}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Sample</span>
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            disabled={!input}
            className="rounded p-1 text-outline transition-colors hover:bg-surface-container hover:text-red-400 disabled:opacity-40"
            title="Clear SQL"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Formatting Options Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          {/* Keyword Casing Selector */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-outline uppercase">
              Keyword Case
            </span>
            <div className="flex rounded-lg border border-outline-variant/40 bg-surface-container p-0.5">
              <button
                type="button"
                onClick={() => setKeywordCase('upper')}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  keywordCase === 'upper'
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                UPPER
              </button>
              <button
                type="button"
                onClick={() => setKeywordCase('lower')}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  keywordCase === 'lower'
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                lower
              </button>
              <button
                type="button"
                onClick={() => setKeywordCase('preserve')}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  keywordCase === 'preserve'
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Preserve
              </button>
            </div>
          </div>

          {/* Indent Selector */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-outline uppercase">
              Indent
            </span>
            <div className="flex rounded-lg border border-outline-variant/40 bg-surface-container p-0.5">
              {(['2', '4', 'tab'] as IndentSize[]).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setIndent(size)}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    indent === size
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {size === 'tab' ? 'Tab' : `${size} Spaces`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <CrossToolHandoffButton
            sourceToolId="sql-formatter"
            targets={handoffTargets}
            getData={getHandoffData}
          />
          <button
            type="button"
            onClick={handleMinify}
            disabled={!input}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-3 py-1.5 font-medium text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-40"
            title="Collapse into a single line"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            <span>Minify</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!output}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-3 py-1.5 font-medium text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-40"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!output}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-3 py-1.5 font-medium text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-40"
            title="Download .sql file"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Editor & Preview Panes */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Input Editor */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <label className="text-xs font-semibold tracking-wider text-outline uppercase">
              Input SQL Query
            </label>
            <span className="font-mono text-[11px] text-outline">
              {input.length} chars • {input ? input.split('\n').length : 0} lines
            </span>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste raw SQL query here..."
            className="h-80 w-full resize-y rounded-xl border border-outline-variant bg-surface-container-low p-4 font-mono text-xs text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary-container focus:outline-none sm:h-[460px]"
          />
        </div>

        {/* Formatted Output */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <label className="text-xs font-semibold tracking-wider text-outline uppercase">
              Formatted SQL
            </label>
            <span className="font-mono text-[11px] text-outline">
              {output.length} chars • {output ? output.split('\n').length : 0} lines
            </span>
          </div>
          <textarea
            readOnly
            value={output}
            placeholder="Formatted query will appear here..."
            className="h-80 w-full resize-y rounded-xl border border-outline-variant bg-surface-container-lowest p-4 font-mono text-xs text-on-surface placeholder:text-outline focus:outline-none sm:h-[460px]"
          />
        </div>
      </div>
    </div>
  );
};

export default SqlFormatterTool;
