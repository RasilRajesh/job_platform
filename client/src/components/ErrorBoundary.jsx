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
                        background: '#f8fafc',
                        padding: '24px',
                        fontFamily: "'Inter', sans-serif"
                    }}
                >
                    <div
                        style={{
                            maxWidth: '480px',
                            width: '100%',
                            background: '#ffffff',
                            borderRadius: '12px',
                            border: '1px solid #e2e8f0',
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
                                color: '#ef4444',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '24px',
                                margin: '0 auto 16px auto'
                            }}
                        >
                            ⚠️
                        </div>
                        <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>
                            Something went wrong
                        </h2>
                        <p style={{ fontSize: '14px', color: '#64748b', lineHeight: 1.5, marginBottom: '20px' }}>
                            An unexpected error occurred while displaying this page.
                        </p>
                        {this.state.error && (
                            <pre
                                style={{
                                    textAlign: 'left',
                                    fontSize: '12px',
                                    background: '#f1f5f9',
                                    padding: '12px',
                                    borderRadius: '6px',
                                    overflowX: 'auto',
                                    marginBottom: '20px',
                                    color: '#334155'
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
                                    background: '#008BDC',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '6px',
                                    fontWeight: 600,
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
                                    color: '#334155',
                                    border: '1px solid #cbd5e1',
                                    borderRadius: '6px',
                                    fontWeight: 600,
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
