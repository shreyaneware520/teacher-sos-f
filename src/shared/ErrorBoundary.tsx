import React from 'react';
import { Banner, Button } from './ui';

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error('The page crashed:', error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="mx-auto grid min-h-dvh max-w-md content-center gap-4 p-5">
        <Banner>This page could not be shown. Reload to try again.</Banner>
        <Button onClick={() => window.location.reload()}>Reload page</Button>
      </main>
    );
  }
}
