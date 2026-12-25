import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

function NotFound() {
    return (
        <div className="container section" style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
            <div className="empty-state" style={{ maxWidth: 460, width: '100%' }}>
                <div
                    style={{
                        width: 56,
                        height: 56,
                        borderRadius: 14,
                        background: 'var(--primary-soft)',
                        color: 'var(--primary)',
                        display: 'grid',
                        placeItems: 'center',
                        margin: '0 auto 16px'
                    }}
                >
                    <Compass size={26} />
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>
                    404
                </div>
                <h1 style={{ fontSize: 26, marginBottom: 8 }}>Page not found</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 22 }}>
                    The page you are looking for does not exist or has moved.
                </p>
                <Link to="/" className="btn btn-primary">
                    <ArrowLeft size={15} /> Back to home
                </Link>
            </div>
        </div>
    );
}

export default NotFound;
