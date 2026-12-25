import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Bookmark, ArrowRight, Briefcase } from 'lucide-react';
import { formatSalary, formatTimeAgo } from '../utils/format';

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
    const workModeLabel = job.workMode
        ? job.workMode.charAt(0).toUpperCase() + job.workMode.slice(1)
        : 'On-site';

    return (
        <article className={`job-card ${className}`.trim()}>
            <div className="job-card-main">
                <div className="job-avatar" aria-hidden="true">
                    {job.companyRef?.logo
                        ? <img src={job.companyRef.logo} alt="" />
                        : (job.company?.[0]?.toUpperCase() || 'N')}
                </div>

                <div className="job-info">
                    <div className="job-title-row">
                        <div style={{ minWidth: 0 }}>
                            <h3 className="job-title">
                                <Link to={`/jobs/${job._id}`}>{job.title}</Link>
                            </h3>
                            <div className="job-company-line">
                                <Link
                                    to={job.companyRef ? `/companies/${job.companyRef._id}` : `/jobs?search=${encodeURIComponent(job.company)}`}
                                >
                                    {job.company}
                                </Link>
                                {isInternship && <span className="job-tag">Internship</span>}
                                {isRemote && <span className="job-tag">Work from home</span>}
                            </div>
                        </div>

                        {showSave && onToggleSave && (
                            <button
                                type="button"
                                className={`bookmark-btn${saved ? ' saved' : ''}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    onToggleSave(job._id);
                                }}
                                aria-label={saved ? 'Remove from saved jobs' : 'Save job'}
                            >
                                <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
                            </button>
                        )}
                    </div>

                    <div className="job-facts">
                        <span className="job-fact">
                            <MapPin size={14} /> {job.location}
                        </span>
                        <span className="job-fact">
                            <Briefcase size={14} /> {workModeLabel}
                        </span>
                        {isInternship && job.duration && (
                            <span className="job-fact">
                                <Clock size={14} /> {job.duration}
                            </span>
                        )}
                        <span className="job-fact salary">{formattedPay}</span>
                    </div>

                    {job.skills && job.skills.length > 0 && (
                        <div className="job-tags">
                            {job.skills.slice(0, 4).map((skill) => (
                                <span key={skill} className="job-tag">{skill}</span>
                            ))}
                            {job.skills.length > 4 && (
                                <span className="job-tag">+{job.skills.length - 4} more</span>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="job-card-footer">
                <span className="job-posted">
                    <Clock size={13} /> Posted {formatTimeAgo(job.createdAt)}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Link to={`/jobs/${job._id}`} className="btn btn-primary btn-sm">
                        View details <ArrowRight size={14} />
                    </Link>
                    {actions}
                </div>
            </div>
        </article>
    );
}
