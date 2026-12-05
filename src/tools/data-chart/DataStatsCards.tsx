import React from 'react';
import { Calculator, TrendingUp, Layers, Hash } from 'lucide-react';
import { ColumnStats } from './types';

interface DataStatsCardsProps {
  metricName: string;
  stats: ColumnStats | null;
}

export const DataStatsCards: React.FC<DataStatsCardsProps> = ({ metricName, stats }) => {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
      <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low p-3">
        <div className="flex items-center gap-1 text-[10px] font-medium text-on-surface-variant">
          <Hash className="h-3 w-3 text-primary" /> Count ({metricName})
        </div>
        <div className="mt-1 text-base font-bold text-on-surface">{stats.count}</div>
      </div>

      <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low p-3">
        <div className="flex items-center gap-1 text-[10px] font-medium text-on-surface-variant">
          <Calculator className="h-3 w-3 text-sky-500" /> Sum
        </div>
        <div
          className="mt-1 truncate text-base font-bold text-on-surface"
          title={stats.sum.toLocaleString()}
        >
          {stats.sum.toLocaleString()}
        </div>
      </div>

      <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low p-3">
        <div className="flex items-center gap-1 text-[10px] font-medium text-on-surface-variant">
          <TrendingUp className="h-3 w-3 text-emerald-500" /> Mean (Avg)
        </div>
        <div
          className="mt-1 truncate text-base font-bold text-on-surface"
          title={stats.mean.toLocaleString()}
        >
          {stats.mean.toLocaleString()}
        </div>
      </div>

      <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low p-3">
        <div className="flex items-center gap-1 text-[10px] font-medium text-on-surface-variant">
          <Layers className="h-3 w-3 text-purple-500" /> Median
        </div>
        <div
          className="mt-1 truncate text-base font-bold text-on-surface"
          title={stats.median.toLocaleString()}
        >
          {stats.median.toLocaleString()}
        </div>
      </div>

      <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low p-3">
        <div className="text-[10px] font-medium text-on-surface-variant">Min</div>
        <div
          className="mt-1 truncate text-base font-bold text-on-surface"
          title={stats.min.toLocaleString()}
        >
          {stats.min.toLocaleString()}
        </div>
      </div>

      <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low p-3">
        <div className="text-[10px] font-medium text-on-surface-variant">Max</div>
        <div
          className="mt-1 truncate text-base font-bold text-on-surface"
          title={stats.max.toLocaleString()}
        >
          {stats.max.toLocaleString()}
        </div>
      </div>

      <div className="col-span-2 rounded-xl border border-outline-variant/60 bg-surface-container-low p-3 sm:col-span-1">
        <div className="text-[10px] font-medium text-on-surface-variant">Std Dev (σ)</div>
        <div
          className="mt-1 truncate text-base font-bold text-on-surface"
          title={stats.stdDev.toLocaleString()}
        >
          {stats.stdDev.toLocaleString()}
        </div>
      </div>
    </div>
  );
};
