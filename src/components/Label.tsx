import { useQR } from '../hooks/useQR'
import { getDisplayText, getQrContent } from '../lib/valueUtils'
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
 * - QR code: fills 100% height (15mm × 15mm)
 * - 3 text lines positioned to the right of the QR code
 * - All content centered within the label box
 *
 * Uses mm units for print accuracy. The component generates an SVG QR code
 * using the etiket library and renders it alongside text lines.
 */
export function Label({ data, errorCorrection = 'M' }: LabelProps) {
  const normalizedQrContent = getQrContent(data.qrContent)
  const { svg: qrSvg, isLoading } = useQR({
    content: normalizedQrContent,
    errorCorrection,
  })

  return (
    <div className="label-box">
      <div className="label-content">
        {/* QR Code - fills 100% height */}
        <div className="label-qr">
          {isLoading ? (
            <div className="h-full w-full animate-pulse bg-gray-200" />
          ) : qrSvg ? (
            <div
              className="h-full w-full"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gray-100 text-xs text-gray-400">
              No QR
            </div>
          )}
        </div>

        {/* Text Lines */}
        <div className="label-text">
          <div className="label-text-line">{getDisplayText(data.topText)}</div>
          <div className="label-text-line">{getDisplayText(data.midText)}</div>
          <div className="label-text-line">{getDisplayText(data.botText)}</div>
        </div>
      </div>
    </div>
  )
}

export default Label
