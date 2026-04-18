import { useMemo } from 'react'
import { qrcode } from 'etiket'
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
      qrContent: mapping.qrColumn ? row[mapping.qrColumn] || '' : '',
      topText: mapping.topColumn ? row[mapping.topColumn] || '' : '',
      midText: mapping.midColumn ? row[mapping.midColumn] || '' : '',
      botText: mapping.botColumn ? row[mapping.botColumn] || '' : '',
      id: 'preview',
    }
  }, [row, mapping])

  const qrSvg = useMemo(() => {
    if (!labelData.qrContent) return ''
    try {
      return qrcode(labelData.qrContent, {
        size: QR_SIZE_MM,
        unit: 'mm',
        ecLevel: errorCorrection,
        margin: 0,
        color: '#000',
        background: '#fff',
        dotType: 'square',
      })
    } catch {
      return ''
    }
  }, [labelData.qrContent, errorCorrection])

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
          dangerouslySetInnerHTML={qrSvg ? { __html: qrSvg } : undefined}
        >
          {!qrSvg && (
            <div className="flex h-full w-full items-center justify-center bg-gray-100 text-xs text-gray-400">
              No QR
            </div>
          )}
        </div>

        {/* Text Lines */}
        <div className="flex min-w-0 flex-1 flex-col justify-center overflow-hidden">
          <div className="truncate text-[8px] font-medium leading-tight text-[var(--sea-ink)]">
            {labelData.topText || '\u00A0'}
          </div>
          <div className="truncate text-[8px] font-medium leading-tight text-[var(--sea-ink)]">
            {labelData.midText || '\u00A0'}
          </div>
          <div className="truncate text-[8px] font-medium leading-tight text-[var(--sea-ink)]">
            {labelData.botText || '\u00A0'}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LabelPreview
