import React, { useState, useCallback } from 'react';
import { Copy, Check, RefreshCw, Download, Sparkles } from 'lucide-react';
import { generateIdBatch, IdType } from './uuidLogic';
import { copyToClipboard } from '@/lib/clipboard';
import { downloadFile } from '@/lib/downloads';

export const UuidGeneratorTool: React.FC = () => {
  const [idType, setIdType] = useState<IdType>('uuid-v4');
  const [quantity, setQuantity] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [noHyphens, setNoHyphens] = useState(false);
  const [nanoLength, setNanoLength] = useState(21);
  const [outputFormat, setOutputFormat] = useState<'plain' | 'json' | 'comma'>('plain');
  const [ids, setIds] = useState<string[]>(() =>
    generateIdBatch({
      type: 'uuid-v4',
      count: 5,
      uppercase: false,
      noHyphens: false,
      nanoLength: 21,
    })
  );
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const regenerate = useCallback(
    (overrides?: {
      type?: IdType;
      count?: number;
      uppercase?: boolean;
      noHyphens?: boolean;
      nanoLength?: number;
    }) => {
      const batch = generateIdBatch({
        type: overrides?.type ?? idType,
        count: overrides?.count ?? quantity,
        uppercase: overrides?.uppercase ?? uppercase,
        noHyphens: overrides?.noHyphens ?? noHyphens,
        nanoLength: overrides?.nanoLength ?? nanoLength,
      });
      setIds(batch);
    },
    [idType, quantity, uppercase, noHyphens, nanoLength]
  );

  const getFormattedExport = useCallback(() => {
    if (outputFormat === 'json') {
      return JSON.stringify(ids, null, 2);
    }
    if (outputFormat === 'comma') {
      return ids.join(', ');
    }
    return ids.join('\n');
  }, [ids, outputFormat]);

  const handleCopySingle = async (val: string, index: number) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1500);
    }
  };

  const handleCopyAll = async () => {
    const text = getFormattedExport();
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  const handleDownload = () => {
    const content = getFormattedExport();
    const ext = outputFormat === 'json' ? 'json' : 'txt';
    downloadFile(content, { filename: `${idType}-list.${ext}` });
  };

  return (
    <div className="space-y-4">
      {/* Type Selector Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-outline-variant bg-surface-container-low p-1">
        {[
          { id: 'uuid-v4', label: 'UUID v4', desc: 'Random RFC 4122' },
          { id: 'uuid-v7', label: 'UUID v7', desc: 'Time-Ordered RFC 9562' },
          { id: 'nanoid', label: 'NanoID', desc: 'Compact URL-safe' },
          { id: 'ulid', label: 'ULID', desc: 'Lexicographically Sortable' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              const nextType = item.id as IdType;
              setIdType(nextType);
              regenerate({ type: nextType });
            }}
            className={`flex flex-col rounded-lg px-3.5 py-1.5 text-left text-xs transition-all ${
              idType === item.id
                ? 'bg-primary-container font-semibold text-on-primary-container shadow-xs'
                : 'font-medium text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
            }`}
          >
            <span>{item.label}</span>
            <span className="text-[10px] font-normal opacity-75">{item.desc}</span>
          </button>
        ))}
      </div>

      {/* Configuration Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-outline">Count:</span>
            <select
              value={quantity}
              onChange={(e) => {
                const nextCount = Number(e.target.value);
                setQuantity(nextCount);
                regenerate({ count: nextCount });
              }}
              className="h-8 rounded-lg border border-outline-variant bg-surface px-2.5 text-xs text-on-surface focus:outline-none"
            >
              {[1, 5, 10, 20, 50, 100].map((num) => (
                <option key={num} value={num}>
                  {num} IDs
                </option>
              ))}
            </select>
          </div>

          {idType === 'nanoid' && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-outline">Length:</span>
              <input
                type="number"
                min={4}
                max={64}
                value={nanoLength}
                onChange={(e) => {
                  const nextLen = Math.max(4, Math.min(64, Number(e.target.value)));
                  setNanoLength(nextLen);
                  regenerate({ nanoLength: nextLen });
                }}
                className="h-8 w-16 rounded-lg border border-outline-variant bg-surface px-2 text-center font-mono text-xs text-on-surface focus:outline-none"
              />
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-outline">Format:</span>
            <select
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value as 'plain' | 'json' | 'comma')}
              className="h-8 rounded-lg border border-outline-variant bg-surface px-2.5 text-xs text-on-surface focus:outline-none"
            >
              <option value="plain">Lines (Plain Text)</option>
              <option value="json">JSON Array</option>
              <option value="comma">Comma Separated</option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-on-surface select-none">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(e) => {
                const nextUppercase = e.target.checked;
                setUppercase(nextUppercase);
                regenerate({ uppercase: nextUppercase });
              }}
              className="rounded border-outline-variant text-primary focus:ring-primary"
            />
            <span>Uppercase</span>
          </label>

          {(idType === 'uuid-v4' || idType === 'uuid-v7') && (
            <label className="flex cursor-pointer items-center gap-1.5 text-xs text-on-surface select-none">
              <input
                type="checkbox"
                checked={noHyphens}
                onChange={(e) => {
                  const nextNoHyphens = e.target.checked;
                  setNoHyphens(nextNoHyphens);
                  regenerate({ noHyphens: nextNoHyphens });
                }}
                className="rounded border-outline-variant text-primary focus:ring-primary"
              />
              <span>No Hyphens</span>
            </label>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => regenerate()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-3 py-1.5 text-xs font-semibold text-on-primary-container shadow-sm transition-opacity hover:opacity-95"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Regenerate</span>
          </button>

          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container"
          >
            {copiedAll ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copiedAll ? 'Copied All' : 'Copy All'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
            title="Download list"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* UUIDs Display List */}
      <div className="divide-y divide-outline-variant/60 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-low">
        {ids.map((id, idx) => (
          <div
            key={`${id}-${idx}`}
            className="flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-surface-container/60"
          >
            <div className="flex items-center gap-3">
              <span className="w-6 text-right font-mono text-xs text-outline select-none">
                {idx + 1}.
              </span>
              <span className="font-mono text-xs tracking-wider text-on-surface selection:bg-primary-container/20">
                {id}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleCopySingle(id, idx)}
              className="rounded-md p-1.5 text-outline transition-colors hover:bg-surface-container-high hover:text-primary"
              title="Copy ID"
            >
              {copiedIndex === idx ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Helpful Spec Notice */}
      <div className="flex items-center gap-2 px-1 text-[11px] text-outline">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" />
        <span>
          {idType === 'uuid-v7' &&
            'UUID v7 encodes a 48-bit timestamp at the beginning, making it ideal for primary keys in B-Tree indexed databases.'}
          {idType === 'uuid-v4' &&
            'UUID v4 generates 122 cryptographically random bits with negligible collision probability.'}
          {idType === 'nanoid' &&
            'NanoID is URL-safe, compact, and provides equal or better collision resistance than UUID with fewer characters.'}
          {idType === 'ulid' &&
            'ULID uses Crockford 32-character alphabet, avoiding ambiguous letters like I, L, O, and U.'}
        </span>
      </div>
    </div>
  );
};

export default UuidGeneratorTool;
