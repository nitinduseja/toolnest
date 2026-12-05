import React, { useEffect } from 'react';
import { X, Keyboard } from 'lucide-react';

export interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ShortcutGroup {
  category: string;
  items: { keys: string[]; description: string }[];
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    category: 'General & Navigation',
    items: [
      { keys: ['⌘', 'K'], description: 'Open Command Palette & Tool Finder' },
      { keys: ['?'], description: 'Open this Keyboard Shortcuts cheat sheet' },
      { keys: ['Ctrl', '/'], description: 'Alternative shortcut for cheat sheet' },
      { keys: ['Esc'], description: 'Close any active modal or drawer' },
    ],
  },
  {
    category: 'Quick Page Jumps',
    items: [
      { keys: ['G', 'then', 'H'], description: 'Go to Home Workspace' },
      { keys: ['G', 'then', 'A'], description: 'Go to All Tools Directory' },
      { keys: ['G', 'then', 'F'], description: 'Go to Favorited Tools' },
      { keys: ['G', 'then', 'R'], description: 'Go to Recent Tools' },
      { keys: ['G', 'then', 'S'], description: 'Go to Settings' },
    ],
  },
  {
    category: 'Dual Tool Workspace',
    items: [
      { keys: ['Alt', 'S'], description: 'Toggle Dual Tool Split View' },
      { keys: ['⌘', 'Click'], description: 'Open tool in split pane' },
    ],
  },
];

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant p-4">
          <div className="flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-primary" />
            <h3 className="text-sm font-bold text-on-surface">Keyboard Shortcuts</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-outline hover:bg-surface-container-high hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Groups */}
        <div className="max-h-[70vh] space-y-4 overflow-y-auto p-4">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.category} className="space-y-2">
              <span className="block text-[11px] font-semibold tracking-wider text-outline uppercase">
                {group.category}
              </span>
              <div className="space-y-1.5">
                {group.items.map((item) => (
                  <div
                    key={item.description}
                    className="flex items-center justify-between rounded-xl border border-outline-variant/60 bg-surface-container-low p-2.5 text-xs"
                  >
                    <span className="text-on-surface">{item.description}</span>
                    <div className="flex shrink-0 items-center gap-1 font-mono">
                      {item.keys.map((k) => (
                        <kbd
                          key={k}
                          className="rounded border border-outline-variant bg-surface-container-high px-2 py-0.5 text-[11px] font-semibold text-on-surface shadow-2xs"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-outline-variant bg-surface-container-low p-3 text-center text-[11px] text-outline">
          Tip: Press{' '}
          <kbd className="rounded border bg-surface-container-high px-1.5 py-0.5 text-on-surface">
            ?
          </kbd>{' '}
          anywhere outside text fields to reopen this menu.
        </div>
      </div>
    </div>
  );
};
