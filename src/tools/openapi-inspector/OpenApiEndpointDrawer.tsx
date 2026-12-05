import React, { useState } from 'react';
import { Copy, Check, Terminal, FileCode } from 'lucide-react';
import { OpenApiEndpoint } from './types';
import { generateMockFromSchema, generateCurl } from './openapiLogic';
import { copyToClipboard } from '@/lib/clipboard';

interface OpenApiEndpointDrawerProps {
  endpoint: OpenApiEndpoint;
}

export const OpenApiEndpointDrawer: React.FC<OpenApiEndpointDrawerProps> = ({ endpoint }) => {
  const [copiedMock, setCopiedMock] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  const mockData = generateMockFromSchema(endpoint.responseSchema);
  const curlCmd = generateCurl(endpoint);

  const handleCopyMock = async () => {
    const ok = await copyToClipboard(JSON.stringify(mockData, null, 2));
    if (ok) {
      setCopiedMock(true);
      setTimeout(() => setCopiedMock(false), 2000);
    }
  };

  const handleCopyCurl = async () => {
    const ok = await copyToClipboard(curlCmd);
    if (ok) {
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 2000);
    }
  };

  return (
    <div className="space-y-5 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-5">
      {/* Header Info */}
      <div className="space-y-1.5 border-b border-outline-variant/40 pb-3">
        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-1 font-mono text-xs font-bold text-primary">
            {endpoint.method}
          </span>
          <h3 className="font-mono text-sm font-bold break-all text-on-surface">{endpoint.path}</h3>
        </div>
        <p className="text-xs text-outline">{endpoint.summary}</p>
        <div className="mt-1 flex flex-wrap gap-1">
          {endpoint.tags.map((t) => (
            <span
              key={t}
              className="rounded-full border border-outline-variant/40 bg-surface-container px-2 py-0.5 text-[10px] font-semibold text-outline"
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Parameters Table */}
      {endpoint.parameters.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs font-bold tracking-wider text-on-surface uppercase">
            Parameters ({endpoint.parameters.length})
          </span>
          <div className="overflow-x-auto rounded-xl border border-outline-variant/60 bg-surface-container">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-outline-variant/40 text-[10px] font-semibold text-outline uppercase">
                  <th className="p-2.5">Name</th>
                  <th className="p-2.5">In</th>
                  <th className="p-2.5">Type</th>
                  <th className="p-2.5">Required</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40 font-mono">
                {endpoint.parameters.map((p) => (
                  <tr key={p.name}>
                    <td className="p-2.5 font-bold text-on-surface">{p.name}</td>
                    <td className="p-2.5 text-outline">{p.in}</td>
                    <td className="p-2.5 text-primary">{p.type}</td>
                    <td className="p-2.5">
                      {p.required ? (
                        <span className="text-[10px] font-bold text-error">YES</span>
                      ) : (
                        <span className="text-[10px] text-outline">optional</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Generated Mock Response */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-on-surface uppercase">
            <FileCode className="h-3.5 w-3.5 text-primary" />
            <span>Mock Response JSON ({endpoint.responseStatus})</span>
          </div>
          <button
            type="button"
            onClick={handleCopyMock}
            className="flex items-center gap-1 rounded-lg border border-outline-variant/60 bg-surface-container px-2.5 py-1 text-xs font-semibold text-on-surface transition-all hover:bg-surface-container-high"
          >
            {copiedMock ? (
              <Check className="h-3 w-3 text-emerald-500" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            <span>{copiedMock ? 'Copied' : 'Copy Mock'}</span>
          </button>
        </div>
        <pre className="max-h-48 overflow-x-auto rounded-xl border border-outline-variant/60 bg-surface-container p-3.5 font-mono text-xs leading-relaxed text-on-surface">
          {JSON.stringify(mockData, null, 2)}
        </pre>
      </div>

      {/* Generated cURL command */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-on-surface uppercase">
            <Terminal className="h-3.5 w-3.5 text-primary" />
            <span>Ready-to-use cURL</span>
          </div>
          <button
            type="button"
            onClick={handleCopyCurl}
            className="flex items-center gap-1 rounded-lg border border-outline-variant/60 bg-surface-container px-2.5 py-1 text-xs font-semibold text-on-surface transition-all hover:bg-surface-container-high"
          >
            {copiedCurl ? (
              <Check className="h-3 w-3 text-emerald-500" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            <span>{copiedCurl ? 'Copied' : 'Copy cURL'}</span>
          </button>
        </div>
        <pre className="overflow-x-auto rounded-xl border border-outline-variant/60 bg-surface-container p-3.5 font-mono text-xs leading-relaxed text-on-surface">
          {curlCmd}
        </pre>
      </div>
    </div>
  );
};
