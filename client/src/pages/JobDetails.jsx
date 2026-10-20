import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    MapPin, Clock, Briefcase, Bookmark, Trash2, Edit3,
    Users, ArrowLeft, CheckCircle2, Calendar, Award, Gift, Building2, Zap, ArrowUpRight
} from 'lucide-react';
import { checkSavedJob, deleteJob, getJobById, removeSavedJob, saveJob } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Skeleton } from '../components/ui/Skeleton';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/Modal';
import ErrorMessage from '../components/ErrorMessage';
import JobCard from '../components/JobCard';
import { formatDate, formatSalary, formatTimeAgo, recruiterIdFromJob } from '../utils/format';

export default function JobDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuth();
    const { success, error: toastError } = useToast();

    const [job, setJob] = useState(null);
    const [similarJobs, setSimilarJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saved, setSaved] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const isOwner = user?.role === 'recruiter' && job && String(recruiterIdFromJob(job)) === String(user.id);

    const loadJob = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await getJobById(id);
            setJob(data.job);
            setSimilarJobs(data.similarJobs || []);
            if (isAuthenticated && user?.role === 'jobseeker') {
                const check = await checkSavedJob(id);
                setSaved(Boolean(check.saved));
            }
        } catch (err) {
            setError(err.message || 'Failed to load listing');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadJob();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [id, isAuthenticated, user?.role]);

    const handleSave = async () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        const nextState = !saved;
        setSaved(nextState);
        try {
            if (saved) {
                await removeSavedJob(id);
                success('Removed from saved jobs');
            } else {
                await saveJob(id);
                success('Saved to bookmarks');
            }
        } catch (err) {
            setSaved(!nextState);
            toastError(err.message || 'Could not update bookmark');
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await deleteJob(id);
            success('Listing deleted successfully');
            navigate('/my-jobs');
        } catch (err) {
            toastError(err.message || 'Failed to delete listing');
        } finally {
            setIsDeleting(false);
            setShowDeleteModal(false);
        }
    };

    if (loading) {
        return (
            <div className="container" style={{ maxWidth: '900px', margin: '40px auto', padding: '0 16px' }}>
                <Skeleton width="100%" height="320px" borderRadius="var(--radius-lg)" />
            </div>
        );
    }

    if (error || !job) {
        return (
            <div className="container section" style={{ maxWidth: '840px' }}>
                <ErrorMessage message={error || 'Listing not found'} onRetry={loadJob} />
            </div>
        );
    }

    const isInternship = job.type === 'internship';
    const isRemote = job.workMode === 'remote' ||
                     job.location?.toLowerCase().includes('remote') ||
                     job.location?.toLowerCase().includes('work from home');

    return (
        <div className="container" style={{ maxWidth: '920px', margin: '30px auto', padding: '0 16px' }}>
            {/* Back Link */}
            <div style={{ marginBottom: '18px' }}>
                <Link
                    to={isInternship ? '/internships' : '/jobs'}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)', textDecoration: 'none' }}
                >
                    <ArrowLeft size={14} /> Back to all {isInternship ? 'internships' : 'jobs'}
                </Link>
            </div>

            {/* Main Listing Card */}
            <div
                style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-xl)',
                    padding: '36px',
                    boxShadow: 'var(--shadow-sm)',
                    marginBottom: '32px'
                }}
            >
                {/* Header: Logo, Title, Company */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'flex-start', justifyContent: 'space-between', paddingBottom: '24px', borderBottom: '1px solid var(--border)', marginBottom: '24px' }}>
                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                                <Badge variant={isInternship ? 'accent' : 'primary'}>
                                    {isInternship ? 'Internship' : 'Job'}
                                </Badge>
                                {isRemote && <Badge variant="success">Work from home</Badge>}
                                <Badge variant="neutral">{job.category}</Badge>
                            </div>

                            <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)', marginBottom: '6px', lineHeight: 1.2 }}>
                                {job.title}
                            </h1>

                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', fontSize: '14px', color: 'var(--text-muted)' }}>
                                {job.companyRef ? (
                                    <Link to={`/companies/${job.companyRef._id}`} style={{ fontWeight: 700, color: 'var(--primary)', textDecoration: 'none' }}>
                                        {job.company} &rarr;
                                    </Link>
                                ) : (
                                    <span style={{ fontWeight: 700, color: 'var(--text)' }}>{job.company}</span>
                                )}
                                <span>•</span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    <MapPin size={14} /> {job.location}
                                </span>
                                <span>•</span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    <Clock size={14} /> {formatTimeAgo(job.createdAt)}
                                </span>
                            </div>
                        </div>

                    {/* Bookmark action */}
                    {user?.role === 'jobseeker' && (
                        <button
                            type="button"
                            onClick={handleSave}
                            style={{
                                background: saved ? 'var(--primary-soft)' : 'transparent',
                                border: '1px solid var(--border)',
                                borderRadius: 'var(--radius-sm)',
                                padding: '8px 14px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                color: saved ? 'var(--primary)' : 'var(--text-muted)',
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: '13px'
                            }}
                        >
                            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
                            <span>{saved ? 'Saved' : 'Save'}</span>
                        </button>
                    )}
                </div>

                {/* Key Metrics Grid */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                        gap: '16px',
                        background: 'var(--bg-subtle)',
                        borderRadius: 'var(--radius-md)',
                        padding: '18px 20px',
                        marginBottom: '28px'
                    }}
                >
                    <div>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                            {isInternship ? 'Stipend' : 'Salary (CTC)'}
                        </span>
                        <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text)', marginTop: '2px' }}>
                            {formatSalary(job.salary, job.payType)}
                        </div>
                    </div>

                    {isInternship && (
                        <div>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                                Duration
                            </span>
                            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)', marginTop: '2px' }}>
                                {job.duration || '3 Months'}
                            </div>
                        </div>
                    )}

                    <div>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                            Start Date
                        </span>
                        <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)', marginTop: '2px' }}>
                            {job.startDate || 'Immediately'}
                        </div>
                    </div>

                    <div>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                            Openings
                        </span>
                        <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)', marginTop: '2px' }}>
                            {job.openings || 1} {job.openings > 1 ? 'positions' : 'position'}
                        </div>
                    </div>
                </div>

                {/* Desired Skills */}
                <div style={{ marginBottom: '28px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '10px' }}>
                        Required Skills
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {(job.skills || []).map((skill) => (
                            <span
                                key={skill}
                                style={{
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    padding: '5px 12px',
                                    background: 'var(--primary-soft)',
                                    color: 'var(--primary)',
                                    borderRadius: 'var(--radius-pill)',
                                    border: '1px solid var(--primary-border)'
                                }}
                            >
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>

                {/* About Role / Description */}
                <div style={{ marginBottom: '28px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '10px' }}>
                        About the Role
                    </h3>
                    <p style={{ fontSize: '14px', lineHeight: 1.7, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>
                        {job.description}
                    </p>
                </div>

                {/* Key Responsibilities */}
                {job.responsibilities && (
                    <div style={{ marginBottom: '28px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '10px' }}>
                            Key Responsibilities
                        </h3>
                        <p style={{ fontSize: '14px', lineHeight: 1.7, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>
                            {job.responsibilities}
                        </p>
                    </div>
                )}

                {/* Eligibility */}
                {job.eligibility && (
                    <div style={{ marginBottom: '28px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '10px' }}>
                            Who Can Apply (Eligibility)
                        </h3>
                        <p style={{ fontSize: '14px', lineHeight: 1.7, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>
                            {job.eligibility}
                        </p>
                    </div>
                )}

                {/* Perks & Benefits */}
                {job.perks && job.perks.length > 0 && (
                    <div style={{ marginBottom: '28px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '12px' }}>
                            Perks & Benefits
                        </h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                            {job.perks.map((perk) => (
                                <div
                                    key={perk}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontSize: '13px',
                                        padding: '6px 14px',
                                        borderRadius: 'var(--radius-sm)',
                                        background: 'var(--bg-subtle)',
                                        border: '1px solid var(--border)',
                                        fontWeight: 600
                                    }}
                                >
                                    <CheckCircle2 size={14} color="var(--success)" />
                                    <span>{perk}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* About Company */}
                {job.companyRef && (
                    <div style={{ marginBottom: '32px', padding: '20px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px' }}>
                            About {job.company}
                        </h3>
                        <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '12px' }}>
                            {job.companyRef.about || job.companyRef.tagline || 'Leading hiring organization.'}
                        </p>
                        <Link to={`/companies/${job.companyRef._id}`} style={{ fontSize: '13px', fontWeight: 700, color: 'var(--primary)', textDecoration: 'none' }}>
                            View company profile & other open roles &rarr;
                        </Link>
                    </div>
                )}

                {/* Action Bar */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
                    <div>
                        {job.deadline && (
                            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                Application deadline: <strong>{formatDate(job.deadline)}</strong>
                            </span>
                        )}
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                        {user?.role === 'jobseeker' && (
                            <Link
                                to={`/jobs/${job._id}/apply`}
                                className="btn btn-primary btn-lg"
                                style={{ textDecoration: 'none', fontWeight: 700, padding: '12px 32px' }}
                            >
                                Apply Now
                            </Link>
                        )}

                        {!isAuthenticated && (
                            <Link
                                to="/login"
                                className="btn btn-primary btn-lg"
                                style={{ textDecoration: 'none', fontWeight: 700, padding: '12px 32px' }}
                            >
                                Log in to Apply
                            </Link>
                        )}

                        {isOwner && (
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <Link to={`/jobs/${job._id}/applicants`} className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                    <Users size={16} />
                                    <span>View Applicants</span>
                                </Link>
                                <Link to={`/edit-job/${job._id}`} className="btn btn-ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                    <Edit3 size={15} />
                                    <span>Edit</span>
                                </Link>
                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    onClick={() => setShowDeleteModal(true)}
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                >
                                    <Trash2 size={15} />
                                    <span>Delete</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Similar Listings Section */}
            {similarJobs.length > 0 && (
                <div style={{ marginTop: '40px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '20px' }}>
                        Similar Opportunities
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                        {similarJobs.map((simJob) => (
                            <div
                                key={simJob._id}
                                style={{
                                    background: 'var(--surface)',
                                    border: '1px solid var(--border)',
                                    borderRadius: 'var(--radius-md)',
                                    padding: '16px',
                                    boxShadow: 'var(--shadow-sm)'
                                }}
                            >
                                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
                                    {simJob.type}
                                </div>
                                <h3 style={{ fontSize: '15px', fontWeight: 700, margin: '4px 0' }}>
                                    <Link to={`/jobs/${simJob._id}`} style={{ color: 'var(--text)', textDecoration: 'none' }}>
                                        {simJob.title}
                                    </Link>
                                </h3>
                                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                                    {simJob.company} • {simJob.location}
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '13px', fontWeight: 700 }}>
                                        {formatSalary(simJob.salary, simJob.payType)}
                                    </span>
                                    <Link to={`/jobs/${simJob._id}`} className="btn btn-ghost btn-sm">
                                        View
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Delete Modal */}
            <ConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Delete Listing?"
                message={`Are you sure you want to permanently delete "${job.title}"?`}
                confirmText="Delete listing"
                confirmVariant="danger"
                loading={isDeleting}
            />
        </div>
    );
}
