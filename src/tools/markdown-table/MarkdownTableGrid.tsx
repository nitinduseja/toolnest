import React from 'react';
import { AlignLeft, AlignCenter, AlignRight, Trash2 } from 'lucide-react';
import { ColumnAlignment } from './tableLogic';

interface MarkdownTableGridProps {
  headers: string[];
  rows: string[][];
  alignments: ColumnAlignment[];
  onHeaderChange: (index: number, val: string) => void;
  onCellChange: (rowIdx: number, colIdx: number, val: string) => void;
  onToggleAlignment: (colIdx: number) => void;
  onRemoveColumn: (colIdx: number) => void;
  onRemoveRow: (rowIdx: number) => void;
}

export const MarkdownTableGrid: React.FC<MarkdownTableGridProps> = ({
  headers,
  rows,
  alignments,
  onHeaderChange,
  onCellChange,
  onToggleAlignment,
  onRemoveColumn,
  onRemoveRow,
}) => {
  return (
    <div className="space-y-3 overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-low p-4">
      <div className="px-1 text-xs font-semibold tracking-wider text-outline uppercase">
        Visual Table Grid ({rows.length} rows × {headers.length} cols)
      </div>

      <table className="w-full border-collapse text-xs">
        <thead>
          <tr>
            <th className="w-8 text-center font-mono text-outline">#</th>
            {headers.map((h, colIdx) => (
              <th key={colIdx} className="min-w-[140px] p-1.5">
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={h}
                    onChange={(e) => onHeaderChange(colIdx, e.target.value)}
                    className="w-full rounded-lg border border-outline-variant bg-surface px-2 py-1.5 font-semibold text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => onToggleAlignment(colIdx)}
                    className="shrink-0 rounded-md p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-primary"
                    title={`Alignment: ${alignments[colIdx] || 'left'} (click to cycle)`}
                  >
                    {alignments[colIdx] === 'center' ? (
                      <AlignCenter className="h-3.5 w-3.5" />
                    ) : alignments[colIdx] === 'right' ? (
                      <AlignRight className="h-3.5 w-3.5" />
                    ) : (
                      <AlignLeft className="h-3.5 w-3.5" />
                    )}
                  </button>
                  {headers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemoveColumn(colIdx)}
                      className="shrink-0 rounded-md p-1 text-outline hover:bg-surface-container hover:text-red-400"
                      title="Delete column"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </th>
            ))}
            <th className="w-8"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr key={rowIdx} className="transition-colors hover:bg-surface-container/40">
              <td className="text-center font-mono text-[11px] text-outline select-none">
                {rowIdx + 1}
              </td>
              {headers.map((_, colIdx) => (
                <td key={colIdx} className="p-1.5">
                  <input
                    type="text"
                    value={row[colIdx] || ''}
                    onChange={(e) => onCellChange(rowIdx, colIdx, e.target.value)}
                    className="w-full rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-2 py-1.5 text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </td>
              ))}
              <td className="p-1 text-center">
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveRow(rowIdx)}
                    className="rounded p-1 text-outline hover:bg-surface-container hover:text-red-400"
                    title="Delete row"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
