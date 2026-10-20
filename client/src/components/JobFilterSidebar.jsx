import React from 'react';
import { Search, MapPin, SlidersHorizontal, RotateCcw, Check, Sparkles } from 'lucide-react';

const CATEGORIES = [
    'All Categories',
    'Software Development',
    'Marketing',
    'Design',
    'Data Science',
    'Human Resources',
    'Finance',
    'Content Writing',
    'Sales'
];

const DURATIONS = [
    'Any duration',
    '1 Month',
    '2 Months',
    '3 Months',
    '6 Months'
];

const WORK_MODES = [
    { value: '', label: 'All Modes' },
    { value: 'remote', label: 'Work from home' },
    { value: 'on-site', label: 'On-site (In-office)' },
    { value: 'hybrid', label: 'Hybrid' }
];

export default function JobFilterSidebar({
    filters = {},
    onFilterChange,
    onReset,
    isInternshipPage = false
}) {
    return (
        <aside
            style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '24px 20px',
                boxShadow: 'var(--shadow-sm)',
                height: 'fit-content'
            }}
        >
            {/* Header: Title + Reset */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: 700, color: 'var(--text)' }}>
                    <SlidersHorizontal size={18} color="var(--primary)" />
                    <span>Filters</span>
                </div>
                <button
                    type="button"
                    onClick={onReset}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--primary)',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                    }}
                >
                    <RotateCcw size={13} />
                    <span>Clear all</span>
                </button>
            </div>

            {/* Work From Home Toggle */}
            <div
                style={{
                    background: 'var(--primary-soft)',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--primary-border)',
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer'
                }}
                onClick={() => onFilterChange('remote', filters.remote === 'true' ? '' : 'true')}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={16} color="var(--primary)" />
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--primary)' }}>
                        Work from home
                    </span>
                </div>
                <input
                    type="checkbox"
                    checked={filters.remote === 'true'}
                    onChange={() => {}}
                    style={{ accentColor: 'var(--primary)', width: '16px', height: '16px', cursor: 'pointer' }}
                />
            </div>

            {/* Keyword / Profile Search */}
            <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    Keyword / Skill
                </label>
                <div style={{ position: 'relative' }}>
                    <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        value={filters.search || ''}
                        onChange={(e) => onFilterChange('search', e.target.value)}
                        placeholder="e.g. React, Python, Marketing"
                        style={{
                            width: '100%',
                            height: '38px',
                            paddingLeft: '34px',
                            paddingRight: '10px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border)',
                            background: 'var(--surface)',
                            fontSize: '13px',
                            outline: 'none'
                        }}
                    />
                </div>
            </div>

            {/* Category Dropdown */}
            <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    Category
                </label>
                <select
                    value={filters.category || ''}
                    onChange={(e) => onFilterChange('category', e.target.value === 'All Categories' ? '' : e.target.value)}
                    style={{
                        width: '100%',
                        height: '38px',
                        padding: '0 10px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)',
                        background: 'var(--surface)',
                        fontSize: '13px',
                        outline: 'none',
                        cursor: 'pointer'
                    }}
                >
                    {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat === 'All Categories' ? '' : cat}>
                            {cat}
                        </option>
                    ))}
                </select>
            </div>

            {/* Location Input */}
            <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    Location
                </label>
                <div style={{ position: 'relative' }}>
                    <MapPin size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        value={filters.location || ''}
                        onChange={(e) => onFilterChange('location', e.target.value)}
                        placeholder="e.g. Bangalore, Mumbai"
                        style={{
                            width: '100%',
                            height: '38px',
                            paddingLeft: '34px',
                            paddingRight: '10px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border)',
                            background: 'var(--surface)',
                            fontSize: '13px',
                            outline: 'none'
                        }}
                    />
                </div>
            </div>

            {/* Work Mode */}
            <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    Work Mode
                </label>
                <select
                    value={filters.workMode || ''}
                    onChange={(e) => onFilterChange('workMode', e.target.value)}
                    style={{
                        width: '100%',
                        height: '38px',
                        padding: '0 10px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)',
                        background: 'var(--surface)',
                        fontSize: '13px',
                        outline: 'none',
                        cursor: 'pointer'
                    }}
                >
                    {WORK_MODES.map((mode) => (
                        <option key={mode.value} value={mode.value}>
                            {mode.label}
                        </option>
                    ))}
                </select>
            </div>

            {/* Duration (if Internship) */}
            {isInternshipPage && (
                <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                        Max Duration
                    </label>
                    <select
                        value={filters.duration || ''}
                        onChange={(e) => onFilterChange('duration', e.target.value === 'Any duration' ? '' : e.target.value)}
                        style={{
                            width: '100%',
                            height: '38px',
                            padding: '0 10px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border)',
                            background: 'var(--surface)',
                            fontSize: '13px',
                            outline: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        {DURATIONS.map((dur) => (
                            <option key={dur} value={dur === 'Any duration' ? '' : dur}>
                                {dur}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Employment Type (if Jobs page) */}
            {!isInternshipPage && (
                <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                        Job Type
                    </label>
                    <select
                        value={filters.employmentType || ''}
                        onChange={(e) => onFilterChange('employmentType', e.target.value)}
                        style={{
                            width: '100%',
                            height: '38px',
                            padding: '0 10px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border)',
                            background: 'var(--surface)',
                            fontSize: '13px',
                            outline: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        <option value="">All Types</option>
                        <option value="full-time">Full-time</option>
                        <option value="part-time">Part-time</option>
                        <option value="contract">Contract</option>
                    </select>
                </div>
            )}
        </aside>
    );
}
