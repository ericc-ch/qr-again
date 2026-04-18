import { ChevronDown } from 'lucide-react'
import type { ColumnMapping } from '../types'

interface ColumnMapperProps {
  headers: string[]
  mapping: ColumnMapping
  skipHeader: boolean
  onMappingChange: (mapping: ColumnMapping) => void
  onSkipHeaderChange: (skipHeader: boolean) => void
}

const selectStyles = `
  w-full appearance-none rounded-lg border border-[var(--line)]
  bg-[var(--input-bg)] px-3 py-2 pr-10 text-sm text-[var(--sea-ink)]
  focus:border-[var(--lagoon-deep)] focus:outline-none focus:ring-2 focus:ring-[var(--lagoon-deep)]/20
  disabled:cursor-not-allowed disabled:opacity-50
`

export default function ColumnMapper({
  headers,
  mapping,
  skipHeader,
  onMappingChange,
  onSkipHeaderChange,
}: ColumnMapperProps) {
  const handleChange = (field: keyof ColumnMapping, value: string) => {
    onMappingChange({
      ...mapping,
      [field]: value || null,
    })
  }

  const isComplete =
    mapping.qrColumn &&
    mapping.topColumn &&
    mapping.midColumn &&
    mapping.botColumn

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="skip-header"
          checked={skipHeader}
          onChange={(e) => onSkipHeaderChange(e.target.checked)}
          className="h-4 w-4 rounded border-[var(--line)] text-[var(--lagoon-deep)] focus:ring-[var(--lagoon-deep)]"
        />
        <label htmlFor="skip-header" className="text-sm text-[var(--sea-ink)]">
          Skip header row
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="qr-column"
            className="block text-sm font-medium text-[var(--sea-ink)]"
          >
            QR Code Content
            <span className="ml-1 text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              id="qr-column"
              value={mapping.qrColumn || ''}
              onChange={(e) => handleChange('qrColumn', e.target.value)}
              className={selectStyles}
            >
              <option value="">Select a column</option>
              {headers.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sea-ink-soft)]" />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="top-column"
            className="block text-sm font-medium text-[var(--sea-ink)]"
          >
            Top Text Line
            <span className="ml-1 text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              id="top-column"
              value={mapping.topColumn || ''}
              onChange={(e) => handleChange('topColumn', e.target.value)}
              className={selectStyles}
            >
              <option value="">Select a column</option>
              {headers.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sea-ink-soft)]" />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="mid-column"
            className="block text-sm font-medium text-[var(--sea-ink)]"
          >
            Middle Text Line
            <span className="ml-1 text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              id="mid-column"
              value={mapping.midColumn || ''}
              onChange={(e) => handleChange('midColumn', e.target.value)}
              className={selectStyles}
            >
              <option value="">Select a column</option>
              {headers.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sea-ink-soft)]" />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="bot-column"
            className="block text-sm font-medium text-[var(--sea-ink)]"
          >
            Bottom Text Line
            <span className="ml-1 text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              id="bot-column"
              value={mapping.botColumn || ''}
              onChange={(e) => handleChange('botColumn', e.target.value)}
              className={selectStyles}
            >
              <option value="">Select a column</option>
              {headers.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sea-ink-soft)]" />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm">
        <div
          className={`h-2 w-2 rounded-full ${
            isComplete ? 'bg-green-500' : 'bg-amber-500'
          }`}
        />
        <span className={isComplete ? 'text-green-700' : 'text-amber-700'}>
          {isComplete
            ? 'All columns mapped - ready to print'
            : 'Please map all 4 columns to continue'}
        </span>
      </div>
    </div>
  )
}
