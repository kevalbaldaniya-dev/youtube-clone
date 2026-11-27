import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('FrameDeck caught rendering error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[400px] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 mb-4">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-[#F4F6FA] mb-2">Something went wrong</h2>
          <p className="text-sm text-[#9CA6B8] max-w-md mb-6">
            We encountered an unexpected error while displaying this component. Your session and state remain safe.
          </p>
          <Button variant="secondary" onClick={this.handleReset} leftIcon={<RotateCcw className="w-4 h-4" />}>
            Reload Page
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
