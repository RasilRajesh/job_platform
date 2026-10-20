import React from 'react';

export default function Select({
    id,
    label,
    value,
    onChange,
    options = [],
    placeholder = 'Select an option',
    required = false,
    error,
    helperText,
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
            <select
                id={id}
                value={value}
                onChange={onChange}
                required={required}
                className={`form-input ${error ? 'input-error' : ''}`}
                style={{
                    width: '100%',
                    padding: '0 12px',
                    height: '42px',
                    borderRadius: 'var(--radius-sm)',
                    border: error ? '1px solid var(--danger)' : '1px solid var(--border)',
                    background: 'var(--surface)',
                    color: 'var(--text)',
                    fontSize: '14px',
                    outline: 'none',
                    cursor: 'pointer'
                }}
                {...props}
            >
                {placeholder && (
                    <option value="" disabled>
                        {placeholder}
                    </option>
                )}
                {options.map((opt) => {
                    const val = typeof opt === 'object' ? opt.value : opt;
                    const lbl = typeof opt === 'object' ? opt.label : opt;
                    return (
                        <option key={val} value={val}>
                            {lbl}
                        </option>
                    );
                })}
            </select>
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
