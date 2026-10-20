import React from 'react';

export default function Tabs({
    tabs = [],
    activeTab,
    onChange,
    variant = 'underline', // 'underline' | 'pills'
    className = '',
    style = {}
}) {
    return (
        <div
            className={`tabs-nav ${variant === 'pills' ? 'tabs-pills' : 'tabs-underline'} ${className}`.trim()}
            style={{
                display: 'flex',
                gap: variant === 'pills' ? '8px' : '24px',
                borderBottom: variant === 'underline' ? '1px solid var(--border)' : 'none',
                overflowX: 'auto',
                ...style
            }}
        >
            {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => onChange(tab.id)}
                        className={`tab-btn ${isActive ? 'active' : ''}`}
                        style={{
                            background: variant === 'pills' ? (isActive ? 'var(--primary)' : 'transparent') : 'transparent',
                            color: variant === 'pills' ? (isActive ? '#ffffff' : 'var(--text-muted)') : (isActive ? 'var(--primary)' : 'var(--text-muted)'),
                            border: 'none',
                            padding: variant === 'pills' ? '8px 16px' : '12px 4px',
                            borderBottom: variant === 'underline' ? (isActive ? '2px solid var(--primary)' : '2px solid transparent') : 'none',
                            borderRadius: variant === 'pills' ? 'var(--radius-pill)' : '0',
                            fontWeight: isActive ? 600 : 500,
                            fontSize: '14px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            whiteSpace: 'nowrap',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        {tab.icon && <tab.icon size={16} />}
                        <span>{tab.label}</span>
                        {tab.badge !== undefined && (
                            <span
                                style={{
                                    fontSize: '11px',
                                    padding: '1px 7px',
                                    borderRadius: '10px',
                                    background: isActive && variant === 'pills' ? 'rgba(255,255,255,0.25)' : 'var(--bg-subtle)',
                                    color: isActive && variant === 'pills' ? '#fff' : 'var(--text-muted)',
                                    fontWeight: 700
                                }}
                            >
                                {tab.badge}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
