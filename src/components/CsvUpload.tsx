import { useCallback, useRef, useState } from 'react'
import { Upload, FileWarning, X } from 'lucide-react'

interface CsvUploadProps {
  onFileSelect: (file: File) => void
  onError?: (error: string) => void
  accept?: string
}

export default function CsvUpload({
  onFileSelect,
  onError,
  accept = '.csv',
}: CsvUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const validateFile = useCallback(
    (file: File): boolean => {
      setError(null)

      if (!file.name.toLowerCase().endsWith('.csv')) {
        const errorMsg = 'Please upload a CSV file (.csv extension)'
        setError(errorMsg)
        onError?.(errorMsg)
        return false
      }

      return true
    },
    [onError],
  )

  const handleFile = useCallback(
    (file: File) => {
      if (validateFile(file)) {
        setSelectedFile(file)
        setError(null)
        onFileSelect(file)
      }
    },
    [validateFile, onFileSelect],
  )

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      const files = e.dataTransfer.files
      if (files.length > 0) {
        if (files.length > 1) {
          const errorMsg = 'Please upload only one CSV file at a time'
          setError(errorMsg)
          onError?.(errorMsg)
          return
        }
        handleFile(files[0])
      }
    },
    [handleFile, onError],
  )

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (files && files.length > 0) {
        handleFile(files[0])
      }
    },
    [handleFile],
  )

  const handleClick = useCallback(() => {
    inputRef.current?.click()
  }, [])

  const handleClear = useCallback(() => {
    setSelectedFile(null)
    setError(null)
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }, [])

  return (
    <div className="w-full">
      <div
        onClick={handleClick}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`
          relative cursor-pointer rounded-2xl border-2 border-dashed p-8 transition-all
          ${
            isDragging
              ? 'border-[var(--lagoon-deep)] bg-[rgba(79,184,178,0.14)]'
              : error
                ? 'border-red-400 bg-red-50/50'
                : selectedFile
                  ? 'border-green-400 bg-green-50/50'
                  : 'border-[var(--line)] bg-[var(--chip-bg)] hover:border-[var(--lagoon-deep)] hover:bg-[rgba(79,184,178,0.08)]'
          }
        `}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleClick()
          }
        }}
        aria-label="Upload CSV file"
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          className="sr-only"
          aria-label="CSV file input"
        />

        <div className="flex flex-col items-center gap-3 text-center">
          {error ? (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                <FileWarning className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="font-medium text-red-700">{error}</p>
                <p className="mt-1 text-sm text-red-600/80">
                  Click or drag to try again
                </p>
              </div>
            </>
          ) : selectedFile ? (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <Upload className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-green-700">
                  {selectedFile.name}
                </p>
                <p className="mt-1 text-sm text-green-600/80">
                  {(selectedFile.size / 1024).toFixed(1)} KB • Click or drag to
                  replace
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleClear()
                }}
                className="mt-2 inline-flex items-center gap-1 rounded-full border border-red-200 bg-white px-3 py-1 text-sm font-medium text-red-600 transition hover:bg-red-50"
                aria-label="Clear selected file"
              >
                <X className="h-3.5 w-3.5" />
                Remove file
              </button>
            </>
          ) : (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[rgba(79,184,178,0.2)]">
                <Upload className="h-6 w-6 text-[var(--lagoon-deep)]" />
              </div>
              <div>
                <p className="font-medium text-[var(--sea-ink)]">
                  Drop your CSV file here
                </p>
                <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                  or click to browse • Only .csv files accepted
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
