import React, { useState, useMemo } from 'react';
import { Search, ArrowUpDown, Download, Copy, Check } from 'lucide-react';
import { DataRow, ColumnMeta } from './types';
import { exportToCsv } from './dataParser';

interface DataTableViewProps {
  data: DataRow[];
  columns: ColumnMeta[];
}

export const DataTableView: React.FC<DataTableViewProps> = ({ data, columns }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortCol, setSortCol] = useState<string>('');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [copied, setCopied] = useState(false);

  const columnNames = useMemo(() => columns.map((c) => c.name), [columns]);

  const filteredData = useMemo(() => {
    let result = data;
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter((row) =>
        Object.values(row).some((val) =>
          String(val ?? '')
            .toLowerCase()
            .includes(term)
        )
      );
    }
    if (sortCol) {
      result = [...result].sort((a, b) => {
        const valA = a[sortCol];
        const valB = b[sortCol];
        if (valA === valB) return 0;
        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;
        return (valA < valB ? -1 : 1) * (sortAsc ? 1 : -1);
      });
    }
    return result;
  }, [data, searchTerm, sortCol, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const pageRows = filteredData.slice(page * pageSize, (page + 1) * pageSize);

  const handleSort = (colName: string) => {
    if (sortCol === colName) setSortAsc(!sortAsc);
    else {
      setSortCol(colName);
      setSortAsc(true);
    }
  };

  const handleExportCsv = () => {
    const csv = exportToCsv(filteredData, columnNames);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dataset.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(filteredData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-3 rounded-xl border border-outline-variant/60 bg-surface-container-low p-4">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-outline" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(0);
            }}
            placeholder="Search records..."
            className="w-full rounded-lg border border-outline-variant bg-surface py-1.5 pr-3 pl-9 text-xs text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyJson}
            className="flex items-center gap-1 rounded-lg border border-outline-variant bg-surface px-2.5 py-1.5 text-xs text-on-surface transition-colors hover:bg-surface-container-high"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            Copy JSON
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-1 rounded-lg border border-outline-variant bg-surface px-2.5 py-1.5 text-xs text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-outline-variant">
        <table className="w-full text-left text-xs text-on-surface">
          <thead className="border-b border-outline-variant bg-surface-container text-[10px] tracking-wider text-on-surface-variant uppercase">
            <tr>
              {columns.map((c) => (
                <th
                  key={c.name}
                  onClick={() => handleSort(c.name)}
                  className="cursor-pointer p-2.5 transition-colors select-none hover:text-on-surface"
                >
                  <div className="flex items-center gap-1">
                    <span>{c.name}</span>
                    <ArrowUpDown className="h-3 w-3 text-outline" />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/40 font-mono">
            {pageRows.map((row, rIdx) => (
              <tr key={rIdx} className="transition-colors hover:bg-surface-container-low/60">
                {columns.map((c) => (
                  <td key={c.name} className="max-w-[180px] truncate p-2.5">
                    {row[c.name] === null || row[c.name] === undefined ? (
                      <span className="font-sans text-outline italic">null</span>
                    ) : (
                      String(row[c.name])
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {pageRows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="py-6 text-center text-outline">
                  No matching records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between pt-1 text-xs text-on-surface-variant">
        <span>
          Showing {page * pageSize + 1}–{Math.min(filteredData.length, (page + 1) * pageSize)} of{' '}
          {filteredData.length} records
        </span>

        <div className="flex items-center gap-2">
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(0);
            }}
            className="rounded-md border border-outline-variant bg-surface px-2 py-1 text-xs text-on-surface"
          >
            <option value={10}>10 / page</option>
            <option value={25}>25 / page</option>
            <option value={50}>50 / page</option>
          </select>

          <button
            type="button"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
            className="rounded-md border border-outline-variant bg-surface px-2.5 py-1 disabled:opacity-40"
          >
            Prev
          </button>
          <span>
            {page + 1} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages - 1}
            onClick={() => setPage(page + 1)}
            className="rounded-md border border-outline-variant bg-surface px-2.5 py-1 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
