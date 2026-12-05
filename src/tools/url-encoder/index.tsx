import React, { useState, useMemo } from 'react';
import { Copy, Check, Trash2, ArrowUpDown, Info, AlertTriangle } from 'lucide-react';
import { encodeUrl, decodeUrl, UrlMode } from './urlLogic';
import { copyToClipboard } from '@/lib/clipboard';

export const UrlEncoderTool: React.FC = () => {
  const [action, setAction] = useState<'encode' | 'decode'>('encode');
  const [mode, setMode] = useState<UrlMode>('component');
  const [input, setInput] = useState('https://example.com/api?search=hello world&filter=code');
  const [copied, setCopied] = useState(false);

  const { output, error } = useMemo(() => {
    if (!input) {
      return { output: '', error: null as string | null };
    }
    try {
      const result = action === 'encode' ? encodeUrl(input, mode) : decodeUrl(input, mode);
      return { output: result, error: null as string | null };
    } catch (err: unknown) {
      return {
        output: '',
        error: err instanceof Error ? err.message : 'Transformation failed',
      };
    }
  }, [input, action, mode]);

  const handleSwap = () => {
    setInput(output);
    setAction((prev) => (prev === 'encode' ? 'decode' : 'encode'));
  };

  const handleCopy = async () => {
    if (!output) return;
    const ok = await copyToClipboard(output);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-4">
      {/* Notice explanation */}
      <div className="flex items-center gap-2.5 rounded-xl border border-outline-variant bg-surface-container-low p-3 text-xs text-on-surface-variant">
        <Info className="h-4 w-4 shrink-0 text-primary" />
        <span>
          <strong>Component vs Full URI:</strong> &quot;Component&quot; encodes all delimiters (
          <code>&amp;</code>, <code>=</code>, <code>/</code>, <code>?</code>) making text safe as a
          query parameter value. &quot;Full URI&quot; preserves valid protocol and path separators.
        </span>
      </div>

      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-outline-variant/40 bg-surface-container p-0.5">
            <button
              type="button"
              onClick={() => setAction('encode')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                action === 'encode'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Encode
            </button>
            <button
              type="button"
              onClick={() => setAction('decode')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                action === 'decode'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Decode
            </button>
          </div>

          <div className="flex rounded-lg border border-outline-variant/40 bg-surface-container p-0.5">
            <button
              type="button"
              onClick={() => setMode('component')}
              className={`rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                mode === 'component'
                  ? 'bg-primary font-semibold text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              URI Component
            </button>
            <button
              type="button"
              onClick={() => setMode('full')}
              className={`rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                mode === 'full'
                  ? 'bg-primary font-semibold text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Full URI
            </button>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            disabled={!output}
            className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-on-surface disabled:opacity-40"
            title="Swap Input & Output"
          >
            <ArrowUpDown className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput('')}
            className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-red-500"
            title="Clear"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <div className="h-4 w-px bg-outline-variant" />
          <button
            type="button"
            onClick={handleCopy}
            disabled={!output}
            className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant/60 bg-surface px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container disabled:opacity-40"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Editor Panels */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <label className="block px-1 text-xs font-medium text-outline">
            {action === 'encode' ? 'Raw URI / String (Input)' : 'Percent-Encoded URI (Input)'}
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type or paste URL text..."
            className="h-72 w-full resize-y rounded-xl border border-outline-variant bg-surface-container-low p-4 font-mono text-xs text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary-container focus:outline-none sm:h-80"
          />
        </div>

        <div className="space-y-2">
          <label className="block px-1 text-xs font-medium text-outline">
            {action === 'encode' ? 'Percent-Encoded Output' : 'Decoded String Output'}
          </label>
          <textarea
            readOnly
            value={output}
            placeholder="Result will appear here..."
            className="h-72 w-full resize-y rounded-xl border border-outline-variant bg-surface-container-lowest p-4 font-mono text-xs text-on-surface placeholder:text-outline focus:outline-none sm:h-80"
          />
        </div>
      </div>
    </div>
  );
};

export default UrlEncoderTool;
