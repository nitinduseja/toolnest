import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Compass, Search, Layers, MoreHorizontal, Star, Clock } from 'lucide-react';
import { useFavorites } from '@/features/favorites/useFavorites';
import { useRecentTools } from '@/features/recent-tools/useRecentTools';

interface MobileFloatingNavProps {
  onOpenCommandPalette: () => void;
  onOpenCategories: () => void;
}

export const MobileFloatingNav: React.FC<MobileFloatingNavProps> = ({
  onOpenCommandPalette,
  onOpenCategories,
}) => {
  const location = useLocation();
  const { favorites } = useFavorites();
  const { recentToolIds } = useRecentTools();
  const [moreOpen, setMoreOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const favoriteCount = favorites.length;
  const recentCount = recentToolIds.length;

  const isHome = location.pathname === '/';
  const isExplore = location.pathname === '/tools';
  const isFavorites = location.pathname === '/favorites';
  const isRecent = location.pathname === '/recent';
  const isMoreActive = isFavorites || isRecent || moreOpen;

  // Click outside and escape handler to dismiss More popover
  useEffect(() => {
    if (!moreOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreOpen]);

  return (
    <nav
      aria-label="Mobile bottom navigation dock"
      className="glass-dock fixed right-4 bottom-4 left-4 z-40 mx-auto flex max-w-sm items-center justify-around rounded-2xl p-1.5 shadow-2xl shadow-black/15 md:hidden"
    >
      {/* 1. Home Link */}
      <Link
        to="/"
        className={`flex flex-col items-center justify-center rounded-xl p-2 text-[10px] font-medium transition-colors ${
          isHome ? 'font-bold text-primary' : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        <Home className="mb-0.5 h-5 w-5" />
        <span>Home</span>
      </Link>

      {/* 2. Explore Catalog Link */}
      <Link
        to="/tools"
        className={`flex flex-col items-center justify-center rounded-xl p-2 text-[10px] font-medium transition-colors ${
          isExplore ? 'font-bold text-primary' : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        <Compass className="mb-0.5 h-5 w-5" />
        <span>Explore</span>
      </Link>

      {/* 3. Elevated Floating Center Search Button */}
      <div className="relative -mt-5 flex items-center justify-center">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="flex h-12 w-12 -translate-y-1 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary to-indigo-600 text-white shadow-xl ring-4 shadow-primary/35 ring-surface transition-all hover:scale-105 active:scale-95 dark:ring-surface"
          aria-label="Search tools with command palette"
          title="Search tools (⌘K)"
        >
          <Search className="h-5 w-5" />
        </button>
      </div>

      {/* 4. Categories Quick Sheet Trigger */}
      <button
        type="button"
        onClick={onOpenCategories}
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl p-2 text-[10px] font-medium text-on-surface-variant transition-colors hover:text-on-surface"
      >
        <Layers className="mb-0.5 h-5 w-5" />
        <span>Categories</span>
      </button>

      {/* 5. More (Three-Dot) Popover Menu */}
      <div className="relative" ref={popoverRef}>
        <button
          type="button"
          onClick={() => setMoreOpen(!moreOpen)}
          aria-expanded={moreOpen}
          aria-label="More navigation options"
          className={`relative flex cursor-pointer flex-col items-center justify-center rounded-xl p-2 text-[10px] font-medium transition-colors ${
            isMoreActive
              ? 'font-bold text-primary'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <MoreHorizontal className="mb-0.5 h-5 w-5" />
          <span>More</span>
          {favoriteCount > 0 && (
            <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-amber-400" />
          )}
        </button>

        {/* More Popover Menu */}
        {moreOpen && (
          <div className="animate-in fade-in slide-in-from-bottom-2 absolute right-0 bottom-full z-50 mb-3 w-48 space-y-1 rounded-2xl border border-outline-variant/80 bg-surface p-1.5 shadow-2xl shadow-black/25 duration-150 select-none dark:bg-surface-container-lowest">
            <div className="flex items-center justify-between border-b border-outline-variant/40 px-3 py-1.5 font-mono text-[10px] tracking-wider text-outline uppercase">
              <span>Quick Library</span>
            </div>

            <Link
              to="/favorites"
              onClick={() => setMoreOpen(false)}
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                isFavorites
                  ? 'bg-primary-container font-semibold text-on-primary-container'
                  : 'text-on-surface hover:bg-surface-container'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Star
                  className={`h-4 w-4 ${
                    favoriteCount > 0 ? 'fill-amber-400 text-amber-500' : 'text-outline'
                  }`}
                />
                <span>Favorites</span>
              </div>
              {favoriteCount > 0 && (
                <span className="rounded-full bg-surface-container px-1.5 py-0.5 font-mono text-[10px] font-bold text-on-surface-variant">
                  {favoriteCount}
                </span>
              )}
            </Link>

            <Link
              to="/recent"
              onClick={() => setMoreOpen(false)}
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                isRecent
                  ? 'bg-primary-container font-semibold text-on-primary-container'
                  : 'text-on-surface hover:bg-surface-container'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-outline" />
                <span>Recent Tools</span>
              </div>
              {recentCount > 0 && (
                <span className="rounded-full bg-surface-container px-1.5 py-0.5 font-mono text-[10px] font-bold text-on-surface-variant">
                  {recentCount}
                </span>
              )}
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};
