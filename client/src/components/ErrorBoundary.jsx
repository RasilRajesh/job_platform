import React from 'react';

export class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null });
        window.location.href = '/';
    };

    render() {
        if (this.state.hasError) {
            return (
                <div
                    style={{
                        minHeight: '100vh',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: '#fafaf9',
                        padding: '24px',
                        fontFamily: "'Inter', system-ui, sans-serif"
                    }}
                >
                    <div
                        style={{
                            maxWidth: '480px',
                            width: '100%',
                            background: '#ffffff',
                            borderRadius: '12px',
                            border: '1px solid #e5e5e5',
                            padding: '32px',
                            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)',
                            textAlign: 'center'
                        }}
                    >
                        <div
                            style={{
                                width: '56px',
                                height: '56px',
                                borderRadius: '50%',
                                background: '#fee2e2',
                                color: '#dc2626',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 16px auto'
                            }}
                        >
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                                <line x1="12" y1="9" x2="12" y2="13" />
                                <line x1="12" y1="17" x2="12.01" y2="17" />
                            </svg>
                        </div>
                        <h2 style={{ fontSize: '20px', fontWeight: 600, fontFamily: "'Manrope', 'Inter', sans-serif", color: '#171717', marginBottom: '8px' }}>
                            Something went wrong
                        </h2>
                        <p style={{ fontSize: '14px', color: '#737373', lineHeight: 1.5, marginBottom: '20px' }}>
                            An unexpected error occurred while displaying this page.
                        </p>
                        {this.state.error && (
                            <pre
                                style={{
                                    textAlign: 'left',
                                    fontSize: '12px',
                                    background: '#fafaf9',
                                    padding: '12px',
                                    borderRadius: '6px',
                                    overflowX: 'auto',
                                    marginBottom: '20px',
                                    color: '#404040'
                                }}
                            >
                                {this.state.error.message || String(this.state.error)}
                            </pre>
                        )}
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                style={{
                                    padding: '10px 20px',
                                    background: '#171717',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontWeight: 500,
                                    cursor: 'pointer'
                                }}
                            >
                                Reload Page
                            </button>
                            <button
                                type="button"
                                onClick={this.handleReset}
                                style={{
                                    padding: '10px 20px',
                                    background: '#ffffff',
                                    color: '#171717',
                                    border: '1px solid #e5e5e5',
                                    borderRadius: '8px',
                                    fontWeight: 500,
                                    cursor: 'pointer'
                                }}
                            >
                                Go to Homepage
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
