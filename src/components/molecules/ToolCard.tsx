import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowRight, X, Columns2 } from 'lucide-react';
import { ToolDefinition } from '@/registry/types';
import { Icon } from '@/components/atoms/Icon';
import { useFavorites } from '@/features/favorites/useFavorites';

interface ToolCardProps {
  tool: ToolDefinition;
  onRemove?: () => void;
  removeLabel?: string;
  onOpenInSplit?: () => void;
}

export const ToolCard: React.FC<ToolCardProps> = ({
  tool,
  onRemove,
  removeLabel,
  onOpenInSplit,
}) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(tool.id);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(tool.id);
  };

  const handleRemoveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onRemove?.();
  };

  const handleNavigateClick = (e: React.MouseEvent) => {
    if ((e.metaKey || e.ctrlKey) && onOpenInSplit) {
      e.preventDefault();
      e.stopPropagation();
      onOpenInSplit();
    }
  };

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-outline-variant bg-surface-container-low p-4 transition-all duration-200 hover:-translate-y-1 hover:border-primary/50 hover:bg-surface-container hover:shadow-xl hover:shadow-primary/5 sm:p-5">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-gradient-to-tr from-primary/10 to-indigo-500/10 text-primary transition-all group-hover:scale-105 group-hover:border-primary/40">
            <Icon name={tool.iconName} className="h-5 w-5" />
          </div>

          <div className="flex items-center gap-1.5">
            {tool.isNew && (
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                New
              </span>
            )}
            {tool.badge && (
              <span className="rounded-full border border-primary/20 bg-surface-container-high px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                {tool.badge}
              </span>
            )}
            <button
              type="button"
              onClick={handleFavoriteClick}
              aria-label={
                favorite ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`
              }
              className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container-high hover:text-amber-500"
            >
              <Star className={`h-4 w-4 ${favorite ? 'fill-amber-400 text-amber-500' : ''}`} />
            </button>
            {onRemove && (
              <button
                type="button"
                onClick={handleRemoveClick}
                aria-label={removeLabel || `Remove ${tool.name}`}
                className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container-high hover:text-red-500"
                title={removeLabel || 'Remove'}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <Link
          to={`/tools/${tool.slug}`}
          onClick={handleNavigateClick}
          className="block focus:outline-none"
        >
          <h3 className="mb-1.5 text-sm font-bold text-on-surface transition-colors group-hover:text-primary">
            {tool.name}
          </h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-on-surface-variant">
            {tool.description}
          </p>
        </Link>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-outline-variant/60 pt-3 text-xs text-outline">
        <span className="text-[11px] font-medium text-outline capitalize">
          {tool.category.replace('-', ' ')}
        </span>
        <div className="flex items-center gap-2">
          {onOpenInSplit && (
            <button
              type="button"
              onClick={onOpenInSplit}
              title="Open in split view (⌘+Click)"
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-outline transition-colors hover:text-primary"
            >
              <Columns2 className="h-3 w-3" />
              <span>Split</span>
            </button>
          )}
          <Link
            to={`/tools/${tool.slug}`}
            onClick={handleNavigateClick}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary transition-transform group-hover:translate-x-0.5"
          >
            <span>Launch</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
};
