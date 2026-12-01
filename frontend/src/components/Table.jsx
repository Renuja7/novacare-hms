import { cn } from '../utils/cn'
import Skeleton from './Skeleton'

/**
 * Responsive table: a normal table from 768px, stacked cards on phones.
 *
 * columns: [{ key, header, render?: (row) => node, className? }]
 */
export default function Table({ columns, rows, rowKey = 'id', loading = false, emptyState, caption }) {
  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true">
        {[1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-16 w-full" />
        ))}
      </div>
    )
  }

  if (!rows?.length) {
    return emptyState ?? null
  }

  const cell = (column, row) => (column.render ? column.render(row) : row[column.key])

  return (
    <>
      {/* Phones: one card per row */}
      <ul className="space-y-3 md:hidden">
        {rows.map((row) => (
          <li key={row[rowKey]} className="rounded-2xl border border-line bg-white p-4">
            <dl className="space-y-2">
              {columns.map((column) => (
                <div key={column.key} className="flex items-start justify-between gap-4">
                  <dt className="text-sm text-muted">{column.header}</dt>
                  <dd className="text-right text-sm font-medium text-ink">{cell(column, row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      {/* Tablet and up: real table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white md:block">
        <table className="w-full text-left text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="bg-brand-50 text-brand-900">
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className={cn('px-4 py-3 font-semibold', column.className)}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row[rowKey]} className="hover:bg-surface">
                {columns.map((column) => (
                  <td key={column.key} className={cn('px-4 py-3 text-ink', column.className)}>
                    {cell(column, row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
