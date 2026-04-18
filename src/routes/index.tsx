import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useCallback, useMemo } from 'react'
import CsvUpload from '../components/CsvUpload'
import ColumnMapper from '../components/ColumnMapper'
import LabelPreview from '../components/LabelPreview'
import { parseCsvFile, getCsvErrorMessage } from '../lib/csvParser'
import type {
  ParsedCsvData,
  ColumnMapping,
  LabelConfig,
  CsvRow,
} from '../types'

export const Route = createFileRoute('/')({ component: App })

function App() {
  const navigate = useNavigate()
  const [parsedData, setParsedData] = useState<ParsedCsvData | null>(null)
  const [isParsing, setIsParsing] = useState(false)
  const [parseError, setParseError] = useState<string | null>(null)
  const [columnMapping, setColumnMapping] = useState<ColumnMapping>({
    qrColumn: null,
    topColumn: null,
    midColumn: null,
    botColumn: null,
  })
  const [skipHeader, setSkipHeader] = useState(true)
  const [errorCorrection, setErrorCorrection] =
    useState<LabelConfig['errorCorrection']>('M')
  const [hGap, setHGap] = useState(2)
  const [vGap, setVGap] = useState(2)

  const handleFileSelect = useCallback(async (file: File) => {
    setIsParsing(true)
    setParseError(null)

    try {
      const data = await parseCsvFile(file, { skipHeader: true })
      setParsedData(data)
    } catch (error) {
      const errorMessage = getCsvErrorMessage(error)
      setParseError(errorMessage)
      setParsedData(null)
    } finally {
      setIsParsing(false)
    }
  }, [])

  const handleError = useCallback((error: string) => {
    setParseError(error)
    setParsedData(null)
  }, [])

  const isMappingComplete = useMemo(() => {
    return (
      columnMapping.qrColumn &&
      columnMapping.topColumn &&
      columnMapping.midColumn &&
      columnMapping.botColumn
    )
  }, [columnMapping])

  const previewRow = useMemo<CsvRow | null>(() => {
    if (!parsedData || parsedData.rows.length === 0) return null
    const rowIndex = skipHeader && parsedData.hasHeader ? 0 : 0
    return parsedData.rows[rowIndex] || null
  }, [parsedData, skipHeader])

  const handlePrint = useCallback(() => {
    if (!isMappingComplete || !parsedData) return

    // Store CSV data in sessionStorage for the print page to access
    // This avoids URL length limitations with large CSV files
    const rowsToStore = skipHeader ? parsedData.rows.slice(1) : parsedData.rows
    sessionStorage.setItem('qr-generator-csv-data', JSON.stringify(rowsToStore))

    const config: LabelConfig = {
      columns: columnMapping,
      skipHeader,
      errorCorrection,
      hGap,
      vGap,
    }

    navigate({
      to: '/print',
      search: {
        columns: JSON.stringify(config.columns),
        skipHeader: config.skipHeader,
        errorCorrection: config.errorCorrection,
        hGap: config.hGap,
        vGap: config.vGap,
      },
    })
  }, [
    columnMapping,
    skipHeader,
    isMappingComplete,
    parsedData,
    navigate,
    errorCorrection,
    hGap,
    vGap,
  ])

  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,0.32),transparent_66%)]" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(47,106,74,0.18),transparent_66%)]" />
        <p className="island-kicker mb-3">Bulk QR Code Generator</p>
        <h1 className="display-title mb-5 max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-[var(--sea-ink)] sm:text-6xl">
          Generate QR labels from CSV data.
        </h1>
        <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
          Upload a CSV file, map your columns, and print professional QR code
          labels. Perfect for asset tagging, inventory, and product labeling.
        </p>
      </section>

      <section className="island-shell mt-8 rounded-2xl p-6">
        <h2 className="mb-4 text-lg font-semibold text-[var(--sea-ink)]">
          Upload CSV File
        </h2>
        <CsvUpload
          onFileSelect={handleFileSelect}
          onError={handleError}
          accept=".csv"
        />

        {isParsing && (
          <div className="mt-4 flex items-center gap-2 text-sm text-[var(--lagoon-deep)]">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--lagoon-deep)] border-t-transparent" />
            Parsing CSV file...
          </div>
        )}

        {parseError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {parseError}
          </div>
        )}

        {parsedData && !parseError && (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            Successfully parsed{' '}
            <strong>{parsedData.rowCount.toLocaleString()}</strong> rows with{' '}
            <strong>{parsedData.headers.length}</strong> columns.
            {parsedData.hasHeader && (
              <span className="ml-1">Header row detected.</span>
            )}
          </div>
        )}
      </section>

      {parsedData && (
        <section className="island-shell mt-8 rounded-2xl p-6">
          <h2 className="mb-4 text-lg font-semibold text-[var(--sea-ink)]">
            CSV Preview
          </h2>
          <div className="overflow-x-auto">
            <table className="text-sm">
              <thead>
                <tr className="border-b border-[var(--line)]">
                  {parsedData.headers.map((header) => (
                    <th
                      key={header}
                      className="whitespace-nowrap px-3 py-2 text-left font-semibold text-[var(--sea-ink)]"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {parsedData.rows.slice(0, 5).map((row, index) => (
                  <tr
                    key={index}
                    className="border-b border-[var(--line)] last:border-0"
                  >
                    {parsedData.headers.map((header) => (
                      <td
                        key={header}
                        className="whitespace-nowrap px-3 py-2 text-[var(--sea-ink-soft)]"
                      >
                        {row[header] || (
                          <span className="italic text-gray-400">empty</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {parsedData.rows.length > 5 && (
              <p className="mt-2 text-sm text-[var(--sea-ink-soft)]">
                ... and {parsedData.rows.length - 5} more rows
              </p>
            )}
          </div>
        </section>
      )}

      {parsedData && (
        <section className="island-shell mt-8 rounded-2xl p-6">
          <h2 className="mb-4 text-lg font-semibold text-[var(--sea-ink)]">
            Column Mapping
          </h2>
          <ColumnMapper
            headers={parsedData.headers}
            mapping={columnMapping}
            skipHeader={skipHeader}
            onMappingChange={setColumnMapping}
            onSkipHeaderChange={setSkipHeader}
          />

          <div className="mt-6 border-t border-[var(--line)] pt-6">
            <h3 className="mb-4 text-sm font-semibold text-[var(--sea-ink)]">
              Label Configuration
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <label
                  htmlFor="error-correction"
                  className="block text-sm font-medium text-[var(--sea-ink)]"
                >
                  QR Error Correction
                </label>
                <div className="relative">
                  <select
                    id="error-correction"
                    value={errorCorrection}
                    onChange={(e) =>
                      setErrorCorrection(
                        e.target.value as LabelConfig['errorCorrection'],
                      )
                    }
                    className="w-full appearance-none rounded-lg border border-[var(--line)] bg-[var(--input-bg)] px-3 py-2 pr-10 text-sm text-[var(--sea-ink)] focus:border-[var(--lagoon-deep)] focus:outline-none focus:ring-2 focus:ring-[var(--lagoon-deep)]/20"
                  >
                    <option value="L">Low (~7%)</option>
                    <option value="M">Medium (~15%)</option>
                    <option value="Q">Quartile (~25%)</option>
                    <option value="H">High (~30%)</option>
                  </select>
                  <svg
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sea-ink-soft)]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="h-gap"
                  className="block text-sm font-medium text-[var(--sea-ink)]"
                >
                  Horizontal Gap (mm)
                </label>
                <input
                  id="h-gap"
                  type="number"
                  min={0}
                  max={20}
                  value={hGap}
                  onChange={(e) =>
                    setHGap(Math.max(0, Math.min(20, Number(e.target.value))))
                  }
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--input-bg)] px-3 py-2 text-sm text-[var(--sea-ink)] focus:border-[var(--lagoon-deep)] focus:outline-none focus:ring-2 focus:ring-[var(--lagoon-deep)]/20"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="v-gap"
                  className="block text-sm font-medium text-[var(--sea-ink)]"
                >
                  Vertical Gap (mm)
                </label>
                <input
                  id="v-gap"
                  type="number"
                  min={0}
                  max={20}
                  value={vGap}
                  onChange={(e) =>
                    setVGap(Math.max(0, Math.min(20, Number(e.target.value))))
                  }
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--input-bg)] px-3 py-2 text-sm text-[var(--sea-ink)] focus:border-[var(--lagoon-deep)] focus:outline-none focus:ring-2 focus:ring-[var(--lagoon-deep)]/20"
                />
              </div>
            </div>
          </div>

          {isMappingComplete && previewRow && (
            <div className="mt-6 border-t border-[var(--line)] pt-6">
              <h3 className="mb-3 text-sm font-semibold text-[var(--sea-ink)]">
                Label Preview
              </h3>
              <div className="flex justify-center rounded-lg bg-gray-50 p-4">
                <LabelPreview
                  row={previewRow}
                  mapping={columnMapping}
                  errorCorrection={errorCorrection}
                />
              </div>
              <p className="mt-2 text-center text-xs text-[var(--sea-ink-soft)]">
                Preview using first data row
              </p>
            </div>
          )}

          <div className="mt-6 border-t border-[var(--line)] pt-6">
            <button
              onClick={handlePrint}
              disabled={!isMappingComplete}
              className={`inline-flex items-center justify-center rounded-lg px-6 py-2.5 font-medium transition-all ${
                isMappingComplete
                  ? 'bg-[var(--lagoon-deep)] text-white hover:bg-[var(--lagoon-mid)]'
                  : 'cursor-not-allowed bg-[var(--chip-bg)] text-[var(--sea-ink-soft)]'
              }`}
            >
              Open Print Page
            </button>
          </div>
        </section>
      )}
    </main>
  )
}
