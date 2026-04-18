import { Component  } from 'react'
import type {ReactNode} from 'react';

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error) => void
}

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

/**
 * Error Boundary for catching QR generation and rendering errors.
 *
 * Wraps components that may throw during render (like QR code generation)
 * and displays a fallback UI instead of crashing the entire application.
 */
export class QrErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  override componentDidCatch(error: Error): void {
    this.props.onError?.(error)
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="label-box">
            <div className="label-content">
              <div className="flex h-full w-full items-center justify-center bg-gray-100 text-xs text-gray-500">
                QR Error
              </div>
            </div>
          </div>
        )
      )
    }

    return this.props.children
  }
}

export default QrErrorBoundary
