import { useMemo } from 'react'
import { useQR } from '../hooks/useQR'
import { getDisplayText, getQrContent } from '../lib/valueUtils'
import type { CsvRow, ColumnMapping, QrErrorCorrectionLevel } from '../types'

// Convert mm to pixels at 96 DPI (CSS standard)
const MM_TO_PX = 3.779527559

// Physical dimensions
const LABEL_WIDTH_MM = 33
const LABEL_HEIGHT_MM = 15
const QR_SIZE_MM = 12

interface LabelPreviewComponentProps {
  row: CsvRow
  mapping: ColumnMapping
  errorCorrection?: QrErrorCorrectionLevel
}

export function LabelPreview({
  row,
  mapping,
  errorCorrection = 'M',
}: LabelPreviewComponentProps) {
  const labelData = useMemo(() => {
    return {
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
      id: 'preview',
    }
  }, [row, mapping])

  const { svg: qrSvg, isLoading } = useQR({
    content: labelData.qrContent,
    errorCorrection,
  })

  const labelWidthPx = LABEL_WIDTH_MM * MM_TO_PX
  const labelHeightPx = LABEL_HEIGHT_MM * MM_TO_PX
  const qrSizePx = QR_SIZE_MM * MM_TO_PX

  return (
    <div
      className="font-label relative overflow-hidden border border-gray-300 bg-white shadow-sm"
      style={{
        width: `${labelWidthPx}px`,
        height: `${labelHeightPx}px`,
      }}
    >
      <div className="flex h-full w-full items-center justify-center gap-1 px-1">
        {/* QR Code */}
        <div
          className="flex-shrink-0"
          style={{
            width: `${qrSizePx}px`,
            height: `${qrSizePx}px`,
          }}
        >
          {isLoading ? (
            <div className="h-full w-full animate-pulse rounded bg-gray-200" />
          ) : qrSvg ? (
            <div dangerouslySetInnerHTML={{ __html: qrSvg }} />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gray-100 text-xs text-gray-400">
              No QR
            </div>
          )}
        </div>

        {/* Text Lines */}
        <div className="flex min-w-0 flex-1 flex-col justify-center overflow-hidden">
          <div className="truncate text-[8px] font-medium leading-tight text-[var(--sea-ink)]">
            {labelData.topText}
          </div>
          <div className="truncate text-[8px] font-medium leading-tight text-[var(--sea-ink)]">
            {labelData.midText}
          </div>
          <div className="truncate text-[8px] font-medium leading-tight text-[var(--sea-ink)]">
            {labelData.botText}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LabelPreview
