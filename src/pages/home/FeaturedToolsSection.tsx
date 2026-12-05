import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { ToolCard } from '@/components/molecules/ToolCard';

const FILTER_TABS = [
  { id: 'all', label: 'All Popular' },
  { id: 'developer-tools', label: 'Developer' },
  { id: 'security-crypto', label: 'Security & Crypto' },
  { id: 'data-files', label: 'Data & Files' },
  { id: 'web-network', label: 'Network' },
];

export const FeaturedToolsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');

  const displayedTools = useMemo(() => {
    if (activeTab === 'all') {
      return ALL_TOOLS.slice(0, 6);
    }
    return ALL_TOOLS.filter((t) => t.category === activeTab).slice(0, 6);
  }, [activeTab]);

  return (
    <section className="relative z-10 space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Featured Spotlight</span>
          </div>
          <h2 className="text-xl font-black tracking-tight text-on-surface sm:text-2xl">
            Popular Workstation Utilities
          </h2>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto rounded-xl border border-outline-variant/60 bg-surface-container p-1">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-surface text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {displayedTools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>

      <div className="pt-2 text-center">
        <Link
          to="/tools"
          className="glass-card group inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-on-surface transition-all hover:scale-[1.02] hover:border-primary/60"
        >
          <span>Explore Entire Catalog ({ALL_TOOLS.length} Utilities)</span>
          <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
};
