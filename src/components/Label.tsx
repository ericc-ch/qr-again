import { useMemo } from 'react'
import { qrcode } from 'etiket'
import type { LabelData, QrErrorCorrectionLevel } from '../types'

interface LabelProps {
  data: LabelData
  errorCorrection?: QrErrorCorrectionLevel
}

/**
 * Label component for print layout.
 *
 * Renders a single QR code label with exact physical dimensions:
 * - Label box: 33mm × 15mm (landscape)
 * - QR code: 12mm × 12mm
 * - 3 text lines positioned to the right of the QR code
 * - All content centered within the label box
 *
 * Uses mm units for print accuracy. The component generates an SVG QR code
 * using the etiket library and renders it alongside text lines.
 */
export function Label({ data, errorCorrection = 'M' }: LabelProps) {
  const qrSvg = useMemo(() => {
    if (!data.qrContent) return ''
    try {
      return qrcode(data.qrContent, {
        size: 12,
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
  }, [data.qrContent, errorCorrection])

  return (
    <div className="label-box">
      <div className="label-content">
        {/* QR Code - 12mm × 12mm */}
        <div
          className="label-qr"
          dangerouslySetInnerHTML={qrSvg ? { __html: qrSvg } : undefined}
        >
          {!qrSvg && (
            <div className="flex h-full w-full items-center justify-center bg-gray-100 text-xs text-gray-400">
              No QR
            </div>
          )}
        </div>

        {/* Text Lines */}
        <div className="label-text">
          <div className="label-text-line">{data.topText || '\u00A0'}</div>
          <div className="label-text-line">{data.midText || '\u00A0'}</div>
          <div className="label-text-line">{data.botText || '\u00A0'}</div>
        </div>
      </div>
    </div>
  )
}

export default Label
