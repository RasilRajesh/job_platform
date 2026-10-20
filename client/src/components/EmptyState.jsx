import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({
    title = 'No records found',
    message = 'There is nothing to display here at the moment.',
    action,
    icon: Icon = Inbox,
    className = ''
}) {
    return (
        <div
            className={`empty-state ${className}`.trim()}
            style={{
                textAlign: 'center',
                padding: '48px 24px',
                background: 'var(--surface)',
                border: '1px dashed var(--border)',
                borderRadius: 'var(--radius-md)',
                margin: '20px 0'
            }}
        >
            <div
                style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    background: 'var(--primary-soft)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px auto'
                }}
            >
                <Icon size={28} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', marginBottom: '8px' }}>
                {title}
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 20px auto', lineHeight: 1.5 }}>
                {message}
            </p>
            {action && <div>{action}</div>}
        </div>
    );
}
