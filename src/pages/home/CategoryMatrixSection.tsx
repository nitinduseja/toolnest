import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, ChevronRight } from 'lucide-react';
import { CATEGORIES } from '@/registry/categories';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { Icon } from '@/components/atoms/Icon';

export const CategoryMatrixSection: React.FC = () => {
  return (
    <section className="relative z-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase">
            <Layers className="h-3.5 w-3.5" />
            <span>Architecture & Disciplines</span>
          </div>
          <h2 className="text-xl font-black tracking-tight text-on-surface sm:text-2xl">
            Browse by Domain
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {CATEGORIES.map((cat) => {
          const count = ALL_TOOLS.filter((t) => t.category === cat.id).length;
          return (
            <Link
              key={cat.id}
              to={`/categories/${cat.slug}`}
              className="group glass-card flex flex-col justify-between rounded-2xl p-4 transition-all duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-outline-variant/60 bg-surface-container-high text-primary transition-all group-hover:scale-105 group-hover:border-primary/40">
                    <Icon name={cat.iconName} className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-surface-container px-2 py-0.5 font-mono text-[10px] text-outline">
                    {count} tools
                  </span>
                </div>

                <h3 className="mb-1 text-sm font-bold text-on-surface transition-colors group-hover:text-primary">
                  {cat.name}
                </h3>
                <p className="line-clamp-2 text-xs leading-relaxed text-on-surface-variant">
                  {cat.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-outline-variant/40 pt-3 text-xs text-outline transition-colors group-hover:text-primary">
                <span className="text-[11px] font-medium">Explore Domain</span>
                <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};
