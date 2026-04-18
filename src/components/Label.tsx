import React, { useMemo } from 'react'
import { qrcode } from 'etiket'
import { getDisplayText, getQrContent } from '../lib/valueUtils'
import type {
  CsvRow,
  ColumnMapping,
  LabelData,
  QrErrorCorrectionLevel,
} from '../types'

interface LabelProps {
  data: LabelData
  errorCorrection?: QrErrorCorrectionLevel
}

interface LabelPreviewProps {
  row: CsvRow
  mapping: ColumnMapping
  errorCorrection?: QrErrorCorrectionLevel
}

function generateQR(
  content: string,
  errorCorrection: QrErrorCorrectionLevel,
): string {
  if (!content) return ''
  const svg = qrcode(content, {
    size: 100,
    ecLevel: errorCorrection,
    margin: 0,
    color: '#000',
    background: '#fff',
    dotType: 'square',
  })
  return svg
    .replace(/width="[^"]*"/, 'width="auto"')
    .replace(/height="[^"]*"/, 'height="100%"')
}

/**
 * Base label renderer - receives already-transformed data.
 * Used by both print and preview for consistent rendering.
 */
function LabelRenderer({ data, errorCorrection = 'M' }: LabelProps) {
  const qrSvg = useMemo(
    () => generateQR(data.qrContent, errorCorrection),
    [data.qrContent, errorCorrection],
  )

  return (
    <div className="label-box">
      <div className="label-content">
        <div className="label-qr">
          {qrSvg ? (
            <div
              className="h-full w-full"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-white text-xs text-black">
              No QR
            </div>
          )}
        </div>

        <div className="label-text">
          <div className="label-text-line">{data.topText}</div>
          <div className="label-text-line">{data.midText}</div>
          <div className="label-text-line">{data.botText}</div>
        </div>
      </div>
    </div>
  )
}

/**
 * Error boundary wrapper for print labels.
 * Catches QR generation errors to prevent crashing the entire print page.
 */
class LabelErrorBoundary extends React.Component<
  { children: React.ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onError?: () => void }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true }
  }

  override componentDidCatch(): void {
    this.props.onError?.()
  }

  override render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="label-box">
          <div className="label-content">
            <div className="flex h-full w-full items-center justify-center bg-white text-xs text-black">
              QR Error
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

/**
 * Label component for print layout.
 * Wraps LabelRenderer with error boundary for fault tolerance.
 */
export function Label({
  data,
  errorCorrection = 'M',
  onError,
}: LabelProps & { onError?: () => void }) {
  return (
    <LabelErrorBoundary onError={onError}>
      <LabelRenderer data={data} errorCorrection={errorCorrection} />
    </LabelErrorBoundary>
  )
}

/**
 * Label preview component for screen display.
 * Transforms CSV row data and renders using the same LabelRenderer as print.
 */
export function LabelPreview({
  row,
  mapping,
  errorCorrection = 'M',
}: LabelPreviewProps) {
  // Transform row data once here (same logic as print.tsx)
  const data: LabelData = {
    id: 'preview',
    qrContent: mapping.qrColumn ? getQrContent(row[mapping.qrColumn]) : '',
    topText: mapping.topColumn
      ? getDisplayText(row[mapping.topColumn])
      : '\u00A0',
    midText: mapping.midColumn
      ? getDisplayText(row[mapping.midColumn])
      : '\u00A0',
    botText: mapping.botColumn
      ? getDisplayText(row[mapping.botColumn])
      : '\u00A0',
  }

  return (
    <div className="label-preview-wrapper">
      <LabelRenderer data={data} errorCorrection={errorCorrection} />
    </div>
  )
}

export default Label
