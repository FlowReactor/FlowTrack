import type { ReactNode } from 'react'
import { Component } from 'react'

interface Props { children: ReactNode, fallback?: ReactNode }
interface State { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  render() {
    if (this.state.error) {
      return this.props.fallback ?? (
        <div className="h-full flex flex-col items-center justify-center gap-3 p-8 text-center">
          <p className="text-sm text-muted-foreground font-medium">Something went wrong</p>
          <p className="max-w-xs text-xs text-muted-foreground/60 font-mono">{this.state.error.message}</p>
          <button
            onClick={() => this.setState({ error: null })}
            className="text-xs text-primary hover:underline"
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
