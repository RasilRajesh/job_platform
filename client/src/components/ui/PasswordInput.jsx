import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function PasswordInput({
    id,
    label,
    rightAction,
    value,
    onChange,
    placeholder = 'Enter your password',
    required = false,
    error,
    helperText,
    autoComplete = 'current-password',
    className = '',
    style = {},
    name = 'password',
    ...props
}) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className={`input-group ${className}`.trim()} style={{ marginBottom: '14px', ...style }}>
            {label && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label
                        htmlFor={id}
                        className="input-label"
                        style={{
                            display: 'block',
                            fontSize: '13px',
                            fontWeight: 600,
                            color: 'var(--text)',
                            marginBottom: 0
                        }}
                    >
                        {label} {required && <span style={{ color: 'var(--danger)' }}>*</span>}
                    </label>
                    {rightAction}
                </div>
            )}
            <div className="input-wrapper" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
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
                    <Lock size={16} />
                </span>
                <input
                    id={id}
                    name={name}
                    type={showPassword ? 'text' : 'password'}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    required={required}
                    autoComplete={autoComplete}
                    className={`form-input ${error ? 'input-error' : ''}`}
                    style={{
                        width: '100%',
                        paddingLeft: '38px',
                        paddingRight: '42px',
                        height: '42px',
                        borderRadius: 'var(--radius-sm)',
                        border: error ? '1px solid var(--danger)' : '1px solid var(--border)',
                        background: 'var(--surface)',
                        fontSize: '14px',
                        outline: 'none',
                        transition: 'border-color 0.2s, box-shadow 0.2s'
                    }}
                    {...props}
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                        position: 'absolute',
                        right: '10px',
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: '4px 6px',
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: '4px'
                    }}
                >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
            {error ? (
                <span className="input-error-text" style={{ color: 'var(--danger)', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                    {error}
                </span>
            ) : helperText ? (
                <span className="input-helper-text" style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                    {helperText}
                </span>
            ) : null}
        </div>
    );
}
