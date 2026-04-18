/**
 * Type definitions for the Bulk QR Code Generator
 *
 * These types define the data structures used throughout the application
 * for CSV parsing, column mapping, label configuration, and print generation.
 */

// ============================================================================
// CSV Data Types
// ============================================================================

/**
 * Represents a single row of CSV data as key-value pairs.
 * Keys are column names (or auto-generated like "Column 1", "Column 2")
 * Values are the string data from the CSV cell.
 */
export type CsvRow = Record<string, string>

/**
 * Represents the complete parsed CSV data including headers.
 */
export interface ParsedCsvData {
  /** Array of column names (from header row or auto-generated) */
  headers: string[]
  /** Array of data rows, each row is a key-value object */
  rows: CsvRow[]
  /** Total number of data rows (excluding header if present) */
  rowCount: number
  /** Whether the CSV had a header row detected */
  hasHeader: boolean
}

// ============================================================================
// Column Mapping Types
// ============================================================================

/**
 * QR Code error correction levels.
 * - L (Low): ~7% correction capability
 * - M (Medium): ~15% correction capability (default)
 * - Q (Quartile): ~25% correction capability
 * - H (High): ~30% correction capability
 */
export type QrErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H'

/**
 * Maps CSV columns to label fields.
 * All fields are column names from the CSV headers.
 */
export interface ColumnMapping {
  /** Column containing the QR code content/data */
  qrColumn: string | null
  /** Column for the top text line on the label */
  topColumn: string | null
  /** Column for the middle text line on the label */
  midColumn: string | null
  /** Column for the bottom text line on the label */
  botColumn: string | null
}

// ============================================================================
// Configuration Types
// ============================================================================

/**
 * Complete configuration state for label generation.
 * This is passed between the main page and print page.
 */
export interface LabelConfig {
  /** Column mapping configuration */
  columns: ColumnMapping
  /** Whether to skip the first row (treat as header) */
  skipHeader: boolean
  /** QR code error correction level */
  errorCorrection: QrErrorCorrectionLevel
  /** Horizontal gap between labels in millimeters */
  hGap: number
  /** Vertical gap between labels in millimeters */
  vGap: number
}

/**
 * Default label configuration values.
 */
export const DEFAULT_LABEL_CONFIG: Omit<LabelConfig, 'columns'> = {
  skipHeader: true,
  errorCorrection: 'M',
  hGap: 2,
  vGap: 2,
}

// ============================================================================
// Print Page Types
// ============================================================================

/**
 * Search parameters passed to the print route via URL.
 * All values must be serializable for URL query strings.
 */
export interface PrintSearchParams {
  /** Serialized column mapping as JSON string */
  columns?: string
  /** Whether to skip the first row */
  skipHeader?: boolean
  /** QR error correction level */
  errorCorrection?: QrErrorCorrectionLevel
  /** Horizontal gap in mm */
  hGap?: number
  /** Vertical gap in mm */
  vGap?: number
}

// ============================================================================
// Label Component Types
// ============================================================================

/**
 * Data for rendering a single label.
 */
export interface LabelData {
  /** The content to encode in the QR code */
  qrContent: string
  /** Text for the top line */
  topText: string
  /** Text for the middle line */
  midText: string
  /** Text for the bottom line */
  botText: string
  /** Unique identifier for React keys */
  id: string
}

/**
 * Props for the Label component used in print layout.
 */
export interface LabelProps {
  /** The label data to render */
  data: LabelData
  /** QR code error correction level */
  errorCorrection?: QrErrorCorrectionLevel
}

/**
 * Props for the LabelPreview component.
 */
export interface LabelPreviewProps {
  /** The label data to preview */
  data: LabelData
  /** QR code error correction level */
  errorCorrection?: QrErrorCorrectionLevel
}

// ============================================================================
// Grid Layout Types
// ============================================================================

/**
 * Calculated grid layout dimensions for the print page.
 */
export interface GridLayout {
  /** Number of columns that fit on A4 */
  columns: number
  /** Number of rows that fit on A4 */
  rows: number
  /** Total labels per page */
  labelsPerPage: number
  /** Calculated left/right margin to center content */
  horizontalMargin: number
  /** Calculated top/bottom margin to center content */
  verticalMargin: number
}

/**
 * A4 paper dimensions in millimeters.
 */
export const A4_DIMENSIONS = {
  width: 210,
  height: 297,
} as const

/**
 * Label box dimensions in millimeters.
 */
export const LABEL_DIMENSIONS = {
  width: 33,
  height: 15,
} as const

/**
 * QR code dimensions in millimeters.
 */
export const QR_DIMENSIONS = {
  size: 12,
} as const
