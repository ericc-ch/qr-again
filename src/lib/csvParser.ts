import Papa from 'papaparse'
import type { ParsedCsvData, CsvRow } from '../types'

/**
 * Error thrown when CSV parsing fails.
 */
export class CsvParseError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message)
    this.name = 'CsvParseError'
  }
}

/**
 * Validates that the file is a CSV based on extension and MIME type.
 */
function validateCsvFile(file: File): void {
  const validExtensions = ['.csv']
  const validMimeTypes = [
    'text/csv',
    'application/vnd.ms-excel',
    'application/csv',
    'text/plain',
    'text/x-csv',
    'application/x-csv',
  ]

  const hasValidExtension = validExtensions.some((ext) =>
    file.name.toLowerCase().endsWith(ext),
  )
  const hasValidMimeType = validMimeTypes.includes(file.type)

  if (!hasValidExtension && !hasValidMimeType) {
    throw new CsvParseError(
      `Invalid file type: "${file.name}". Please upload a CSV file (.csv).`,
    )
  }
}

/**
 * Auto-generates column names for CSV files without headers.
 * Names are 1-indexed: "Column 1", "Column 2", etc.
 */
function generateColumnNames(count: number): string[] {
  return Array.from({ length: count }, (_, i) => `Column ${i + 1}`)
}

/**
 * Converts PapaParse result rows to CsvRow format.
 */
function convertToCsvRow(data: unknown[], headers: string[]): CsvRow {
  const row: CsvRow = {}

  headers.forEach((header, index) => {
    const value = data[index]
    // Convert null/undefined to empty string, otherwise stringify
    row[header] = value == null ? '' : String(value)
  })

  return row
}

/**
 * Parses a CSV file using PapaParse.
 *
 * @param file - The CSV file to parse
 * @param options - Parsing options
 * @returns Promise resolving to parsed CSV data
 * @throws CsvParseError if parsing fails
 */
export function parseCsvFile(
  file: File,
  options: { skipHeader?: boolean } = {},
): Promise<ParsedCsvData> {
  const { skipHeader = true } = options

  return new Promise((resolve, reject) => {
    try {
      validateCsvFile(file)
    } catch (error) {
      reject(error)
      return
    }

    Papa.parse<unknown[]>(file, {
      delimiter: ',',
      skipEmptyLines: true,
      complete: (results) => {
        try {
          if (results.errors.length > 0) {
            const errorMessages = results.errors
              .slice(0, 3)
              .map((e) => `Row ${e.row}: ${e.message}`)
              .join('; ')
            reject(
              new CsvParseError(
                `CSV parsing errors: ${errorMessages}${results.errors.length > 3 ? ` (and ${results.errors.length - 3} more)` : ''}`,
              ),
            )
            return
          }

          const rawData = results.data

          if (rawData.length === 0) {
            reject(new CsvParseError('CSV file is empty'))
            return
          }

          // Determine headers
          let headers: string[]
          let dataRows: unknown[][]
          let hasHeader = false

          if (skipHeader) {
            const firstRow = rawData[0]
            // Check if first row looks like headers (all strings, no numeric-only values)
            const looksLikeHeader = firstRow.every(
              (cell) =>
                typeof cell === 'string' && isNaN(Number(cell)) === true,
            )

            if (looksLikeHeader) {
              headers = firstRow.map(String)
              dataRows = rawData.slice(1)
              hasHeader = true
            } else {
              // First row is data, generate headers
              headers = generateColumnNames(firstRow.length)
              dataRows = rawData
              hasHeader = false
            }
          } else {
            // Don't skip header - generate headers based on first row length
            const firstRow = rawData[0]
            headers = generateColumnNames(firstRow.length)
            dataRows = rawData
            hasHeader = false
          }

          if (dataRows.length === 0) {
            reject(new CsvParseError('CSV file has no data rows'))
            return
          }

          // Convert to CsvRow format
          const rows: CsvRow[] = dataRows.map((rowData) =>
            convertToCsvRow(rowData, headers),
          )

          resolve({
            headers,
            rows,
            rowCount: rows.length,
            hasHeader,
          })
        } catch (error) {
          reject(
            new CsvParseError(
              'Failed to process CSV data',
              error instanceof Error ? error : undefined,
            ),
          )
        }
      },
      error: (error) => {
        reject(
          new CsvParseError(`Failed to parse CSV: ${error.message}`, error),
        )
      },
    })
  })
}

/**
 * Gets a user-friendly error message for CSV parsing failures.
 */
export function getCsvErrorMessage(error: unknown): string {
  if (error instanceof CsvParseError) {
    return error.message
  }

  if (error instanceof Error) {
    return `CSV parsing failed: ${error.message}`
  }

  return 'An unexpected error occurred while parsing the CSV file'
}
