import { createFileRoute, useSearch } from '@tanstack/react-router'
import { useEffect, useMemo } from 'react'
import type { ColumnMapping } from '../types'

interface PrintSearchParams {
  columns?: string
}

export const Route = createFileRoute('/print')({
  component: PrintPage,
  validateSearch: (search: Record<string, unknown>): PrintSearchParams => ({
    columns: typeof search.columns === 'string' ? search.columns : undefined,
  }),
})

function PrintPage() {
  const search = useSearch({ from: '/print' })

  // Parse column mapping from serialized JSON
  const columns: ColumnMapping = useMemo(() => {
    if (search.columns) {
      try {
        return JSON.parse(search.columns) as ColumnMapping
      } catch {
        return {
          qrColumn: null,
          topColumn: null,
          midColumn: null,
          botColumn: null,
        }
      }
    }
    return { qrColumn: null, topColumn: null, midColumn: null, botColumn: null }
  }, [search.columns])

  // Auto-trigger print dialog on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      window.print()
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <main className="print-page">
      {/* A4 Container - 210mm x 297mm */}
      <div className="a4-container">
        <div className="print-layout">
          <p className="text-center text-gray-500 py-20">
            Print layout will be rendered here.
          </p>
          <p className="text-center text-sm text-gray-400">
            QR Column: {columns.qrColumn || 'Not set'}
          </p>
        </div>
      </div>
    </main>
  )
}
