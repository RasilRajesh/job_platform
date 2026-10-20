import React from 'react';

export default function Input({
    id,
    label,
    type = 'text',
    value,
    onChange,
    placeholder = '',
    required = false,
    error,
    helperText,
    icon: Icon,
    className = '',
    style = {},
    ...props
}) {
    return (
        <div className={`input-group ${className}`.trim()} style={{ marginBottom: '14px', ...style }}>
            {label && (
                <label
                    htmlFor={id}
                    className="input-label"
                    style={{
                        display: 'block',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: 'var(--text)',
                        marginBottom: '6px'
                    }}
                >
                    {label} {required && <span style={{ color: 'var(--danger)' }}>*</span>}
                </label>
            )}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                {Icon && (
                    <span
                        style={{
                            position: 'absolute',
                            left: '12px',
                            color: 'var(--text-muted)',
                            pointerEvents: 'none',
                            display: 'flex',
                            alignItems: 'center'
                        }}
                    >
                        <Icon size={16} />
                    </span>
                )}
                <input
                    id={id}
                    type={type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    required={required}
                    className={`form-input ${error ? 'input-error' : ''}`}
                    style={{
                        width: '100%',
                        paddingLeft: Icon ? '38px' : '12px',
                        paddingRight: '12px',
                        height: '42px',
                        borderRadius: 'var(--radius-sm)',
                        border: error ? '1px solid var(--danger)' : '1px solid var(--border)',
                        background: 'var(--surface)',
                        color: 'var(--text)',
                        fontSize: '14px',
                        outline: 'none',
                        transition: 'border-color 0.2s, box-shadow 0.2s'
                    }}
                    {...props}
                />
            </div>
            {error ? (
                <span style={{ color: 'var(--danger)', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                    {error}
                </span>
            ) : helperText ? (
                <span style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                    {helperText}
                </span>
            ) : null}
        </div>
    );
}
