import React from 'react';

export default function Badge({
    children,
    variant = 'neutral',
    size = 'md',
    icon: Icon,
    className = '',
    style = {},
    ...props
}) {
    const variantStyles = {
        primary: {
            background: 'var(--primary-soft)',
            color: 'var(--primary)',
            border: '1px solid var(--primary-border)'
        },
        success: {
            background: 'var(--success-soft)',
            color: 'var(--success)',
            border: '1px solid rgba(16, 185, 129, 0.25)'
        },
        warning: {
            background: 'var(--warning-soft)',
            color: 'var(--warning)',
            border: '1px solid rgba(245, 158, 11, 0.25)'
        },
        danger: {
            background: 'var(--danger-soft)',
            color: 'var(--danger)',
            border: '1px solid rgba(239, 68, 68, 0.25)'
        },
        neutral: {
            background: 'var(--bg-subtle)',
            color: 'var(--text-muted)',
            border: '1px solid var(--border)'
        },
        accent: {
            background: 'var(--accent-soft)',
            color: '#d97706',
            border: '1px solid rgba(217, 119, 6, 0.25)'
        }
    };

    const sizeStyles = {
        sm: { fontSize: '11px', padding: '2px 8px', height: '22px' },
        md: { fontSize: '12px', padding: '3px 10px', height: '26px' },
        lg: { fontSize: '13px', padding: '4px 12px', height: '30px' }
    };

    return (
        <span
            className={`badge ${className}`.trim()}
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontWeight: 600,
                borderRadius: 'var(--radius-pill)',
                whiteSpace: 'nowrap',
                lineHeight: 1,
                ...variantStyles[variant] || variantStyles.neutral,
                ...sizeStyles[size] || sizeStyles.md,
                ...style
            }}
            {...props}
        >
            {Icon && <Icon size={size === 'sm' ? 12 : 14} />}
            {children}
        </span>
    );
}
