import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an unhandled React crash:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-6">
          <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-md p-8 text-center">
            
            {/* Error Shield Icon */}
            <div className="w-12 h-12 bg-red-950/20 border border-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-red-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>

            <h1 className="text-lg font-semibold tracking-tight text-white mb-2">Application Render Crash</h1>
            
            <p className="text-xs text-zinc-500 mb-6 leading-relaxed">
              A runtime rendering error occurred in the React DOM node hierarchy. IndicParam has caught the crash gracefully.
            </p>

            {/* Error Message Stack Preview */}
            <div className="bg-zinc-950 border border-zinc-850 rounded p-4 mb-6 text-left overflow-x-auto max-h-36 font-mono text-[10px]">
              <span className="text-red-400 block mb-1">
                {this.state.error?.toString()}
              </span>
              <span className="text-zinc-600 block leading-tight">
                {this.state.errorInfo?.componentStack?.split('\n').slice(0, 3).join('\n')}
              </span>
            </div>

            <button
              onClick={this.handleReset}
              className="w-full py-2 px-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-semibold text-xs rounded transition-all cursor-pointer"
            >
              Reset Application & Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
