import React, { useState, useMemo } from 'react';
import { Search, Globe, Shield, Radio, X } from 'lucide-react';
import { StatusCategory } from './statusCodesData';
import { HeaderCategory } from './headersData';
import { filterStatusCodes, filterHttpHeaders } from './httpLookupLogic';
import { StatusCodeCard } from './StatusCodeCard';
import { HeaderCard } from './HeaderCard';

type TabMode = 'status-codes' | 'headers';

const STATUS_CATEGORIES: { id: StatusCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Codes' },
  { id: '1xx', label: '1xx Informational' },
  { id: '2xx', label: '2xx Success' },
  { id: '3xx', label: '3xx Redirection' },
  { id: '4xx', label: '4xx Client Error' },
  { id: '5xx', label: '5xx Server Error' },
];

const HEADER_CATEGORIES: { id: HeaderCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Headers' },
  { id: 'security', label: 'Security' },
  { id: 'cors', label: 'CORS' },
  { id: 'caching', label: 'Caching' },
  { id: 'authentication', label: 'Auth' },
  { id: 'content-negotiation', label: 'Negotiation' },
];

export const HttpStatusLookupTool: React.FC = () => {
  const [tab, setTab] = useState<TabMode>('status-codes');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusCategory, setStatusCategory] = useState<StatusCategory | 'all'>('all');
  const [headerCategory, setHeaderCategory] = useState<HeaderCategory | 'all'>('all');

  const filteredStatusCodes = useMemo(() => {
    return filterStatusCodes(searchQuery, statusCategory);
  }, [searchQuery, statusCategory]);

  const filteredHeaders = useMemo(() => {
    return filterHttpHeaders(searchQuery, headerCategory);
  }, [searchQuery, headerCategory]);

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  return (
    <div className="space-y-6">
      {/* Notice Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 shrink-0 text-primary" />
          <span>
            <strong>HTTP Protocol Reference:</strong> Offline RFC-compliant dictionary of HTTP
            status codes and modern security/CORS/caching headers.
          </span>
        </div>
      </div>

      {/* Main Tab Controls: Status Codes vs Headers */}
      <div className="flex max-w-md rounded-xl border border-outline-variant bg-surface-container-low p-1">
        <button
          type="button"
          onClick={() => {
            setTab('status-codes');
            setSearchQuery('');
          }}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
            tab === 'status-codes'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Radio className="h-3.5 w-3.5" />
          <span>Status Codes ({filteredStatusCodes.length})</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('headers');
            setSearchQuery('');
          }}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
            tab === 'headers'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Shield className="h-3.5 w-3.5" />
          <span>HTTP Headers ({filteredHeaders.length})</span>
        </button>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-outline" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            tab === 'status-codes'
              ? 'Search status code (e.g., 404, teapot, unauthorized, gateway)...'
              : 'Search HTTP header (e.g., csp, origin, authorization, etag)...'
          }
          className="w-full rounded-xl border border-outline-variant bg-surface-container-low py-2.5 pr-10 pl-10 text-xs text-on-surface transition-colors placeholder:text-outline focus:border-primary focus:outline-hidden"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={handleClearSearch}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-outline transition-colors hover:text-on-surface"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold tracking-wider text-outline uppercase">
          Category:
        </span>
        {tab === 'status-codes'
          ? STATUS_CATEGORIES.map((cat) => {
              const isActive = statusCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setStatusCategory(cat.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                    isActive
                      ? 'border border-primary bg-primary font-semibold text-on-primary shadow-xs'
                      : 'border border-outline-variant bg-surface-container-low text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })
          : HEADER_CATEGORIES.map((cat) => {
              const isActive = headerCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setHeaderCategory(cat.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                    isActive
                      ? 'border border-primary bg-primary font-semibold text-on-primary shadow-xs'
                      : 'border border-outline-variant bg-surface-container-low text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
      </div>

      {/* Results Grid */}
      {tab === 'status-codes' ? (
        filteredStatusCodes.length === 0 ? (
          <div className="space-y-2 rounded-2xl border border-outline-variant bg-surface-container-low p-12 text-center">
            <p className="text-xs font-semibold text-on-surface">No status codes found</p>
            <p className="text-xs text-outline">
              No matching status code found for &quot;{searchQuery}&quot;. Try clearing filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredStatusCodes.map((status) => (
              <StatusCodeCard key={status.code} status={status} />
            ))}
          </div>
        )
      ) : filteredHeaders.length === 0 ? (
        <div className="space-y-2 rounded-2xl border border-outline-variant bg-surface-container-low p-12 text-center">
          <p className="text-xs font-semibold text-on-surface">No headers found</p>
          <p className="text-xs text-outline">
            No matching HTTP header found for &quot;{searchQuery}&quot;. Try clearing filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredHeaders.map((header) => (
            <HeaderCard key={header.name} header={header} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HttpStatusLookupTool;
