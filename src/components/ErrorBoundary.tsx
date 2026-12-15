import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unbekannter Fehler in der Lernwelt.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('SchoolCraft ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen mc-world-bg flex items-center justify-center p-6">
          <div className="mc-panel max-w-lg w-full p-8 text-center space-y-5">
            <h1 className="font-pixel text-2xl text-[#1e1c18]">Hoppla, ein Block klemmt!</h1>
            <p className="text-[#5a5448] text-base leading-relaxed">
              Beim Laden deiner Lernwelt gab es ein kleines Problem. Klicke auf den Knopf unten,
              um frisch zu starten.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mc-btn mc-btn-primary px-6 py-3 text-base whitespace-nowrap"
            >
              Neu laden
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
