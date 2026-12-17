'use client';
import { Component, ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  reset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div
          className="min-h-[400px] flex items-center justify-center p-8"
          style={{ backgroundColor: 'var(--bg-primary)' }}
        >
          <div
            className="max-w-md text-center rounded-3xl border p-8"
            style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
          >
            <div
              className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{ backgroundColor: 'rgba(220, 38, 38, 0.1)' }}
            >
              <AlertCircle className="w-8 h-8" style={{ color: 'var(--error)' }} />
            </div>
            <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              משהו השתבש
            </h2>
            <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>
              נתקלנו בשגיאה. אנא נסו שוב או רעננו את הדף.
            </p>
            <button
              onClick={this.reset}
              className="px-6 py-2.5 rounded-full text-sm font-semibold text-white transition-all hover:scale-[1.02]"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              נסו שוב
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
