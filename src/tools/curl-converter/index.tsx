import React, { useState, useMemo, useCallback } from 'react';
import { Copy, Check, Download, Trash2, AlertTriangle, Code2, Sparkles } from 'lucide-react';
import { convertCurl, TargetLanguage } from './curlLogic';
import { copyToClipboard } from '@/lib/clipboard';
import { downloadFile } from '@/lib/downloads';
import { CrossToolHandoffButton } from '@/components/molecules/CrossToolHandoffButton';
import { useToolHandoff } from '@/lib/handoff/crossToolHandoff';

const SAMPLES = {
  post: `curl -X POST https://api.example.com/v1/users \\
  -H "Authorization: Bearer dev_token_12345" \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Ada Lovelace","email":"ada@computing.org","role":"lead"}'`,
  get: `curl "https://api.github.com/users/torvalds/repos?sort=updated&per_page=5" \\
  -H "Accept: application/vnd.github.v3+json" \\
  -H "User-Agent: Toolnest-App"`,
  auth: `curl -u "admin:secretPass" https://httpbin.org/basic-auth/admin/secretPass`,
};

export const CurlConverterTool: React.FC = () => {
  const [curlInput, setCurlInput] = useState<string>(SAMPLES.post);
  const [targetLang, setTargetLang] = useState<TargetLanguage>('fetch');
  const [copied, setCopied] = useState<boolean>(false);

  useToolHandoff('curl-converter', (payload) => {
    if (payload) {
      setCurlInput(payload);
    }
  });

  const handoffTargets = useMemo(
    () => [
      {
        toolId: 'rest-api-client',
        label: 'Test in REST Client',
        description: 'Import and test this request in REST API client',
      },
    ],
    []
  );

  const getHandoffData = useCallback(() => curlInput, [curlInput]);

  const result = useMemo(() => {
    return convertCurl(curlInput, targetLang);
  }, [curlInput, targetLang]);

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
    const extMap: Record<TargetLanguage, string> = {
      fetch: 'js',
      axios: 'js',
      python: 'py',
      go: 'go',
      rust: 'rs',
      php: 'php',
      java: 'java',
    };
    downloadFile(result.code, {
      filename: `request.${extMap[targetLang]}`,
      mimeType: 'text/plain',
    });
  };

  return (
    <div className="space-y-4">
      {/* Target Language Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-xl border border-outline-variant/60 bg-surface-container-high p-1">
            {[
              { id: 'fetch', label: 'JS Fetch' },
              { id: 'axios', label: 'Axios' },
              { id: 'python', label: 'Python' },
              { id: 'go', label: 'Go' },
              { id: 'rust', label: 'Rust' },
              { id: 'php', label: 'PHP' },
              { id: 'java', label: 'Java' },
            ].map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => setTargetLang(lang.id as TargetLanguage)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  targetLang === lang.id
                    ? 'bg-primary-container text-on-primary-container shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-outline">
            <span>Preset:</span>
            <button
              type="button"
              onClick={() => setCurlInput(SAMPLES.post)}
              className="rounded border border-outline-variant bg-surface px-2 py-1 text-[11px] text-on-surface transition-colors hover:bg-surface-container"
            >
              POST JSON
            </button>
            <button
              type="button"
              onClick={() => setCurlInput(SAMPLES.get)}
              className="rounded border border-outline-variant bg-surface px-2 py-1 text-[11px] text-on-surface transition-colors hover:bg-surface-container"
            >
              GET Query
            </button>
            <button
              type="button"
              onClick={() => setCurlInput(SAMPLES.auth)}
              className="rounded border border-outline-variant bg-surface px-2 py-1 text-[11px] text-on-surface transition-colors hover:bg-surface-container"
            >
              Basic Auth
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <CrossToolHandoffButton
            sourceToolId="curl-converter"
            targets={handoffTargets}
            getData={getHandoffData}
          />
          <button
            type="button"
            onClick={() => setCurlInput('')}
            className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-red-500"
            title="Clear cURL command"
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
            title="Download code snippet"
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
            <span className="font-medium text-on-surface">cURL Command</span>
            <span className="font-mono text-[11px]">{curlInput.length} chars</span>
          </div>
          <textarea
            value={curlInput}
            onChange={(e) => setCurlInput(e.target.value)}
            placeholder="Paste curl command here (e.g. curl -X POST https://...)..."
            className="h-80 w-full resize-y rounded-xl border border-outline-variant bg-surface-container-low p-4 font-mono text-xs text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary-container focus:outline-none sm:h-96"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between px-1 text-xs text-outline">
            <span className="font-medium text-on-surface">Generated Code Snippet</span>
            <div className="flex items-center gap-1.5 font-mono text-[11px] text-outline">
              <Code2 className="h-3.5 w-3.5 text-primary" />
              <span className="uppercase">{targetLang}</span>
            </div>
          </div>
          <textarea
            readOnly
            value={result.code}
            placeholder="Parsed code snippet will appear here..."
            className="h-80 w-full resize-y rounded-xl border border-outline-variant bg-surface-container-lowest p-4 font-mono text-xs text-on-surface placeholder:text-outline focus:outline-none sm:h-96"
          />
        </div>
      </div>

      {/* Security notice */}
      <div className="flex items-center gap-2 px-1 text-[11px] text-outline">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" />
        <span>
          cURL parsing is executed 100% locally in browser memory. API tokens, authorization
          headers, and cookies never leave your machine.
        </span>
      </div>
    </div>
  );
};

export default CurlConverterTool;
