import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowRight } from 'lucide-react';
import { TOOL_MAP } from '@/registry/tool-registry';
import { ToolDefinition } from '@/registry/types';
import { useFavorites } from '@/features/favorites/useFavorites';
import { DraggableFavoriteGrid } from '@/features/favorites/DraggableFavoriteGrid';

export const PinnedFavoritesSection: React.FC = () => {
  const { favorites, reorderFavorites, moveFavorite } = useFavorites();

  const pinnedTools = useMemo(
    () =>
      favorites
        .map((id) => TOOL_MAP.get(id))
        .filter((tool): tool is ToolDefinition => Boolean(tool)),
    [favorites]
  );

  if (pinnedTools.length === 0) return null;

  return (
    <section className="relative z-10 space-y-5" aria-label="Pinned Favorites">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-500 uppercase">
            <Star className="h-3.5 w-3.5 fill-amber-400" />
            <span>Pinned Quick Access</span>
          </div>
          <h2 className="text-xl font-black tracking-tight text-on-surface sm:text-2xl">
            Your Favorite Utilities
          </h2>
          <p className="mt-0.5 text-xs text-on-surface-variant">
            Drag and drop cards or click arrows to customize your dashboard order.
          </p>
        </div>

        <Link
          to="/favorites"
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-outline-variant bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface transition-colors hover:border-primary/50 sm:self-auto"
        >
          <span>Manage Favorites ({pinnedTools.length})</span>
          <ArrowRight className="h-3.5 w-3.5 text-primary" />
        </Link>
      </div>

      <DraggableFavoriteGrid
        tools={pinnedTools}
        onReorder={reorderFavorites}
        onMoveStep={moveFavorite}
        columnsClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      />
    </section>
  );
};
