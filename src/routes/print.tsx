import { createFileRoute, useSearch } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Label } from '../components/Label'
import { QrErrorBoundary } from '../components/QrErrorBoundary'
import { calculateGridLayout, getLabelsForPage } from '../lib/labelCalculator'
import { getDisplayText, getQrContent } from '../lib/valueUtils'
import type {
  ColumnMapping,
  CsvRow,
  QrErrorCorrectionLevel,
  LabelData,
} from '../types'

interface PrintSearchParams {
  columns?: string
  skipHeader?: boolean
  errorCorrection?: QrErrorCorrectionLevel
  hGap?: number
  vGap?: number
}

/**
 * Storage key for CSV data in sessionStorage.
 * Data is stored here before navigating to the print page.
 */
const CSV_STORAGE_KEY = 'qr-generator-csv-data'

export const Route = createFileRoute('/print')({
  component: PrintPage,
  validateSearch: (search: Record<string, unknown>): PrintSearchParams => ({
    columns: typeof search.columns === 'string' ? search.columns : undefined,
    skipHeader:
      typeof search.skipHeader === 'boolean' ? search.skipHeader : undefined,
    errorCorrection: ['L', 'M', 'Q', 'H'].includes(
      search.errorCorrection as string,
    )
      ? (search.errorCorrection as QrErrorCorrectionLevel)
      : undefined,
    hGap: typeof search.hGap === 'number' ? search.hGap : undefined,
    vGap: typeof search.vGap === 'number' ? search.vGap : undefined,
  }),
})

/**
 * Retrieves CSV data from sessionStorage.
 */
function getStoredCsvData(): CsvRow[] | null {
  try {
    const data = sessionStorage.getItem(CSV_STORAGE_KEY)
    if (!data) return null
    return JSON.parse(data) as CsvRow[]
  } catch {
    return null
  }
}

/**
 * Clears CSV data from sessionStorage.
 */
function clearStoredCsvData(): void {
  sessionStorage.removeItem(CSV_STORAGE_KEY)
}

function PrintPage() {
  const search = useSearch({ from: '/print' })
  const [errorCount, setErrorCount] = useState(0)

  const handleQrError = useCallback(() => {
    setErrorCount((prev) => prev + 1)
  }, [])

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

  // Get configuration values with defaults
  const errorCorrection = search.errorCorrection ?? 'M'
  const hGap = search.hGap ?? 2
  const vGap = search.vGap ?? 2

  // Retrieve CSV data from sessionStorage
  const csvRows = useMemo(() => getStoredCsvData(), [])

  // Calculate grid layout based on gap settings
  const gridLayout = useMemo(
    () => calculateGridLayout(hGap, vGap),
    [hGap, vGap],
  )

  // Transform CSV rows into label data
  const allLabels: LabelData[] = useMemo(() => {
    if (!csvRows || !columns.qrColumn) return []

    return csvRows.map((row, index) => ({
      id: `label-${index}`,
      qrContent: getQrContent(row[columns.qrColumn!]),
      topText: columns.topColumn
        ? getDisplayText(row[columns.topColumn])
        : '\u00A0',
      midText: columns.midColumn
        ? getDisplayText(row[columns.midColumn])
        : '\u00A0',
      botText: columns.botColumn
        ? getDisplayText(row[columns.botColumn])
        : '\u00A0',
    }))
  }, [csvRows, columns])

  // Calculate number of pages needed
  const pageCount = useMemo(() => {
    if (allLabels.length === 0) return 1
    return Math.ceil(allLabels.length / gridLayout.labelsPerPage)
  }, [allLabels.length, gridLayout.labelsPerPage])

  // Clear stored data after retrieval (cleanup)
  useEffect(() => {
    return () => {
      clearStoredCsvData()
    }
  }, [])

  // Auto-trigger print dialog on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      window.print()
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  // If no data, show error message
  if (!csvRows || csvRows.length === 0) {
    return (
      <main className="print-page">
        <div className="a4-container flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-700">No Data</h2>
            <p className="mt-2 text-gray-500">
              No CSV data available. Please upload a CSV file and try again.
            </p>
          </div>
        </div>
      </main>
    )
  }

  // If columns not properly configured, show error
  if (!columns.qrColumn) {
    return (
      <main className="print-page">
        <div className="a4-container flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-700">
              Invalid Configuration
            </h2>
            <p className="mt-2 text-gray-500">
              QR code column not configured. Please go back and map your
              columns.
            </p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="print-page">
      {/* Error summary indicator - only visible on screen, hidden in print */}
      {errorCount > 0 && (
        <div className="screen-error-banner">
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Warning: {errorCount} label{errorCount > 1 ? 's' : ''} failed to
            generate QR codes. Check your data and try again.
          </div>
        </div>
      )}

      {/* Generate pages */}
      {Array.from({ length: pageCount }, (_, pageIndex) => {
        const pageLabels = getLabelsForPage(
          allLabels,
          pageIndex,
          gridLayout.labelsPerPage,
        )

        return (
          <div
            key={pageIndex}
            className="a4-container"
            style={{
              paddingTop: `${gridLayout.verticalMargin}mm`,
              paddingBottom: `${gridLayout.verticalMargin}mm`,
              paddingLeft: `${gridLayout.horizontalMargin}mm`,
              paddingRight: `${gridLayout.horizontalMargin}mm`,
            }}
          >
            <div
              className="print-layout"
              style={{
                gridTemplateColumns: `repeat(${gridLayout.columns}, ${33}mm)`,
                gridTemplateRows: `repeat(${gridLayout.rows}, ${15}mm)`,
                columnGap: `${hGap}mm`,
                rowGap: `${vGap}mm`,
              }}
            >
              {pageLabels.map((label) => (
                <QrErrorBoundary
                  key={label.id}
                  onError={handleQrError}
                  fallback={
                    <div className="label-box">
                      <div className="label-content">
                        <div className="flex h-full w-full items-center justify-center bg-gray-100 text-xs text-gray-500">
                          QR Error
                        </div>
                      </div>
                    </div>
                  }
                >
                  <Label data={label} errorCorrection={errorCorrection} />
                </QrErrorBoundary>
              ))}
            </div>
          </div>
        )
      })}
    </main>
  )
}
