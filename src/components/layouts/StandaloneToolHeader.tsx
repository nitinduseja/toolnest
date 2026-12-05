import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Columns2, Star, Maximize2, Minimize2, Search, HelpCircle, Layers } from 'lucide-react';
import { ToolDefinition } from '@/registry/types';
import { CATEGORY_MAP } from '@/registry/categories';
import { Icon } from '@/components/atoms/Icon';
import { BrandLogo } from '@/components/atoms/BrandLogo';
import { ThemeToggle } from '@/features/theme/ThemeToggle';
import { useFavorites } from '@/features/favorites/useFavorites';

interface StandaloneToolHeaderProps {
  tool: ToolDefinition;
  isSplit: boolean;
  onToggleSplit: () => void;
  onOpenCommandPalette: () => void;
  onOpenShortcuts: () => void;
  onOpenWorkspaces: () => void;
}

export const StandaloneToolHeader: React.FC<StandaloneToolHeaderProps> = ({
  tool,
  isSplit,
  onToggleSplit,
  onOpenCommandPalette,
  onOpenShortcuts,
  onOpenWorkspaces,
}) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const favorite = isFavorite(tool.id);
  const category = CATEGORY_MAP.get(tool.category);

  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleNativeFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <header className="glass-dock z-30 flex h-13 shrink-0 items-center justify-between border-b border-outline-variant/60 px-2.5 select-none sm:px-6">
      {/* Left: Back to Hub + Tool identity */}
      <div className="flex min-w-0 items-center gap-1.5 pr-2 sm:gap-3">
        <Link
          to="/"
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-lg p-1.5 text-xs font-semibold text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface sm:px-2.5 sm:py-1.5"
          title="Return to Toolnest Hub (Esc)"
        >
          <BrandLogo className="h-4 w-4 shrink-0 rounded-xs" />
          <span className="hidden sm:inline">Hub</span>
        </Link>

        <div className="h-4 w-px shrink-0 bg-outline-variant" />

        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary-container/15 text-primary sm:h-7 sm:w-7">
            <Icon name={tool.iconName} className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <h1 className="xs:max-w-[170px] max-w-[120px] truncate text-xs font-bold text-on-surface sm:max-w-none sm:text-sm">
              {tool.name}
            </h1>
            {category && (
              <span className="hidden truncate rounded-full bg-surface-container px-2 py-0.5 text-[10px] font-medium text-on-surface-variant md:inline-block">
                {category.name}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Center: Command Palette quick-switcher on desktop & tablet */}
      <div className="hidden items-center justify-center md:flex">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="inline-flex items-center gap-2 rounded-full border border-outline-variant/60 bg-surface-container px-3 py-1 text-xs text-on-surface-variant transition-colors hover:bg-surface-container-high"
          title="Switch tool or search (⌘K)"
        >
          <Search className="h-3 w-3 text-outline" />
          <span className="text-[11px]">Quick Switcher</span>
          <kbd className="py-0.2 rounded border border-outline-variant bg-surface px-1.5 font-mono text-[9px] text-outline">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right: Actions */}
      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
        {/* Mobile-only compact search icon button */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="rounded-lg p-2 text-outline transition-colors hover:bg-surface-container hover:text-on-surface md:hidden"
          title="Search tools (⌘K)"
          aria-label="Search tools with command palette"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Workspaces modal toggle */}
        <button
          type="button"
          onClick={onOpenWorkspaces}
          title="Multi-Tool Workspaces & Presets"
          className="hidden cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface sm:flex"
        >
          <Layers className="h-3.5 w-3.5 text-primary" />
          <span className="hidden lg:inline">Workspaces</span>
        </button>

        {/* Desktop/Tablet Split View toggle */}
        <button
          type="button"
          onClick={onToggleSplit}
          title="Toggle Dual Tool Split View (Alt+S)"
          className={`hidden cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors sm:flex ${
            isSplit
              ? 'bg-primary font-semibold text-on-primary shadow-xs'
              : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
          }`}
        >
          <Columns2 className="h-3.5 w-3.5" />
          <span className="hidden md:inline">{isSplit ? 'Close Split' : 'Split View'}</span>
        </button>

        {/* Favorite toggle */}
        <button
          type="button"
          onClick={() => toggleFavorite(tool.id)}
          aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
          className="rounded-lg p-2 text-outline transition-colors hover:bg-surface-container hover:text-amber-500"
          title={favorite ? 'Favorited' : 'Add to Favorites'}
        >
          <Star className={`h-4 w-4 ${favorite ? 'fill-amber-400 text-amber-500' : ''}`} />
        </button>

        {/* Native fullscreen (desktop/tablet) */}
        <button
          type="button"
          onClick={toggleNativeFullscreen}
          className="hidden rounded-lg p-2 text-outline transition-colors hover:bg-surface-container hover:text-on-surface sm:block"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Canvas'}
          aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Canvas'}
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>

        {/* Theme mode toggle */}
        <ThemeToggle />

        {/* Shortcuts modal (desktop/tablet) */}
        <button
          type="button"
          onClick={onOpenShortcuts}
          className="hidden rounded-lg p-2 text-outline transition-colors hover:bg-surface-container hover:text-on-surface sm:block"
          title="Keyboard Shortcuts (?)"
          aria-label="Open keyboard shortcuts"
        >
          <HelpCircle className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};
