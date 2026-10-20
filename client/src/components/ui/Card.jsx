import React from 'react';

export default function Card({
    children,
    className = '',
    style = {},
    hoverable = false,
    onClick,
    ...props
}) {
    return (
        <div
            className={`card ${hoverable ? 'card-hoverable' : ''} ${className}`.trim()}
            onClick={onClick}
            style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '20px',
                boxShadow: 'var(--shadow-sm)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
                cursor: onClick ? 'pointer' : 'default',
                ...style
            }}
            {...props}
        >
            {children}
        </div>
    );
}
