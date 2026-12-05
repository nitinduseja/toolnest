import React from 'react';
import { History, Trash2 } from 'lucide-react';
import { KeyEventRecord } from './types';
import { getKeyDisplay } from './keycodeLogic';

interface KeyHistoryListProps {
  history: KeyEventRecord[];
  activeId?: string;
  onSelect: (item: KeyEventRecord) => void;
  onClear: () => void;
}

export const KeyHistoryList: React.FC<KeyHistoryListProps> = ({
  history,
  activeId,
  onSelect,
  onClear,
}) => {
  if (history.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-on-surface uppercase">
          <History className="h-3.5 w-3.5 text-primary" />
          <span>Recent Key Events ({history.length})</span>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="flex items-center gap-1 text-xs text-outline transition-colors hover:text-error"
          title="Clear history"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear</span>
        </button>
      </div>

      <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto p-1">
        {history.map((item) => {
          const isActive = item.id === activeId;
          const display = getKeyDisplay(item.key);
          const hasModifiers = item.ctrlKey || item.altKey || item.shiftKey || item.metaKey;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item)}
              className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-mono text-xs transition-all ${
                isActive
                  ? 'border-primary bg-primary text-white shadow-xs'
                  : 'border-outline-variant/60 bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              {hasModifiers && (
                <span className="font-sans text-[10px] font-semibold opacity-75">
                  {[
                    item.ctrlKey && 'Ctrl',
                    item.altKey && 'Alt',
                    item.shiftKey && 'Shift',
                    item.metaKey && 'Cmd',
                  ]
                    .filter(Boolean)
                    .join('+')}
                  +
                </span>
              )}
              <span className="font-bold">{display}</span>
              <span
                className={`py-0.2 rounded px-1 text-[10px] ${
                  isActive ? 'bg-white/20 text-white' : 'bg-surface-container-highest text-outline'
                }`}
              >
                {item.keyCode}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
