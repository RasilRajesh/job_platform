import { Link } from 'react-router-dom';

/**
 * NEXORA logo — a simple geometric "N" mark with clean wordmark.
 */
export function LogoMark({ size = 34 }) {
    return (
        <span
            className="logo-mark"
            style={{ width: size, height: size, borderRadius: Math.round(size * 0.27) }}
            aria-hidden="true"
        >
            <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none">
                <path
                    d="M5 19V5h3.4l7.2 9.4V5H19v14h-3.4l-7.2-9.4V19H5z"
                    fill="#FFFFFF"
                />
            </svg>
        </span>
    );
}

export default function Logo({ to = '/', showTagline = false, size = 34, onClick }) {
    return (
        <Link to={to} className="logo" onClick={onClick} aria-label="NEXORA home">
            <LogoMark size={size} />
            <span className="logo-text">
                <span className="logo-name">NEXORA</span>
                {showTagline && <span className="logo-tagline">Find your next opportunity.</span>}
            </span>
        </Link>
    );
}
