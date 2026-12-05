import React from 'react';

export type PaletteTab = 'all' | 'tools' | 'categories' | 'actions' | 'recent';

interface CommandPaletteTabsProps {
  activeTab: PaletteTab;
  onTabChange: (tab: PaletteTab) => void;
  hasRecent: boolean;
}

const TABS: { id: PaletteTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'tools', label: 'Tools' },
  { id: 'categories', label: 'Categories' },
  { id: 'actions', label: 'Actions' },
];

export const CommandPaletteTabs: React.FC<CommandPaletteTabsProps> = ({
  activeTab,
  onTabChange,
  hasRecent,
}) => {
  const allTabs = hasRecent ? [{ id: 'recent' as PaletteTab, label: 'Recent' }, ...TABS] : TABS;

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto border-b border-outline-variant/40 bg-surface-container-low px-4 py-2 text-xs select-none sm:px-6 dark:bg-surface-container-lowest">
      {allTabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            tabIndex={-1}
            onClick={() => onTabChange(tab.id)}
            className={`rounded-lg px-3 py-1 text-xs font-medium transition-all ${
              isActive
                ? 'bg-primary font-semibold text-on-primary shadow-xs'
                : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
