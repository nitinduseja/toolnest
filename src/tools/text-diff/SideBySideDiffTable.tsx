import React from 'react';
import type { SideBySideLine } from './diffLogic';

interface SideBySideDiffTableProps {
  rows: SideBySideLine[];
}

export const SideBySideDiffTable: React.FC<SideBySideDiffTableProps> = ({ rows }) => {
  return (
    <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface font-mono text-xs">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-outline-variant bg-surface-container text-[11px] text-outline">
            <th className="w-12 border-r border-outline-variant px-2 py-1 text-right font-normal">
              #
            </th>
            <th className="w-1/2 border-r border-outline-variant px-3 py-1 text-left">Original</th>
            <th className="w-12 border-r border-outline-variant px-2 py-1 text-right font-normal">
              #
            </th>
            <th className="w-1/2 px-3 py-1 text-left">Modified</th>
          </tr>
        </thead>
        <tbody>
          {rows.length > 0 ? (
            rows.map((row, idx) => {
              if (row.isFoldMarker) {
                return (
                  <tr
                    key={idx}
                    className="border-b border-outline-variant/30 bg-surface-container-low/60"
                  >
                    <td
                      colSpan={4}
                      className="px-4 py-1.5 text-center font-sans text-[11px] text-outline"
                    >
                      ··· {row.foldedCount} unchanged lines collapsed ···
                    </td>
                  </tr>
                );
              }

              const isRemoved = row.left?.type === 'removed';
              const isAdded = row.right?.type === 'added';
              const leftBg = isRemoved ? 'bg-red-500/15 text-red-500 dark:text-red-400' : '';
              const rightBg = isAdded
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : '';

              return (
                <tr
                  key={idx}
                  className="border-b border-outline-variant/30 hover:bg-surface-container/50"
                >
                  {/* Left Line Num */}
                  <td className="border-r border-outline-variant/50 bg-surface-container-low/40 px-2 py-0.5 text-right text-[11px] text-outline select-none">
                    {row.left?.lineNum ?? ''}
                  </td>
                  {/* Left Text */}
                  <td
                    className={`border-r border-outline-variant/50 px-3 py-0.5 font-mono whitespace-pre ${leftBg}`}
                  >
                    {row.left?.words
                      ? row.left.words.map((w, wIdx) => (
                          <span
                            key={wIdx}
                            className={
                              w.changed
                                ? 'rounded-xs bg-red-500/35 px-0.5 font-bold text-red-600 dark:text-red-300'
                                : ''
                            }
                          >
                            {w.text}
                          </span>
                        ))
                      : (row.left?.text ?? '')}
                  </td>
                  {/* Right Line Num */}
                  <td className="border-r border-outline-variant/50 bg-surface-container-low/40 px-2 py-0.5 text-right text-[11px] text-outline select-none">
                    {row.right?.lineNum ?? ''}
                  </td>
                  {/* Right Text */}
                  <td className={`px-3 py-0.5 font-mono whitespace-pre ${rightBg}`}>
                    {row.right?.words
                      ? row.right.words.map((w, wIdx) => (
                          <span
                            key={wIdx}
                            className={
                              w.changed
                                ? 'rounded-xs bg-emerald-500/35 px-0.5 font-bold text-emerald-600 dark:text-emerald-300'
                                : ''
                            }
                          >
                            {w.text}
                          </span>
                        ))
                      : (row.right?.text ?? '')}
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={4} className="py-8 text-center text-outline italic">
                Enter text above to inspect differences...
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
