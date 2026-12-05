import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowRight } from 'lucide-react';
import { TOOL_MAP } from '@/registry/tool-registry';
import { ToolDefinition } from '@/registry/types';
import { useFavorites } from '@/features/favorites/useFavorites';
import { DraggableFavoriteGrid } from '@/features/favorites/DraggableFavoriteGrid';

export const FavoritesPage: React.FC = () => {
  const { favorites, reorderFavorites, moveFavorite } = useFavorites();

  const favoriteTools = useMemo(
    () =>
      favorites
        .map((id) => TOOL_MAP.get(id))
        .filter((tool): tool is ToolDefinition => Boolean(tool)),
    [favorites]
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
          <h1 className="text-2xl font-bold tracking-tight text-on-surface">Starred Favorites</h1>
        </div>
        <p className="text-xs text-on-surface-variant sm:text-sm">
          Drag cards or use arrows to reorder your pinned utilities. Stored safely in your local
          browser.
        </p>
      </div>

      {favoriteTools.length > 0 ? (
        <DraggableFavoriteGrid
          tools={favoriteTools}
          onReorder={reorderFavorites}
          onMoveStep={moveFavorite}
        />
      ) : (
        <div className="space-y-3 rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest/50 py-20 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-500">
            <Star className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-semibold text-on-surface">No favorites starred yet</h3>
          <p className="mx-auto max-w-sm text-xs text-on-surface-variant">
            Click the star icon on any tool card or tool page to pin it here for instant access.
          </p>
          <div className="pt-2">
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-3 py-1.5 text-xs font-semibold text-on-primary-container transition-opacity hover:opacity-95"
            >
              <span>Explore All Tools</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
