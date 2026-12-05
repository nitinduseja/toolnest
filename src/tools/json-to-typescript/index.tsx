import React, { useState, useMemo, useCallback } from 'react';
import { Copy, Check, Download, Trash2, AlertTriangle, FileCode2, Sparkles } from 'lucide-react';
import { generateTypeScript, generateZodSchema } from './schemaLogic';
import { copyToClipboard } from '@/lib/clipboard';
import { downloadFile } from '@/lib/downloads';
import { CrossToolHandoffButton } from '@/components/molecules/CrossToolHandoffButton';
import { useToolHandoff } from '@/lib/handoff/crossToolHandoff';

const SAMPLE_JSON = `{
  "id": 1042,
  "username": "alex_developer",
  "email": "alex@example.dev",
  "isVerified": true,
  "roles": ["admin", "contributor"],
  "profile": {
    "displayName": "Alex Rivera",
    "avatarUrl": "https://avatars.example.com/alex.png",
    "reputation": 4950
  },
  "settings": {
    "theme": "dark",
    "notifications": {
      "email": true,
      "push": false
    }
  }
}`;

export const JsonToTypescriptTool: React.FC = () => {
  const [jsonInput, setJsonInput] = useState<string>(SAMPLE_JSON);
  const [format, setFormat] = useState<'interface' | 'type' | 'zod'>('interface');
  const [rootName, setRootName] = useState<string>('User');
  const [exportTypes, setExportTypes] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  useToolHandoff('json-to-typescript', (payload) => {
    if (payload) {
      setJsonInput(payload);
    }
  });

  const handoffTargets = useMemo(
    () => [
      {
        toolId: 'json-formatter',
        label: 'Format JSON',
        description: 'Prettify and validate JSON structure',
      },
      {
        toolId: 'data-chart',
        label: 'Visualize Chart',
        description: 'Plot charts and summarize datasets',
      },
    ],
    []
  );

  const getHandoffData = useCallback(() => jsonInput, [jsonInput]);

  const result = useMemo(() => {
    if (format === 'zod') {
      return generateZodSchema(jsonInput, { rootName, exportTypes });
    }
    return generateTypeScript(jsonInput, {
      rootName,
      outputFormat: format,
      exportTypes,
    });
  }, [jsonInput, format, rootName, exportTypes]);

  const handleCopy = async () => {
    if (!result.code) return;
    const ok = await copyToClipboard(result.code);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!result.code) return;
    const ext = format === 'zod' ? 'schema.ts' : 'types.ts';
    downloadFile(result.code, {
      filename: `${rootName.toLowerCase() || 'types'}.${ext}`,
      mimeType: 'text/typescript',
    });
  };

  return (
    <div className="space-y-4">
      {/* Controls & Configuration Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Format selector */}
          <div className="flex items-center gap-1 rounded-xl border border-outline-variant/60 bg-surface-container-high p-1">
            <button
              type="button"
              onClick={() => setFormat('interface')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                format === 'interface'
                  ? 'bg-primary-container text-on-primary-container shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              TS Interface
            </button>
            <button
              type="button"
              onClick={() => setFormat('type')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                format === 'type'
                  ? 'bg-primary-container text-on-primary-container shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              TS Type
            </button>
            <button
              type="button"
              onClick={() => setFormat('zod')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                format === 'zod'
                  ? 'bg-primary-container text-on-primary-container shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Zod Schema
            </button>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="root-name" className="text-xs font-medium text-outline">
              Root Name:
            </label>
            <input
              id="root-name"
              type="text"
              value={rootName}
              onChange={(e) => setRootName(e.target.value)}
              placeholder="e.g. User"
              className="h-8 w-28 rounded-lg border border-outline-variant bg-surface px-2.5 font-mono text-xs text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-on-surface select-none">
            <input
              type="checkbox"
              checked={exportTypes}
              onChange={(e) => setExportTypes(e.target.checked)}
              className="rounded border-outline-variant text-primary focus:ring-primary"
            />
            <span>Export Declarations</span>
          </label>
        </div>

        <div className="flex items-center gap-2">
          <CrossToolHandoffButton
            sourceToolId="json-to-typescript"
            targets={handoffTargets}
            getData={getHandoffData}
          />
          <button
            type="button"
            onClick={() => setJsonInput(SAMPLE_JSON)}
            className="rounded-lg px-2.5 py-1.5 text-xs text-on-surface-variant transition-colors hover:bg-surface-container"
          >
            Sample
          </button>
          <button
            type="button"
            onClick={() => setJsonInput('')}
            className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-red-500"
            title="Clear Input"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <div className="h-4 w-px bg-outline-variant" />
          <button
            type="button"
            onClick={handleCopy}
            disabled={!result.code}
            className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container disabled:opacity-40"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!result.code}
            className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-on-surface disabled:opacity-40"
            title="Download Typescript file"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>

      {result.error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{result.error}</span>
        </div>
      )}

      {/* Split Editors */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1 text-xs text-outline">
            <span className="font-medium text-on-surface">JSON Input Payload</span>
            <span className="font-mono text-[11px]">{jsonInput.length} chars</span>
          </div>
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder="Paste raw JSON object or array here..."
            className="h-80 w-full resize-y rounded-xl border border-outline-variant bg-surface-container-low p-4 font-mono text-xs text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary-container focus:outline-none sm:h-96"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between px-1 text-xs text-outline">
            <span className="font-medium text-on-surface">
              {format === 'zod' ? 'Generated Zod Schema' : 'Generated TypeScript'}
            </span>
            <div className="flex items-center gap-1.5 font-mono text-[11px] text-outline">
              <FileCode2 className="h-3.5 w-3.5 text-primary" />
              <span>{format.toUpperCase()}</span>
            </div>
          </div>
          <textarea
            readOnly
            value={result.code}
            placeholder="Generated TypeScript interfaces or Zod schema will appear here..."
            className="h-80 w-full resize-y rounded-xl border border-outline-variant bg-surface-container-lowest p-4 font-mono text-xs text-on-surface placeholder:text-outline focus:outline-none sm:h-96"
          />
        </div>
      </div>

      {/* Tip footer */}
      <div className="flex items-center gap-2 px-1 text-[11px] text-outline">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" />
        <span>
          Schema generator recursively maps object properties, arrays, and primitive datatypes into
          clean, idiomatic TypeScript definitions.
        </span>
      </div>
    </div>
  );
};

export default JsonToTypescriptTool;
