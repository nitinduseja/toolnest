import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Command } from 'cmdk';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES } from '@/registry/categories';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { useTheme } from '@/features/theme/useTheme';
import { useRecentTools } from '@/features/recent-tools/useRecentTools';
import { buildQuickActions } from './commandPaletteActions';
import { CommandPaletteHeader } from './CommandPaletteHeader';
import { CommandPaletteTabs, PaletteTab } from './CommandPaletteTabs';
import { PaletteToolItem, PaletteCategoryItem, PaletteActionItem } from './CommandPaletteItem';
import { CommandPaletteEmpty } from './CommandPaletteEmpty';
import { CommandPaletteFooter } from './CommandPaletteFooter';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialQuery?: string;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onOpenChange,
  initialQuery = '',
}) => {
  const navigate = useNavigate();
  const { preference, setPreference } = useTheme();
  const { recentToolIds, clearRecentTools } = useRecentTools();
  const [customSearch, setCustomSearch] = useState<{
    open: boolean;
    initialQuery: string;
    value: string;
  } | null>(null);
  const search =
    customSearch && customSearch.open === open && customSearch.initialQuery === initialQuery
      ? customSearch.value
      : initialQuery;
  const setSearch = useCallback(
    (value: string) => setCustomSearch({ open, initialQuery, value }),
    [open, initialQuery]
  );
  const [activeTab, setActiveTab] = useState<PaletteTab>('all');
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const quickActions = buildQuickActions({
    navigate,
    preference,
    setPreference,
    clearRecentTools,
  });

  // Focus input when dialog opens
  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [open]);

  // Keep search results anchored at the top whenever opening, searching, or switching tabs
  useEffect(() => {
    if (!open) return;
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
    let innerFrame = 0;
    const outerFrame = requestAnimationFrame(() => {
      if (listRef.current) {
        listRef.current.scrollTop = 0;
      }
      innerFrame = requestAnimationFrame(() => {
        if (listRef.current) {
          listRef.current.scrollTop = 0;
        }
      });
    });
    return () => {
      cancelAnimationFrame(outerFrame);
      cancelAnimationFrame(innerFrame);
    };
  }, [open, search, activeTab]);

  // Global shortcut (Ctrl+K / Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  const runAction = useCallback(
    (action: () => void) => {
      onOpenChange(false);
      setSearch('');
      setActiveTab('all');
      action();
    },
    [onOpenChange, setSearch]
  );

  const recentTools = ALL_TOOLS.filter((t) => recentToolIds.includes(t.id));

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Command Palette"
      loop={true}
      className="animate-in fade-in fixed inset-0 z-50 flex items-start justify-center bg-black/35 p-3 pt-8 backdrop-blur-xs duration-150 sm:p-4 sm:pt-16 dark:bg-black/75 dark:backdrop-blur-md"
    >
      <div
        className="animate-in zoom-in-95 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-outline-variant/80 bg-surface shadow-2xl ring-1 ring-black/5 backdrop-blur-2xl duration-150 dark:bg-surface-container-lowest dark:ring-white/10"
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            if (document.activeElement !== inputRef.current) {
              inputRef.current?.focus();
            }
          }
        }}
      >
        {/* Modern Unified Header with Search Input */}
        <CommandPaletteHeader
          search={search}
          onSearchChange={setSearch}
          onClear={() => {
            setSearch('');
            inputRef.current?.focus();
          }}
          onClose={() => onOpenChange(false)}
          inputRef={inputRef}
        />

        {/* Filter Tabs */}
        <CommandPaletteTabs
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            inputRef.current?.focus();
          }}
          hasRecent={recentTools.length > 0}
        />

        {/* Command Results List */}
        <Command.List
          ref={listRef}
          className="max-h-80 space-y-2 overflow-y-auto p-2 text-sm sm:max-h-96"
        >
          <CommandPaletteEmpty
            search={search}
            onClearSearch={() => {
              setSearch('');
              inputRef.current?.focus();
            }}
          />

          {/* Recent Tools (shown on 'all' without query, or specifically in 'recent' tab) */}
          {recentTools.length > 0 &&
            (activeTab === 'recent' ||
              (!search && (activeTab === 'all' || activeTab === 'tools'))) && (
              <Command.Group
                heading="Recent Tools"
                className="px-2 py-1 text-[11px] font-semibold text-outline uppercase"
              >
                {recentTools.map((tool) => (
                  <PaletteToolItem
                    key={`recent-${tool.id}`}
                    tool={tool}
                    prefix="recent"
                    onSelect={() => runAction(() => navigate(`/tools/${tool.slug}`))}
                  />
                ))}
              </Command.Group>
            )}

          {/* Tools List */}
          {(activeTab === 'all' || activeTab === 'tools') && (
            <Command.Group
              heading="Tools"
              className="px-2 py-1 text-[11px] font-semibold text-outline uppercase"
            >
              {ALL_TOOLS.map((tool) => (
                <PaletteToolItem
                  key={tool.id}
                  tool={tool}
                  prefix="tool"
                  onSelect={() => runAction(() => navigate(`/tools/${tool.slug}`))}
                />
              ))}
            </Command.Group>
          )}

          {/* Categories */}
          {(activeTab === 'all' || activeTab === 'categories') && (
            <Command.Group
              heading="Categories"
              className="px-2 py-1 text-[11px] font-semibold text-outline uppercase"
            >
              {CATEGORIES.map((cat) => (
                <PaletteCategoryItem
                  key={cat.id}
                  category={cat}
                  onSelect={() => runAction(() => navigate(`/categories/${cat.slug}`))}
                />
              ))}
            </Command.Group>
          )}

          {/* Actions */}
          {(activeTab === 'all' || activeTab === 'actions') && (
            <Command.Group
              heading="Actions"
              className="px-2 py-1 text-[11px] font-semibold text-outline uppercase"
            >
              {quickActions.map((act) => (
                <PaletteActionItem
                  key={act.val}
                  label={act.label}
                  value={`${act.label} ${act.val}`}
                  description={act.description}
                  onSelect={() => runAction(act.fn)}
                />
              ))}
            </Command.Group>
          )}
        </Command.List>

        {/* Modern Tactile Status Footer */}
        <CommandPaletteFooter />
      </div>
    </Command.Dialog>
  );
};
