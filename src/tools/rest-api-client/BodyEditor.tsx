import React, { useState } from 'react';
import { Sparkles, Plus, Trash2 } from 'lucide-react';
import { BodyType, KeyValueItem } from './types';

export interface BodyEditorProps {
  bodyType: BodyType;
  bodyContent: string;
  formParams: KeyValueItem[];
  onBodyTypeChange: (bt: BodyType) => void;
  onBodyContentChange: (content: string) => void;
  onFormParamsChange: (params: KeyValueItem[]) => void;
}

const BODY_TYPES: { id: BodyType; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'json', label: 'JSON' },
  { id: 'form', label: 'Form URL-Encoded' },
  { id: 'raw', label: 'Raw Text / XML' },
];

export const BodyEditor: React.FC<BodyEditorProps> = ({
  bodyType,
  bodyContent,
  formParams,
  onBodyTypeChange,
  onBodyContentChange,
  onFormParamsChange,
}) => {
  const [jsonError, setJsonError] = useState<string | null>(null);

  const formatJson = () => {
    try {
      setJsonError(null);
      const parsed = JSON.parse(bodyContent);
      onBodyContentChange(JSON.stringify(parsed, null, 2));
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  const handleUpdateForm = (id: string, updates: Partial<KeyValueItem>) => {
    onFormParamsChange(formParams.map((f) => (f.id === id ? { ...f, ...updates } : f)));
  };

  const handleAddForm = () => {
    const newItem: KeyValueItem = {
      id: `form_${Date.now()}_${Math.random()}`,
      key: '',
      value: '',
      enabled: true,
    };
    onFormParamsChange([...formParams, newItem]);
  };

  return (
    <div className="space-y-3">
      {/* Type Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {BODY_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onBodyTypeChange(t.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                bodyType === t.id
                  ? 'border-primary bg-primary text-on-primary shadow-xs'
                  : 'border-outline-variant bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {bodyType === 'json' && (
          <button
            type="button"
            onClick={formatJson}
            className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Prettify JSON</span>
          </button>
        )}
      </div>

      {bodyType === 'none' && (
        <p className="py-2 text-xs text-outline italic">
          No request body will be sent with this request.
        </p>
      )}

      {(bodyType === 'json' || bodyType === 'raw') && (
        <div className="space-y-1.5">
          <textarea
            value={bodyContent}
            onChange={(e) => onBodyContentChange(e.target.value)}
            rows={8}
            placeholder={
              bodyType === 'json'
                ? '{\n  "key": "value"\n}'
                : 'Raw request body (text, XML, GraphQL, etc.)'
            }
            className="w-full resize-y rounded-xl border border-outline-variant bg-surface-container-lowest p-3 font-mono text-xs text-on-surface focus:border-primary focus:outline-hidden"
          />
          {jsonError && <p className="text-xs font-semibold text-red-500">{jsonError}</p>}
        </div>
      )}

      {bodyType === 'form' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-outline">
            <span>FORM FIELDS</span>
            <button
              type="button"
              onClick={handleAddForm}
              className="flex items-center gap-1 text-primary hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Field</span>
            </button>
          </div>
          {formParams.map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={item.enabled}
                onChange={(e) => handleUpdateForm(item.id, { enabled: e.target.checked })}
                className="h-4 w-4 rounded border-outline-variant text-primary"
              />
              <input
                type="text"
                value={item.key}
                onChange={(e) => handleUpdateForm(item.id, { key: e.target.value })}
                placeholder="Field Name"
                className="min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1.5 font-mono text-xs text-on-surface focus:outline-hidden"
              />
              <input
                type="text"
                value={item.value}
                onChange={(e) => handleUpdateForm(item.id, { value: e.target.value })}
                placeholder="Field Value"
                className="min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1.5 font-mono text-xs text-on-surface focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => onFormParamsChange(formParams.filter((f) => f.id !== item.id))}
                className="rounded-lg p-1.5 text-outline hover:text-red-500"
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
