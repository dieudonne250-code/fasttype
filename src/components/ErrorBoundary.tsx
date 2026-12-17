import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  label: string;
}

export default class ErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="rounded-lg border border-line bg-surface p-4 text-sm text-sub">
          <p className="text-main">Something went wrong in the {this.props.label}.</p>
          <button
            type="button"
            className="mt-2 rounded bg-raised px-3 py-1 text-main hover:bg-line"
            onClick={() => this.setState({ error: null })}
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
