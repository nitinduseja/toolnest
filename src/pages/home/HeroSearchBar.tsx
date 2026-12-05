import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, CornerDownLeft } from 'lucide-react';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { CATEGORIES } from '@/registry/categories';
import { Icon } from '@/components/atoms/Icon';

interface HeroSearchBarProps {
  onOpenCommandPalette: (initialQuery?: string) => void;
}

const QUICK_PICKS = [
  { name: 'JSON Formatter', slug: 'json-formatter' },
  { name: 'Regex Tester', slug: 'regex-tester' },
  { name: 'REST Client', slug: 'rest-api-client' },
  { name: 'cURL Converter', slug: 'curl-converter' },
  { name: 'UUID Generator', slug: 'uuid-generator' },
  { name: 'Subnet Calc', slug: 'subnet-calculator' },
];

export const HeroSearchBar: React.FC<HeroSearchBarProps> = ({ onOpenCommandPalette }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [selection, setSelection] = useState<{ query: string; index: number }>({
    query: '',
    index: -1,
  });
  const selectedIndex = selection.query === query ? selection.index : -1;
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter matching tools
  const matchingTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return ALL_TOOLS.filter((t) => {
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
      );
    }).slice(0, 6);
  }, [query]);

  // Click outside to dismiss suggestions
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (matchingTools.length > 0) {
        setSelection((prev) => {
          const current = prev.query === query ? prev.index : -1;
          return { query, index: (current + 1) % matchingTools.length };
        });
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (matchingTools.length > 0) {
        setSelection((prev) => {
          const current = prev.query === query ? prev.index : -1;
          return { query, index: current <= 0 ? matchingTools.length - 1 : current - 1 };
        });
      }
    } else if (e.key === 'Enter') {
      if (selectedIndex >= 0 && selectedIndex < matchingTools.length) {
        e.preventDefault();
        setIsFocused(false);
        navigate(`/tools/${matchingTools[selectedIndex].slug}`);
      } else if (query.trim()) {
        e.preventDefault();
        setIsFocused(false);
        navigate(`/tools?q=${encodeURIComponent(query.trim())}`);
      }
    } else if (e.key === 'Escape') {
      setIsFocused(false);
      inputRef.current?.blur();
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsFocused(false);
    if (query.trim()) {
      navigate(`/tools?q=${encodeURIComponent(query.trim())}`);
    } else {
      onOpenCommandPalette('');
    }
  };

  const isDropdownOpen = isFocused && query.trim().length > 0;

  return (
    <div
      ref={containerRef}
      className={`relative mx-auto w-full max-w-2xl space-y-3 transition-all ${
        isDropdownOpen ? 'z-50' : 'z-20'
      }`}
    >
      <div className="relative z-30">
        {/* Search Input Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="glass-card relative flex items-center rounded-2xl border border-outline-variant/80 bg-surface shadow-xl shadow-black/5 backdrop-blur-xl transition-all duration-200 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 hover:border-primary/50 dark:bg-surface-container-lowest dark:shadow-black/40"
        >
          <Search className="pointer-events-none ml-4 h-5 w-5 shrink-0 text-outline transition-colors group-focus-within:text-primary" />

          {/* Text Input - explicitly type="text" to prevent browser rendering its own native cancel X */}
          <input
            ref={inputRef}
            type="text"
            inputMode="search"
            role="searchbox"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search 36+ tools, categories, or press ⌘K..."
            aria-label="Search developer tools"
            autoComplete="off"
            enterKeyHint="search"
            className="h-14 w-full bg-transparent pr-3 pl-3 text-sm text-on-surface placeholder:text-outline/70 focus:outline-none sm:text-base [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
          />

          {/* Single Dedicated Clear Button */}
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="mr-1 rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
              aria-label="Clear search input"
              title="Clear query"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {/* Command Palette Hotkey Badge */}
          <button
            type="button"
            onClick={() => onOpenCommandPalette(query)}
            className="mr-2 hidden items-center gap-1 rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1 font-mono text-[11px] font-medium text-outline transition-all hover:border-primary/40 hover:text-on-surface sm:inline-flex"
            title="Open Command Palette (⌘K)"
          >
            <span>⌘K</span>
          </button>

          {/* Primary Search Submit Button */}
          <button
            type="submit"
            className="mr-2 shrink-0 cursor-pointer rounded-xl bg-gradient-to-r from-primary to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-primary/25 transition-all hover:from-primary/95 hover:to-indigo-500 hover:shadow-lg active:scale-95"
          >
            Search
          </button>
        </form>

        {/* Live Dropdown Search Results - Positioned directly below form with elevated z-index & solid background */}
        {isDropdownOpen && (
          <div className="animate-in fade-in slide-in-from-top-2 absolute top-full right-0 left-0 z-50 mt-2 max-h-[360px] space-y-1 overflow-y-auto overscroll-contain rounded-2xl border border-outline-variant/80 bg-surface p-2 text-left shadow-[0_25px_60px_rgba(0,0,0,0.35)] duration-150 sm:max-h-[420px] dark:bg-surface-container-lowest dark:shadow-[0_25px_70px_rgba(0,0,0,0.65)]">
            {matchingTools.length > 0 ? (
              <>
                <div className="flex items-center justify-between border-b border-outline-variant/40 px-3 py-1.5 pb-1.5 font-mono text-[10px] tracking-wider text-outline uppercase">
                  <span>Matching Tools</span>
                  <span>{matchingTools.length} found</span>
                </div>
                <div className="space-y-1 pt-1">
                  {matchingTools.map((tool, idx) => {
                    const isSelected = idx === selectedIndex;
                    const catDef = CATEGORIES.find((c) => c.id === tool.category);
                    const categoryTitle = catDef ? catDef.name : tool.category;

                    return (
                      <Link
                        key={tool.id}
                        to={`/tools/${tool.slug}`}
                        onClick={() => setIsFocused(false)}
                        className={`group flex items-start justify-between rounded-xl p-3 transition-all sm:items-center ${
                          isSelected
                            ? 'bg-primary-container font-semibold text-on-primary-container shadow-xs'
                            : 'text-on-surface hover:bg-surface-container'
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
                          <div
                            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors sm:mt-0 ${
                              isSelected
                                ? 'bg-primary text-white shadow-xs'
                                : 'bg-surface-container-high text-primary'
                            }`}
                          >
                            <Icon name={tool.iconName} className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs leading-snug font-semibold text-on-surface sm:text-sm">
                                {tool.name}
                              </span>
                              <span className="rounded-md border border-outline-variant/40 bg-surface-container px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-on-surface-variant uppercase">
                                {categoryTitle}
                              </span>
                            </div>
                            <p className="line-clamp-2 text-[11px] leading-relaxed text-on-surface-variant opacity-85 sm:text-xs">
                              {tool.description}
                            </p>
                          </div>
                        </div>

                        <div className="ml-4 hidden shrink-0 items-center gap-1.5 self-center text-outline transition-colors group-hover:text-primary sm:flex">
                          <span className="text-[10px] font-medium opacity-0 transition-opacity group-hover:opacity-100">
                            Launch
                          </span>
                          <CornerDownLeft className="h-3.5 w-3.5 opacity-70" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
                <div className="flex flex-col justify-between gap-1 border-t border-outline-variant/40 px-3 pt-2.5 pb-1 text-[11px] text-outline sm:flex-row sm:items-center">
                  <span>↵ Open selected • ↑↓ Navigate • Esc to close</span>
                  <button
                    type="button"
                    onClick={() => onOpenCommandPalette(query)}
                    className="text-left font-medium text-primary hover:underline sm:text-right"
                  >
                    Open in Command Palette →
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-2 px-4 py-6 text-center">
                <p className="text-xs font-medium text-on-surface">
                  No direct tools match &ldquo;{query}&rdquo;
                </p>
                <p className="text-[11px] text-on-surface-variant">
                  Press <kbd className="rounded bg-surface-container px-1 font-mono">Enter</kbd> to
                  search across tags and descriptions in the catalog.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Launch Chips */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 pt-1 text-xs">
        <span className="font-mono text-[11px] tracking-wider text-outline uppercase">Quick:</span>
        {QUICK_PICKS.map((pick) => (
          <Link
            key={pick.slug}
            to={`/tools/${pick.slug}`}
            className="glass-card rounded-lg px-2.5 py-1 text-[11px] font-medium text-on-surface-variant shadow-2xs transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:text-on-surface"
          >
            {pick.name}
          </Link>
        ))}
      </div>
    </div>
  );
};
