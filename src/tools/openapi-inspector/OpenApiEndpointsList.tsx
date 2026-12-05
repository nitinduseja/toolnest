import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { OpenApiEndpoint, HttpMethod } from './types';

interface OpenApiEndpointsListProps {
  endpoints: OpenApiEndpoint[];
  selectedId?: string;
  onSelect: (endpoint: OpenApiEndpoint) => void;
}

export const OpenApiEndpointsList: React.FC<OpenApiEndpointsListProps> = ({
  endpoints,
  selectedId,
  onSelect,
}) => {
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');

  const getMethodBadge = (method: HttpMethod) => {
    switch (method) {
      case 'GET':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/30';
      case 'POST':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30';
      case 'PUT':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/30';
      case 'DELETE':
        return 'bg-red-500/10 text-red-500 border-red-500/30';
      case 'PATCH':
        return 'bg-purple-500/10 text-purple-500 border-purple-500/30';
      default:
        return 'bg-zinc-500/10 text-zinc-500 border-zinc-500/30';
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return endpoints.filter((e) => {
      const matchesMethod = methodFilter === 'ALL' || e.method === methodFilter;
      const matchesSearch =
        !q ||
        e.path.toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q));
      return matchesMethod && matchesSearch;
    });
  }, [endpoints, search, methodFilter]);

  const methods = ['ALL', 'GET', 'POST', 'PUT', 'DELETE', 'PATCH'];

  return (
    <div className="space-y-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-outline" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter endpoints by path or keyword..."
          className="w-full rounded-xl border border-outline-variant/60 bg-surface-container py-2 pr-3 pl-9 text-xs text-on-surface focus:ring-2 focus:ring-primary/40 focus:outline-hidden"
        />
      </div>

      {/* Method Filters */}
      <div className="flex flex-wrap gap-1">
        {methods.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMethodFilter(m)}
            className={`rounded-lg border px-2 py-0.5 font-mono text-[11px] font-semibold transition-all ${
              methodFilter === m
                ? 'border-primary bg-primary text-white shadow-xs'
                : 'border-outline-variant/60 bg-surface-container text-outline hover:text-on-surface'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Endpoints Count */}
      <div className="text-[11px] font-semibold tracking-wider text-outline uppercase">
        Showing {filtered.length} of {endpoints.length} Endpoints
      </div>

      {/* Endpoints Scroll List */}
      <div className="max-h-[440px] space-y-2 overflow-y-auto p-0.5">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-xs text-outline">
            No endpoints matched your filter.
          </div>
        ) : (
          filtered.map((ep) => {
            const isSelected = ep.id === selectedId;
            return (
              <button
                key={ep.id}
                type="button"
                onClick={() => onSelect(ep)}
                className={`flex w-full flex-col gap-1.5 rounded-xl border p-3 text-left transition-all ${
                  isSelected
                    ? 'border-primary bg-primary/5 shadow-xs'
                    : 'border-outline-variant/60 bg-surface-container hover:bg-surface-container-high'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${getMethodBadge(
                      ep.method
                    )}`}
                  >
                    {ep.method}
                  </span>
                  <span className="truncate font-mono text-xs font-semibold text-on-surface">
                    {ep.path}
                  </span>
                </div>
                <div className="truncate text-[11px] text-outline">{ep.summary}</div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
