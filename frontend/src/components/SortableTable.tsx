import { useState } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';

interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  onSort?: (key: string, order: 'asc' | 'desc') => void;
}

export default function SortableTable<T extends Record<string, any>>({ columns, data, onSort }: Props<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const handleSort = (key: string) => {
    const newOrder = sortKey === key && sortOrder === 'asc' ? 'desc' : 'asc';
    setSortKey(key);
    setSortOrder(newOrder);
    onSort?.(key, newOrder);
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-border-subtle bg-surface-card">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-border-subtle">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-text-muted uppercase tracking-wider ${
                  col.sortable !== false ? 'cursor-pointer select-none hover:text-text-secondary' : ''
                }`}
                onClick={() => col.sortable !== false && handleSort(col.key)}
              >
                <span className="flex items-center gap-1.5">
                  {col.label}
                  {col.sortable !== false && sortKey === col.key && (
                    sortOrder === 'asc'
                      ? <ArrowUp size={12} className="text-accent" />
                      : <ArrowDown size={12} className="text-accent" />
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 sm:px-6 py-12 text-center text-text-muted text-sm">
                No data found
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr
                key={i}
                className="border-b border-border-subtle last:border-b-0 hover:bg-surface-hover transition"
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-sm text-text-primary">
                    {col.render ? col.render(row) : row[col.key] ?? '---'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
