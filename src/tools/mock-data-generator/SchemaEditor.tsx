import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { FieldConfig, FIELD_TYPE_OPTIONS, FieldType } from './mockDataLogic';

interface SchemaEditorProps {
  fields: FieldConfig[];
  onAddField: () => void;
  onRemoveField: (id: string) => void;
  onUpdateField: (id: string, updates: Partial<FieldConfig>) => void;
}

export const SchemaEditor: React.FC<SchemaEditorProps> = ({
  fields,
  onAddField,
  onRemoveField,
  onUpdateField,
}) => {
  return (
    <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold tracking-wider text-outline uppercase">
          Schema Fields ({fields.length})
        </h2>
        <button
          type="button"
          onClick={onAddField}
          className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Field</span>
        </button>
      </div>

      <div className="space-y-2">
        {fields.map((field) => (
          <div
            key={field.id}
            className="flex items-center gap-2 rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-2"
          >
            <input
              type="text"
              value={field.name}
              onChange={(e) => onUpdateField(field.id, { name: e.target.value })}
              placeholder="Field name"
              className="h-8 min-w-0 flex-1 rounded-md border border-outline-variant bg-surface-container-low px-2.5 font-mono text-xs text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
            />

            <select
              value={field.type}
              onChange={(e) => onUpdateField(field.id, { type: e.target.value as FieldType })}
              className="h-8 cursor-pointer rounded-md border border-outline-variant bg-surface-container-low px-2.5 text-xs text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
            >
              {FIELD_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onRemoveField(field.id)}
              disabled={fields.length <= 1}
              className="rounded-md p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-red-400 disabled:opacity-30"
              title="Remove Field"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
