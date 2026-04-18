import { createFileRoute, useSearch } from '@tanstack/react-router'
import { useEffect } from 'react'

// Types for print route search params
interface PrintSearchParams {
  qrColumn?: string
  topColumn?: string
  midColumn?: string
  botColumn?: string
  skipHeader?: boolean
  errorCorrection?: 'L' | 'M' | 'Q' | 'H'
  hGap?: number
  vGap?: number
}

export const Route = createFileRoute('/print')({
  component: PrintPage,
})

function PrintPage() {
  const search = useSearch({ from: '/print' }) as PrintSearchParams

  // Auto-trigger print dialog on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      window.print()
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <main className="print-page">
      {/* A4 Container - 210mm x 297mm */}
      <div className="a4-container">
        <div className="print-layout">
          <p className="text-center text-gray-500 py-20">
            Print layout will be rendered here.
          </p>
          <p className="text-center text-sm text-gray-400">
            QR Column: {search.qrColumn || 'Not set'}
          </p>
        </div>
      </div>
    </main>
  )
}
