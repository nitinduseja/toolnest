import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { KeyValueItem } from './types';

export interface HeadersEditorProps {
  headers: KeyValueItem[];
  onChange: (headers: KeyValueItem[]) => void;
}

const COMMON_HEADERS = [
  'Content-Type',
  'Accept',
  'Authorization',
  'User-Agent',
  'Cache-Control',
  'X-Requested-With',
  'X-API-Key',
];

export const HeadersEditor: React.FC<HeadersEditorProps> = ({ headers, onChange }) => {
  const handleUpdate = (id: string, updates: Partial<KeyValueItem>) => {
    onChange(headers.map((h) => (h.id === id ? { ...h, ...updates } : h)));
  };

  const handleAdd = (defaultKey: string = '') => {
    const newItem: KeyValueItem = {
      id: `head_${Date.now()}_${Math.random()}`,
      key: defaultKey,
      value: '',
      enabled: true,
    };
    onChange([...headers, newItem]);
  };

  const handleDelete = (id: string) => {
    onChange(headers.filter((h) => h.id !== id));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-semibold text-outline">
        <span>REQUEST HEADERS ({headers.filter((h) => h.enabled && h.key).length})</span>
        <button
          type="button"
          onClick={() => handleAdd('')}
          className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Header</span>
        </button>
      </div>

      {/* Quick Header Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] text-outline">Quick add:</span>
        {COMMON_HEADERS.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => handleAdd(ch)}
            className="rounded border border-outline-variant bg-surface-container px-2 py-0.5 text-[11px] text-on-surface transition-colors hover:bg-surface-container-high"
          >
            +{ch}
          </button>
        ))}
      </div>

      {headers.length === 0 ? (
        <p className="py-2 text-xs text-outline italic">No custom request headers configured.</p>
      ) : (
        <div className="space-y-1.5">
          {headers.map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={item.enabled}
                onChange={(e) => handleUpdate(item.id, { enabled: e.target.checked })}
                className="h-4 w-4 cursor-pointer rounded border-outline-variant text-primary focus:ring-primary"
              />
              <input
                type="text"
                value={item.key}
                onChange={(e) => handleUpdate(item.id, { key: e.target.value })}
                placeholder="Header Name"
                className="min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1.5 font-mono text-xs text-on-surface focus:outline-hidden"
              />
              <input
                type="text"
                value={item.value}
                onChange={(e) => handleUpdate(item.id, { value: e.target.value })}
                placeholder="Value"
                className="min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1.5 font-mono text-xs text-on-surface focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-red-500"
                title="Delete header"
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
