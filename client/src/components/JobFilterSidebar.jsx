import React from 'react';
import { MapPin, SlidersHorizontal, RotateCcw } from 'lucide-react';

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
    { value: 'remote', label: 'Remote' },
    { value: 'hybrid', label: 'Hybrid' },
    { value: 'on-site', label: 'On-site' }
];

const SALARY_OPTIONS = [
    { value: '', label: 'Any salary' },
    { value: '5', label: '5+' },
    { value: '10', label: '10+' },
    { value: '25', label: '25+' },
    { value: '50', label: '50+' }
];

export default function JobFilterSidebar({
    filters = {},
    onFilterChange,
    onReset,
    isInternshipPage = false
}) {
    return (
        <aside className="filter-card" aria-label="Job filters">
            <div className="filter-card-head">
                <span className="filter-card-title">
                    <SlidersHorizontal size={17} />
                    Filters
                </span>
                <button type="button" className="filter-reset" onClick={onReset}>
                    <RotateCcw size={13} /> Clear all
                </button>
            </div>

            <label className="filter-check">
                <span>Work from home only</span>
                <input
                    type="checkbox"
                    checked={filters.remote === 'true'}
                    onChange={() => onFilterChange('remote', filters.remote === 'true' ? '' : 'true')}
                />
            </label>

            <div className="filter-group">
                <label htmlFor="filter-category">Job category</label>
                <select
                    id="filter-category"
                    value={filters.category || ''}
                    onChange={(e) => onFilterChange('category', e.target.value)}
                >
                    {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat === 'All Categories' ? '' : cat}>
                            {cat}
                        </option>
                    ))}
                </select>
            </div>

            <div className="filter-group">
                <label htmlFor="filter-location">Location</label>
                <div className="filter-field-icon">
                    <MapPin size={15} />
                    <input
                        id="filter-location"
                        type="text"
                        value={filters.location || ''}
                        onChange={(e) => onFilterChange('location', e.target.value)}
                        placeholder="e.g. Bangalore, Mumbai"
                    />
                </div>
            </div>

            <div className="filter-group">
                <label htmlFor="filter-work-mode">Work mode</label>
                <select
                    id="filter-work-mode"
                    value={filters.workMode || ''}
                    onChange={(e) => onFilterChange('workMode', e.target.value)}
                >
                    {WORK_MODES.map((mode) => (
                        <option key={mode.value} value={mode.value}>{mode.label}</option>
                    ))}
                </select>
            </div>

            {!isInternshipPage && (
                <div className="filter-group">
                    <label htmlFor="filter-employment">Employment type</label>
                    <select
                        id="filter-employment"
                        value={filters.employmentType || ''}
                        onChange={(e) => onFilterChange('employmentType', e.target.value)}
                    >
                        <option value="">All types</option>
                        <option value="full-time">Full-time</option>
                        <option value="part-time">Part-time</option>
                        <option value="contract">Contract</option>
                    </select>
                </div>
            )}

            {isInternshipPage && (
                <div className="filter-group">
                    <label htmlFor="filter-duration">Max duration</label>
                    <select
                        id="filter-duration"
                        value={filters.duration || ''}
                        onChange={(e) => onFilterChange('duration', e.target.value)}
                    >
                        {DURATIONS.map((dur) => (
                            <option key={dur} value={dur === 'Any duration' ? '' : dur}>
                                {dur}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {!isInternshipPage && (
                <div className="filter-group" style={{ marginBottom: 0 }}>
                    <label htmlFor="filter-salary">Salary</label>
                    <select
                        id="filter-salary"
                        value={filters.minSalary || ''}
                        onChange={(e) => onFilterChange('minSalary', e.target.value)}
                    >
                        {SALARY_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>
            )}
        </aside>
    );
}
