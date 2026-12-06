import React from 'react';
import { Command } from 'cmdk';
import { CornerDownLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Icon } from '@/components/atoms/Icon';
import { ToolDefinition, CategoryDefinition } from '@/registry/types';

export const ITEM_SELECTION_CLASSES =
  'flex items-center justify-between px-3.5 py-2.5 rounded-xl cursor-pointer transition-all duration-100 ' +
  'text-on-surface hover:bg-surface-container-high ' +
  'aria-selected:bg-primary-container aria-selected:text-on-primary-container aria-selected:font-semibold aria-selected:shadow-sm ' +
  'data-[selected=true]:bg-primary-container data-[selected=true]:text-on-primary-container data-[selected=true]:font-semibold data-[selected=true]:shadow-sm';

interface ToolItemProps {
  tool: ToolDefinition;
  prefix?: 'tool' | 'recent';
  onSelect: () => void;
}

export const PaletteToolItem: React.FC<ToolItemProps> = ({ tool, prefix = 'tool', onSelect }) => {
  return (
    <Command.Item
      value={`${tool.name} ${tool.keywords.join(' ')} (${prefix}:${tool.id})`}
      onSelect={onSelect}
      className={ITEM_SELECTION_CLASSES}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-container-high text-primary">
          <Icon name={tool.iconName} className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium sm:text-sm">{tool.name}</p>
          <p className="truncate text-[11px] text-on-surface-variant opacity-80">
            {tool.description}
          </p>
        </div>
      </div>

      <div className="ml-3 flex shrink-0 items-center gap-2">
        <span className="rounded-md border border-outline-variant/50 bg-surface-container px-2 py-0.5 font-mono text-[10px] text-on-surface-variant uppercase">
          {tool.category}
        </span>
        <CornerDownLeft className="h-3.5 w-3.5 opacity-60" />
      </div>
    </Command.Item>
  );
};

interface CategoryItemProps {
  category: CategoryDefinition;
  onSelect: () => void;
}

export const PaletteCategoryItem: React.FC<CategoryItemProps> = ({ category, onSelect }) => {
  return (
    <Command.Item
      value={`${category.name} (category:${category.id})`}
      onSelect={onSelect}
      className={ITEM_SELECTION_CLASSES}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-container-high text-primary">
          <Icon name={category.iconName} className="h-4 w-4" />
        </div>
        <div>
          <p className="text-xs font-medium sm:text-sm">{category.name}</p>
          <p className="line-clamp-1 text-[11px] text-on-surface-variant">{category.description}</p>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 opacity-60" />
    </Command.Item>
  );
};

interface ActionItemProps {
  label: string;
  value: string;
  description?: string;
  onSelect: () => void;
}

export const PaletteActionItem: React.FC<ActionItemProps> = ({
  label,
  value,
  description,
  onSelect,
}) => {
  return (
    <Command.Item value={value} onSelect={onSelect} className={ITEM_SELECTION_CLASSES}>
      <div className="flex min-w-0 flex-col pr-2">
        <span className="text-xs font-medium sm:text-sm">{label}</span>
        {description && (
          <span className="truncate text-[11px] text-on-surface-variant opacity-75">
            {description}
          </span>
        )}
      </div>
      <ArrowRight className="ml-auto h-3.5 w-3.5 shrink-0 opacity-60" />
    </Command.Item>
  );
};
