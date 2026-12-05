import React, { useState } from 'react';
import { Plus, Trash2, Check, FileJson, Sliders } from 'lucide-react';
import { QueryParamItem, paramsToJson } from './urlLogic';
import { copyToClipboard } from '@/lib/clipboard';

export interface QueryParamsTableProps {
  params: QueryParamItem[];
  onChange: (params: QueryParamItem[]) => void;
}

export const QueryParamsTable: React.FC<QueryParamsTableProps> = ({ params, onChange }) => {
  const [copiedJson, setCopiedJson] = useState<boolean>(false);

  const handleToggle = (id: string) => {
    onChange(params.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p)));
  };

  const handleUpdate = (id: string, field: 'key' | 'value', val: string) => {
    onChange(params.map((p) => (p.id === id ? { ...p, [field]: val } : p)));
  };

  const handleRemove = (id: string) => {
    onChange(params.filter((p) => p.id !== id));
  };

  const handleAdd = () => {
    const newId = `param_${Date.now()}`;
    onChange([...params, { id: newId, key: '', value: '', enabled: true }]);
  };

  const handleCopyJson = async () => {
    const json = paramsToJson(params);
    const ok = await copyToClipboard(JSON.stringify(json, null, 2));
    if (ok) {
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold tracking-wider text-outline uppercase">
            Query Parameters ({params.filter((p) => p.enabled).length}/{params.length})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyJson}
            disabled={params.length === 0}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-40"
          >
            {copiedJson ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <FileJson className="h-3.5 w-3.5" />
            )}
            <span>Copy JSON</span>
          </button>
          <button
            type="button"
            onClick={handleAdd}
            className="flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Param</span>
          </button>
        </div>
      </div>

      {params.length === 0 ? (
        <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest p-6 text-center text-xs text-outline">
          No query parameters detected. Click &quot;Add Param&quot; or paste a URL with query
          arguments.
        </div>
      ) : (
        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {params.map((p) => (
            <div
              key={p.id}
              className={`flex items-center gap-2 rounded-lg border p-2 text-xs transition-colors ${
                p.enabled
                  ? 'border-outline-variant/60 bg-surface-container-lowest'
                  : 'border-outline-variant/30 bg-surface-container-lowest/40 opacity-60'
              }`}
            >
              <input
                type="checkbox"
                checked={p.enabled}
                onChange={() => handleToggle(p.id)}
                title={p.enabled ? 'Disable parameter' : 'Enable parameter'}
                className="shrink-0 cursor-pointer rounded accent-primary"
              />
              <input
                type="text"
                value={p.key}
                placeholder="Key"
                onChange={(e) => handleUpdate(p.id, 'key', e.target.value)}
                className="w-1/3 min-w-[80px] rounded-md border border-outline-variant/50 bg-surface-container p-1.5 font-mono text-on-surface focus:border-primary focus:outline-hidden"
              />
              <span className="font-mono text-outline">=</span>
              <input
                type="text"
                value={p.value}
                placeholder="Value"
                onChange={(e) => handleUpdate(p.id, 'value', e.target.value)}
                className="flex-1 rounded-md border border-outline-variant/50 bg-surface-container p-1.5 font-mono text-on-surface focus:border-primary focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => handleRemove(p.id)}
                title="Remove parameter"
                className="shrink-0 rounded-md p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-error"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
