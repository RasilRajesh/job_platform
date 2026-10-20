import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, Bookmark, ArrowUpRight, Zap, CheckCircle2 } from 'lucide-react';
import { formatSalary, formatTimeAgo } from '../utils/format';
import Avatar from './ui/Avatar';
import Badge from './ui/Badge';

export default function JobCard({
    job,
    saved = false,
    onToggleSave,
    showSave = true,
    actions,
    className = ''
}) {
    if (!job) return null;

    const isInternship = job.type === 'internship';
    const isRemote = job.workMode === 'remote' ||
                     job.location?.toLowerCase().includes('remote') ||
                     job.location?.toLowerCase().includes('work from home');

    const formattedPay = formatSalary(job.salary, job.payType);

    return (
        <article
            className={`job-card ${className}`.trim()}
            style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '20px',
                boxShadow: 'var(--shadow-sm)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative'
            }}
        >
            <div>
                {/* Header: Title + Badges + Bookmark */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '14px' }}>
                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                            <Badge variant={isInternship ? 'accent' : 'primary'} size="sm">
                                {isInternship ? 'Internship' : 'Job'}
                            </Badge>
                            {isRemote && (
                                <Badge variant="success" size="sm">
                                    Work from home
                                </Badge>
                            )}
                        </div>

                        <h3 style={{ fontSize: '17px', fontWeight: 700, margin: '2px 0 4px 0', lineHeight: 1.3 }}>
                            <Link
                                to={`/jobs/${job._id}`}
                                style={{ color: 'var(--text)', textDecoration: 'none', transition: 'color 0.2s' }}
                                className="hover-link"
                            >
                                {job.title}
                            </Link>
                        </h3>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>
                            <Link
                                to={job.companyRef ? `/companies/${job.companyRef._id}` : `/jobs?search=${encodeURIComponent(job.company)}`}
                                style={{ color: 'var(--text-muted)', fontWeight: 600, textDecoration: 'none' }}
                            >
                                {job.company}
                            </Link>
                            <span>•</span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                <MapPin size={13} />
                                {job.location}
                            </span>
                        </div>
                    </div>

                    {showSave && onToggleSave && (
                        <button
                            type="button"
                            className={`bookmark-btn ${saved ? 'saved' : ''}`}
                            onClick={(e) => {
                                e.preventDefault();
                                onToggleSave(job._id);
                            }}
                            aria-label={saved ? 'Remove bookmark' : 'Bookmark job'}
                            style={{
                                background: saved ? 'var(--primary-soft)' : 'transparent',
                                border: '1px solid var(--border)',
                                borderRadius: '50%',
                                width: '34px',
                                height: '34px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                color: saved ? 'var(--primary)' : 'var(--text-muted)',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
                        </button>
                    )}
                </div>

                {/* Details grid: Salary/Stipend, Duration, Work Mode */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: isInternship ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)',
                        gap: '12px',
                        background: 'var(--bg-subtle)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '12px 14px',
                        margin: '12px 0 14px 0'
                    }}
                >
                    <div>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>
                            {isInternship ? 'Stipend' : 'CTC / Salary'}
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)' }}>
                            {formattedPay}
                        </span>
                    </div>

                    {isInternship && (
                        <div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>
                                Duration
                            </span>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)' }}>
                                {job.duration || '3 Months'}
                            </span>
                        </div>
                    )}

                    <div>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>
                            Mode
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', textTransform: 'capitalize' }}>
                            {job.workMode || 'On-site'}
                        </span>
                    </div>
                </div>

                {/* Skills Chips */}
                {job.skills && job.skills.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
                        {job.skills.slice(0, 4).map((skill) => (
                            <span
                                key={skill}
                                style={{
                                    fontSize: '11px',
                                    fontWeight: 500,
                                    padding: '3px 8px',
                                    background: 'var(--surface)',
                                    border: '1px solid var(--border)',
                                    borderRadius: 'var(--radius-sm)',
                                    color: 'var(--text-muted)'
                                }}
                            >
                                {skill}
                            </span>
                        ))}
                        {job.skills.length > 4 && (
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', alignSelf: 'center' }}>
                                +{job.skills.length - 4} more
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Footer: Posted time + Actively hiring tag + View Details Link */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--border)',
                    marginTop: '8px'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} />
                        {formatTimeAgo(job.createdAt)}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <Zap size={11} /> Actively hiring
                    </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Link
                        to={`/jobs/${job._id}`}
                        className="btn btn-primary btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
                    >
                        <span>Apply</span>
                        <ArrowUpRight size={14} />
                    </Link>
                    {actions}
                </div>
            </div>
        </article>
    );
}
