import React from 'react';
import { Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { AssertionRule, AssertionType } from './types';

export interface AssertionsEditorProps {
  assertions: AssertionRule[];
  onChange: (assertions: AssertionRule[]) => void;
}

const PRESETS: { type: AssertionType; label: string; defaultVal?: string }[] = [
  { type: 'status-200', label: 'Status is 200' },
  { type: 'status-2xx', label: 'Status is 2xx' },
  { type: 'time-under', label: 'Time < 500ms', defaultVal: '500' },
  { type: 'is-json', label: 'Is Valid JSON' },
  { type: 'body-contains', label: 'Body contains...', defaultVal: 'id' },
];

const createAssertionRule = (type: AssertionType, targetValue?: string): AssertionRule => ({
  id: `rule_${Date.now()}_${Math.random()}`,
  type,
  targetValue,
  enabled: true,
});

export const AssertionsEditor: React.FC<AssertionsEditorProps> = ({ assertions, onChange }) => {
  const handleAddPreset = (type: AssertionType, defaultVal?: string) => {
    onChange([...assertions, createAssertionRule(type, defaultVal)]);
  };

  const handleUpdate = (id: string, updates: Partial<AssertionRule>) => {
    onChange(assertions.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  };

  const handleDelete = (id: string) => {
    onChange(assertions.filter((a) => a.id !== id));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-semibold text-outline">
        <span>RESPONSE ASSERTIONS / TESTS ({assertions.filter((a) => a.enabled).length})</span>
      </div>

      {/* Quick Add Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] text-outline">Add test:</span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => handleAddPreset(p.type, p.defaultVal)}
            className="flex items-center gap-1 rounded border border-outline-variant bg-surface-container px-2 py-0.5 text-[11px] text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Plus className="h-3 w-3 text-primary" />
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      {assertions.length === 0 ? (
        <div className="flex items-center gap-2 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 text-xs text-outline">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          <span>
            Add tests above to automatically assert status codes, response time, and payload values.
          </span>
        </div>
      ) : (
        <div className="space-y-1.5">
          {assertions.map((rule) => (
            <div key={rule.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={rule.enabled}
                onChange={(e) => handleUpdate(rule.id, { enabled: e.target.checked })}
                className="h-4 w-4 rounded border-outline-variant text-primary"
              />
              <span className="w-44 shrink-0 truncate rounded bg-surface-container px-2 py-1 text-xs font-semibold text-on-surface">
                {PRESETS.find((p) => p.type === rule.type)?.label || rule.type}
              </span>
              {(rule.type === 'time-under' || rule.type === 'body-contains') && (
                <input
                  type="text"
                  value={rule.targetValue || ''}
                  onChange={(e) => handleUpdate(rule.id, { targetValue: e.target.value })}
                  placeholder={
                    rule.type === 'time-under' ? 'Max milliseconds' : 'Substring to match'
                  }
                  className="flex-1 rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1 font-mono text-xs text-on-surface focus:outline-hidden"
                />
              )}
              <button
                type="button"
                onClick={() => handleDelete(rule.id)}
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
