import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Star, Clock, Layers, HelpCircle } from 'lucide-react';
import { ThemeToggle } from '@/features/theme/ThemeToggle';
import { BrandLogo } from '@/components/atoms/BrandLogo';
import { useFavorites } from '@/features/favorites/useFavorites';
import { useRecentTools } from '@/features/recent-tools/useRecentTools';

interface DesktopFloatingNavProps {
  onOpenCommandPalette: () => void;
  onOpenCategories: () => void;
  onOpenShortcuts: () => void;
}

export const DesktopFloatingNav: React.FC<DesktopFloatingNavProps> = ({
  onOpenCommandPalette,
  onOpenCategories,
  onOpenShortcuts,
}) => {
  const location = useLocation();
  const { favorites } = useFavorites();
  const { recentToolIds } = useRecentTools();
  const favoriteCount = favorites.length;

  const isHome = location.pathname === '/';
  const isToolsActive = location.pathname.startsWith('/tools');
  const isFavoritesActive = location.pathname === '/favorites';
  const isRecentActive = location.pathname === '/recent';

  return (
    <header className="fixed top-4 left-1/2 z-40 hidden -translate-x-1/2 lg:block">
      <nav
        aria-label="Desktop primary navigation"
        className="glass-dock flex items-center gap-3 rounded-full py-2 pr-3 pl-4 shadow-2xl shadow-black/5 transition-all duration-200 hover:border-outline dark:shadow-black/40"
      >
        {/* Brand Logo & Name */}
        <Link
          to="/"
          className="group flex items-center gap-2 pr-2 focus:outline-none"
          title="Toolnest Home"
        >
          <BrandLogo className="h-7 w-7 shrink-0 rounded-lg shadow-xs transition-transform group-hover:scale-105" />
          <span className="bg-gradient-to-r from-on-surface via-on-surface to-primary bg-clip-text text-xs font-extrabold tracking-tight text-on-surface">
            TOOLNEST
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-1 text-xs">
          <Link
            to="/tools"
            className={`rounded-full px-3 py-1.5 font-medium transition-all ${
              isToolsActive
                ? 'bg-primary-container font-semibold text-on-primary-container shadow-xs'
                : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            Explore
          </Link>

          <button
            type="button"
            onClick={onOpenCategories}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium text-on-surface-variant transition-all hover:bg-surface-container hover:text-on-surface"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Categories</span>
          </button>

          <Link
            to="/favorites"
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium transition-all ${
              isFavoritesActive
                ? 'bg-primary-container font-semibold text-on-primary-container shadow-xs'
                : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <Star className="h-3.5 w-3.5" />
            <span>Favorites</span>
            {favoriteCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 font-mono text-[10px] font-bold text-zinc-950">
                {favoriteCount}
              </span>
            )}
          </Link>

          <Link
            to="/recent"
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium transition-all ${
              isRecentActive
                ? 'bg-primary-container font-semibold text-on-primary-container shadow-xs'
                : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Recent</span>
            {recentToolIds.length > 0 && (
              <span
                aria-hidden="true"
                data-testid="recent-activity-dot"
                className="h-1.5 w-1.5 rounded-full bg-primary"
              />
            )}
          </Link>
        </div>

        {/* Vertical Divider */}
        <div className="h-4 w-px bg-outline-variant" />

        {/* Command Palette Trigger Button (displayed on all portal pages except Home) */}
        {!isHome && (
          <>
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="flex items-center gap-2 rounded-full border border-outline-variant/60 bg-surface-container px-3 py-1.5 text-xs text-on-surface-variant transition-colors hover:bg-surface-container-high"
              title="Open Command Palette (Ctrl+K or ⌘K)"
            >
              <Search className="h-3.5 w-3.5 text-outline" />
              <span className="text-[11px] font-medium">Search...</span>
              <kbd className="rounded border border-outline-variant bg-surface px-1.5 py-0.5 font-mono text-[10px] text-outline">
                ⌘K
              </kbd>
            </button>
            <div className="h-4 w-px bg-outline-variant" />
          </>
        )}

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Keyboard Shortcuts Trigger */}
        <button
          type="button"
          onClick={onOpenShortcuts}
          className="rounded-full p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
          title="Keyboard Shortcuts (?)"
          aria-label="Open keyboard shortcuts"
        >
          <HelpCircle className="h-4 w-4" />
        </button>
      </nav>
    </header>
  );
};
