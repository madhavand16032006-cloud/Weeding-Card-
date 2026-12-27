import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let friendly = 'Something went wrong while loading this page. Please refresh and try again.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed?.error && parsed.error.toLowerCase().includes('quota exceeded')) {
        friendly =
          'The daily free-tier database limit has been reached. It resets automatically at midnight Pacific time.';
      } else if (parsed?.error && parsed.error.toLowerCase().includes('insufficient permissions')) {
        friendly = 'You do not have permission to access this resource. Please sign in and try again.';
      }
    } catch {
      if (error.message && error.message.length < 180) {
        friendly = error.message;
      }
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8F4EC] px-6 text-[#2A181B]">
          <div className="w-full max-w-md border border-[#702C38]/25 bg-white p-8 text-center shadow-sm">
            <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#702C38]">
              Omtecho Wedding Cards
            </p>
            <h1 className="font-editorial mt-3 text-3xl font-medium">
              Please refresh the studio
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#2A181B]/75">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="mt-6 bg-[#702C38] px-6 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#F8F4EC] hover:bg-[#521E28]"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
