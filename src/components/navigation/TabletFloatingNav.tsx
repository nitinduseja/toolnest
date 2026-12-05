import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Star, Layers } from 'lucide-react';
import { ThemeToggle } from '@/features/theme/ThemeToggle';
import { BrandLogo } from '@/components/atoms/BrandLogo';
import { useFavorites } from '@/features/favorites/useFavorites';

interface TabletFloatingNavProps {
  onOpenCommandPalette: () => void;
  onOpenCategories: () => void;
  onOpenShortcuts: () => void;
}

export const TabletFloatingNav: React.FC<TabletFloatingNavProps> = ({
  onOpenCommandPalette,
  onOpenCategories,
}) => {
  const location = useLocation();
  const { favorites } = useFavorites();
  const favoriteCount = favorites.length;

  const isHome = location.pathname === '/';
  const isToolsActive = location.pathname.startsWith('/tools');
  const isFavoritesActive = location.pathname === '/favorites';

  return (
    <header className="fixed top-3 right-4 left-4 z-40 mx-auto hidden max-w-2xl md:flex lg:hidden">
      <nav
        aria-label="Tablet primary navigation"
        className="glass-dock flex w-full items-center justify-between rounded-2xl px-4 py-2 shadow-xl shadow-black/5 transition-all dark:shadow-black/40"
      >
        <Link
          to="/"
          className="group flex items-center gap-2 focus:outline-none"
          title="Toolnest Home"
        >
          <BrandLogo className="h-7 w-7 shrink-0 rounded-lg shadow-xs transition-transform group-hover:scale-105" />
          <span className="text-xs font-extrabold tracking-tight text-on-surface">TOOLNEST</span>
        </Link>

        <div className="flex items-center gap-1.5 text-xs">
          <Link
            to="/tools"
            className={`rounded-xl px-3 py-1.5 font-medium transition-colors ${
              isToolsActive
                ? 'bg-primary-container font-semibold text-on-primary-container'
                : 'text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            Explore
          </Link>

          <button
            type="button"
            onClick={onOpenCategories}
            className="flex items-center gap-1 rounded-xl px-3 py-1.5 text-on-surface-variant transition-colors hover:bg-surface-container"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Categories</span>
          </button>

          <Link
            to="/favorites"
            className={`flex items-center gap-1 rounded-xl px-3 py-1.5 font-medium transition-colors ${
              isFavoritesActive
                ? 'bg-primary-container font-semibold text-on-primary-container'
                : 'text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            <Star className="h-3.5 w-3.5" />
            {favoriteCount > 0 && <span>({favoriteCount})</span>}
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {!isHome && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="rounded-xl border border-outline-variant/60 bg-surface-container p-2 text-on-surface-variant hover:bg-surface-container-high"
              title="Search (⌘K)"
              aria-label="Search tools"
            >
              <Search className="h-4 w-4" />
            </button>
          )}
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
};
