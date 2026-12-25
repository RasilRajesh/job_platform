import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    MapPin, Clock, Bookmark, Trash2, Edit3,
    Users, ArrowLeft, CheckCircle2, Calendar, ArrowRight
} from 'lucide-react';
import { checkSavedJob, deleteJob, getJobById, removeSavedJob, saveJob } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Skeleton } from '../components/ui/Skeleton';
import Badge from '../components/ui/Badge';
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
            <div className="job-details-page">
                <Skeleton width="100%" height="360px" borderRadius="var(--radius-lg)" />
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
        <div className="job-details-page">
            <Link to={isInternship ? '/internships' : '/jobs'} className="job-details-back">
                <ArrowLeft size={14} /> Back to all {isInternship ? 'internships' : 'jobs'}
            </Link>

            <div className="job-details-layout">
                <div>
                    {/* Main listing card */}
                    <div className="job-detail-card">
                        <div className="job-detail-head">
                            <div className="job-detail-head-top">
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div className="job-detail-badges">
                                        <Badge variant={isInternship ? 'accent' : 'primary'}>
                                            {isInternship ? 'Internship' : 'Job'}
                                        </Badge>
                                        {isRemote && <Badge variant="success">Work from home</Badge>}
                                        {job.category && <Badge variant="neutral">{job.category}</Badge>}
                                    </div>

                                    <h1 className="job-detail-title">{job.title}</h1>

                                    <div className="job-detail-meta">
                                        {job.companyRef ? (
                                            <Link to={`/companies/${job.companyRef._id}`}>{job.company}</Link>
                                        ) : (
                                            <span style={{ color: 'var(--navy)', fontWeight: 600 }}>{job.company}</span>
                                        )}
                                        <span><MapPin size={14} /> {job.location}</span>
                                        <span><Clock size={14} /> {formatTimeAgo(job.createdAt)}</span>
                                    </div>
                                </div>

                                {user?.role === 'jobseeker' && (
                                    <button
                                        type="button"
                                        onClick={handleSave}
                                        className={`btn btn-sm ${saved ? 'btn-secondary' : 'btn-ghost'}`}
                                        style={saved ? { color: 'var(--primary)', borderColor: 'var(--primary-border)', background: 'var(--primary-soft)' } : undefined}
                                    >
                                        <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
                                        {saved ? 'Saved' : 'Save'}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Key facts */}
                        <div className="job-facts-grid">
                            <div className="job-fact-box">
                                <span className="job-fact-label">{isInternship ? 'Stipend' : 'Salary'}</span>
                                <span className="job-fact-value">{formatSalary(job.salary, job.payType)}</span>
                            </div>

                            {isInternship && (
                                <div className="job-fact-box">
                                    <span className="job-fact-label">Duration</span>
                                    <span className="job-fact-value">{job.duration || '3 Months'}</span>
                                </div>
                            )}

                            <div className="job-fact-box">
                                <span className="job-fact-label">Work mode</span>
                                <span className="job-fact-value" style={{ textTransform: 'capitalize' }}>
                                    {job.workMode || 'On-site'}
                                </span>
                            </div>

                            <div className="job-fact-box">
                                <span className="job-fact-label">Employment type</span>
                                <span className="job-fact-value" style={{ textTransform: 'capitalize' }}>
                                    {job.employmentType || (isInternship ? 'Internship' : 'Full-time')}
                                </span>
                            </div>

                            <div className="job-fact-box">
                                <span className="job-fact-label">Start date</span>
                                <span className="job-fact-value">{job.startDate || 'Immediately'}</span>
                            </div>

                            <div className="job-fact-box">
                                <span className="job-fact-label">Openings</span>
                                <span className="job-fact-value">
                                    {job.openings || 1} {job.openings > 1 ? 'positions' : 'position'}
                                </span>
                            </div>

                            {job.experience && (
                                <div className="job-fact-box">
                                    <span className="job-fact-label">Experience</span>
                                    <span className="job-fact-value">{job.experience}</span>
                                </div>
                            )}
                        </div>

                        {job.skills && job.skills.length > 0 && (
                            <div className="job-section">
                                <h3>Required skills</h3>
                                <div className="job-tag-list">
                                    {job.skills.map((skill) => (
                                        <span key={skill} className="job-skill">{skill}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {job.description && (
                            <div className="job-section">
                                <h3>About the role</h3>
                                <p>{job.description}</p>
                            </div>
                        )}

                        {job.responsibilities && (
                            <div className="job-section">
                                <h3>Key responsibilities</h3>
                                <p>{job.responsibilities}</p>
                            </div>
                        )}

                        {job.eligibility && (
                            <div className="job-section">
                                <h3>Who can apply</h3>
                                <p>{job.eligibility}</p>
                            </div>
                        )}

                        {job.perks && job.perks.length > 0 && (
                            <div className="job-section">
                                <h3>Perks and benefits</h3>
                                <div className="job-tag-list">
                                    {job.perks.map((perk) => (
                                        <span key={perk} className="job-perk">
                                            <CheckCircle2 size={14} /> {perk}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {job.companyRef && (
                            <div className="job-section">
                                <div className="job-company-box">
                                    <h3>About {job.company}</h3>
                                    <p>
                                        {job.companyRef.about || job.companyRef.tagline || 'Leading hiring organization.'}
                                    </p>
                                    <Link to={`/companies/${job.companyRef._id}`}>
                                        View company profile <ArrowRight size={14} />
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Similar listings */}
                    {similarJobs.length > 0 && (
                        <section className="similar-section">
                            <h2>Similar opportunities</h2>
                            <div className="similar-grid">
                                {similarJobs.map((simJob) => (
                                    <JobCard
                                        key={simJob._id}
                                        job={simJob}
                                        showSave={false}
                                    />
                                ))}
                            </div>
                        </section>
                    )}
                </div>

                {/* Sticky action card */}
                <aside className="job-apply-card">
                    <h3>{isOwner ? 'Manage this role' : 'Interested in this role?'}</h3>
                    <p>
                        {isOwner
                            ? 'Review candidates and keep this listing up to date.'
                            : 'Submit your application in a few minutes.'}
                    </p>

                    <div className="job-apply-actions">
                        {user?.role === 'jobseeker' && (
                            <Link to={`/jobs/${job._id}/apply`} className="btn btn-primary btn-lg">
                                Apply now <ArrowRight size={16} />
                            </Link>
                        )}

                        {!isAuthenticated && (
                            <Link to="/login" className="btn btn-primary btn-lg">
                                Log in to apply
                            </Link>
                        )}

                        {isOwner && (
                            <>
                                <Link to={`/jobs/${job._id}/applicants`} className="btn btn-primary">
                                    <Users size={16} /> View applicants
                                </Link>
                                <Link to={`/edit-job/${job._id}`} className="btn btn-ghost">
                                    <Edit3 size={15} /> Edit listing
                                </Link>
                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    onClick={() => setShowDeleteModal(true)}
                                >
                                    <Trash2 size={15} /> Delete listing
                                </button>
                            </>
                        )}

                        {isAuthenticated && user?.role === 'recruiter' && !isOwner && (
                            <p style={{ margin: 0 }}>
                                Only the recruiting team that posted this role can see its applicant pipeline.
                            </p>
                        )}
                    </div>

                    {job.deadline && (
                        <div className="job-apply-deadline">
                            <Calendar size={14} />
                            <span>Applications close on <strong>{formatDate(job.deadline)}</strong></span>
                        </div>
                    )}
                </aside>
            </div>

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
