import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Search, ChevronLeft, X } from 'lucide-react';
import { CATEGORIES } from '@/registry/categories';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { ToolCard } from '@/components/molecules/ToolCard';
import { Icon } from '@/components/atoms/Icon';

export const CategoryPage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const [query, setQuery] = useState('');

  const category = CATEGORIES.find((c) => c.slug === categorySlug);

  const categoryTools = useMemo(() => {
    if (!category) return [];
    return ALL_TOOLS.filter((t) => t.category === category.id);
  }, [category]);

  const filteredTools = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return categoryTools;
    return categoryTools.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [categoryTools, query]);

  if (!category) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-on-surface">Category Not Found</h1>
        <p className="text-xs text-on-surface-variant">
          The category you are looking for does not exist in the registry.
        </p>
        <Link
          to="/tools"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-3 py-1.5 text-xs font-semibold text-on-primary-container"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back to All Tools</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category Header */}
      <div className="space-y-4 rounded-2xl border border-outline-variant bg-surface-container-low p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-outline-variant bg-surface-container-high text-primary">
            <Icon name={category.iconName} className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-on-surface sm:text-2xl">{category.name}</h1>
              <span className="rounded bg-surface-container px-2 py-0.5 font-mono text-[11px] text-on-surface-variant">
                {categoryTools.length} {categoryTools.length === 1 ? 'tool' : 'tools'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-on-surface-variant sm:text-sm">
              {category.description}
            </p>
          </div>
        </div>

        {/* Category-specific Search */}
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-outline" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${category.name}...`}
            autoComplete="off"
            enterKeyHint="search"
            className="h-10 w-full rounded-xl border border-outline-variant bg-surface pr-9 pl-10 text-xs text-on-surface transition-all placeholder:text-outline focus:ring-2 focus:ring-primary-container focus:outline-none sm:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search input"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Filtered Tools Grid */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-outline-variant py-12 text-center text-xs text-outline">
          No tools in &ldquo;{category.name}&rdquo; matched &ldquo;{query}&rdquo;.
        </div>
      )}
    </div>
  );
};
