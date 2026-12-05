import React from 'react';
import { Link } from 'react-router-dom';
import { X, Layers, ChevronRight } from 'lucide-react';
import { CATEGORIES } from '@/registry/categories';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { Icon } from '@/components/atoms/Icon';

interface CategoryQuickSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CategoryQuickSheet: React.FC<CategoryQuickSheetProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="glass-dock animate-in slide-in-from-bottom relative z-10 flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-2xl border border-outline-variant bg-surface p-5 shadow-2xl duration-200 sm:max-w-xl sm:rounded-2xl sm:p-6">
        <div className="flex items-center justify-between border-b border-outline-variant/60 pb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-container/10 text-primary">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-on-surface">Tool Categories</h2>
              <p className="text-[11px] text-outline">
                Browse all {ALL_TOOLS.length} tools across {CATEGORIES.length} disciplines
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
            aria-label="Close categories sheet"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-1.5 overflow-y-auto py-3 pr-1">
          {CATEGORIES.map((category) => {
            const count = ALL_TOOLS.filter((t) => t.category === category.id).length;
            return (
              <Link
                key={category.id}
                to={`/categories/${category.slug}`}
                onClick={onClose}
                className="group flex items-center justify-between rounded-xl border border-transparent p-3 transition-colors hover:border-outline-variant/60 hover:bg-surface-container"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-outline-variant/40 bg-surface-container-high text-primary transition-transform group-hover:scale-105">
                    <Icon name={category.iconName} className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-on-surface transition-colors group-hover:text-primary">
                      {category.name}
                    </span>
                    <span className="line-clamp-1 text-[11px] text-outline">
                      {category.description}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-outline">
                  <span className="rounded-full bg-surface-container px-2 py-0.5 font-mono text-[10px]">
                    {count}
                  </span>
                  <ChevronRight className="h-4 w-4 text-outline transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};
