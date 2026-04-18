import { useEffect, useState, useRef } from 'react'
import { qrcode } from 'etiket'
import type { QrErrorCorrectionLevel } from '../types'

interface UseQROptions {
  content: string
  errorCorrection?: QrErrorCorrectionLevel
}

interface UseQRResult {
  svg: string
  isLoading: boolean
  error: Error | null
}

/**
 * Hook for asynchronous QR code generation with loading state.
 *
 * This hook offloads QR generation to a timeout to prevent blocking
 * the main thread, providing a smoother UX with loading feedback.
 */
export function useQR({
  content,
  errorCorrection = 'M',
}: UseQROptions): UseQRResult {
  const [svg, setSvg] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!content) {
      setSvg('')
      setIsLoading(false)
      setError(null)
      return
    }

    setIsLoading(true)
    setError(null)

    timeoutRef.current = setTimeout(() => {
      try {
        const qrSvg = qrcode(content, {
          size: 12,
          unit: 'mm',
          ecLevel: errorCorrection,
          margin: 0,
          color: '#000',
          background: '#fff',
          dotType: 'square',
        })
        setSvg(qrSvg)
        setIsLoading(false)
      } catch (err) {
        setError(err instanceof Error ? err : new Error('QR generation failed'))
        setSvg('')
        setIsLoading(false)
      }
    }, 0)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [content, errorCorrection])

  return { svg, isLoading, error }
}

export default useQR
