/**
 * Normalizes a CSV cell value to a string.
 * Handles null, undefined, and whitespace-only values.
 */
export function normalizeCellValue(value: unknown): string {
  if (value == null) return ''
  const str = String(value).trim()
  return str
}

/**
 * Checks if a value is effectively empty (null, undefined, empty string, or whitespace-only).
 */
export function isEmptyValue(value: unknown): boolean {
  if (value == null) return true
  return String(value).trim().length === 0
}

/**
 * Gets a display value for a text line, using non-breaking space for empty values.
 * This preserves layout spacing in the label.
 */
export function getDisplayText(value: string | null | undefined): string {
  const normalized = normalizeCellValue(value)
  return normalized || '\u00A0'
}

/**
 * Gets QR content, ensuring it's a non-empty string or empty string fallback.
 * QR codes with empty content won't render (handled by useQR).
 */
export function getQrContent(value: string | null | undefined): string {
  return normalizeCellValue(value)
}
