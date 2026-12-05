import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { KeyValueItem } from './types';

export interface QueryParamsEditorProps {
  params: KeyValueItem[];
  onChange: (params: KeyValueItem[]) => void;
}

export const QueryParamsEditor: React.FC<QueryParamsEditorProps> = ({ params, onChange }) => {
  const handleUpdate = (id: string, updates: Partial<KeyValueItem>) => {
    onChange(params.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  };

  const handleAdd = () => {
    const newItem: KeyValueItem = {
      id: `param_${Date.now()}_${Math.random()}`,
      key: '',
      value: '',
      enabled: true,
    };
    onChange([...params, newItem]);
  };

  const handleDelete = (id: string) => {
    onChange(params.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-semibold text-outline">
        <span>QUERY PARAMETERS ({params.filter((p) => p.enabled && p.key).length})</span>
        <button
          type="button"
          onClick={handleAdd}
          className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Parameter</span>
        </button>
      </div>

      {params.length === 0 ? (
        <p className="py-2 text-xs text-outline italic">
          No query parameters added. Click &quot;Add Parameter&quot; to append URL query keys.
        </p>
      ) : (
        <div className="space-y-1.5">
          {params.map((item) => (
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
                placeholder="Key"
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
                title="Delete parameter"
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
