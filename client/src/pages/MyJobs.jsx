import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    PlusCircle, Edit3, Users, Trash2, Copy, Power,
    MapPin, Briefcase, Eye, CheckCircle2, Clock
} from 'lucide-react';
import { getMyListings, deleteJob, duplicateJob, toggleJobStatus } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TableRowSkeleton } from '../components/ui/Skeleton';
import { ConfirmModal } from '../components/ui/Modal';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import Badge from '../components/ui/Badge';
import { formatSalary, formatTimeAgo } from '../utils/format';

export default function MyJobs() {
    const { user } = useAuth();
    const { success, error: toastError } = useToast();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [jobToDelete, setJobToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const load = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await getMyListings();
            setJobs(data.jobs || []);
        } catch (err) {
            setError(err.message || 'Failed to fetch listings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const handleDuplicate = async (id) => {
        try {
            await duplicateJob(id);
            success('Listing duplicated as draft');
            load();
        } catch (err) {
            toastError(err.message || 'Failed to duplicate listing');
        }
    };

    const handleToggleStatus = async (job) => {
        const next = job.status === 'active' ? 'closed' : 'active';
        try {
            await toggleJobStatus(job._id, next);
            success(`Listing marked as ${next}`);
            setJobs(current => current.map(j => j._id === job._id ? { ...j, status: next } : j));
        } catch (err) {
            toastError(err.message || 'Failed to update status');
        }
    };

    const confirmDeleteJob = async () => {
        if (!jobToDelete) return;
        setIsDeleting(true);
        try {
            await deleteJob(jobToDelete._id);
            setJobs(current => current.filter(j => j._id !== jobToDelete._id));
            success(`Deleted "${jobToDelete.title}"`);
            setJobToDelete(null);
        } catch (err) {
            toastError(err.message || 'Could not delete job');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '1100px', margin: '36px auto', padding: '0 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
                <div>
                    <h1 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text)', marginBottom: '4px' }}>
                        My Posted Listings
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                        Manage your active jobs, internships, candidate pipelines, and status.
                    </p>
                </div>
                <Link
                    to="/create-job"
                    className="btn btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}
                >
                    <PlusCircle size={16} />
                    <span>Post New Opening</span>
                </Link>
            </div>

            {error && <ErrorMessage message={error} onRetry={load} />}

            {!loading && !error && jobs.length === 0 && (
                <EmptyState
                    title="No listings created yet"
                    message="Create an internship or full-time job to start receiving candidate applications."
                    action={
                        <Link to="/create-job" className="btn btn-primary">
                            Post First Opportunity
                        </Link>
                    }
                />
            )}

            {!loading && jobs.length > 0 && (
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                            <thead>
                                <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
                                    <th style={{ padding: '14px 18px', fontWeight: 700, color: 'var(--text)' }}>Opportunity & Type</th>
                                    <th style={{ padding: '14px 18px', fontWeight: 700, color: 'var(--text)' }}>Compensation</th>
                                    <th style={{ padding: '14px 18px', fontWeight: 700, color: 'var(--text)' }}>Status</th>
                                    <th style={{ padding: '14px 18px', fontWeight: 700, color: 'var(--text)' }}>Applicants</th>
                                    <th style={{ padding: '14px 18px', fontWeight: 700, color: 'var(--text)', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {jobs.map((job) => (
                                    <tr key={job._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                        <td style={{ padding: '16px 18px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                                <Badge variant={job.type === 'internship' ? 'accent' : 'primary'} size="sm">
                                                    {job.type === 'internship' ? 'Internship' : 'Job'}
                                                </Badge>
                                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                                    {job.location} • {job.workMode}
                                                </span>
                                            </div>
                                            <Link
                                                to={`/jobs/${job._id}`}
                                                style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)', textDecoration: 'none' }}
                                                className="hover-link"
                                            >
                                                {job.title}
                                            </Link>
                                        </td>

                                        <td style={{ padding: '16px 18px', fontWeight: 600 }}>
                                            {formatSalary(job.salary, job.payType)}
                                        </td>

                                        <td style={{ padding: '16px 18px' }}>
                                            <span
                                                style={{
                                                    fontSize: '12px',
                                                    fontWeight: 700,
                                                    padding: '3px 10px',
                                                    borderRadius: 'var(--radius-pill)',
                                                    background: job.status === 'active' ? 'var(--success-soft)' : 'var(--bg-subtle)',
                                                    color: job.status === 'active' ? 'var(--success)' : 'var(--text-muted)',
                                                    border: `1px solid ${job.status === 'active' ? 'rgba(16,185,129,0.3)' : 'var(--border)'}`,
                                                    textTransform: 'capitalize'
                                                }}
                                            >
                                                {job.status}
                                            </span>
                                        </td>

                                        <td style={{ padding: '16px 18px' }}>
                                            <Link
                                                to={`/jobs/${job._id}/applicants`}
                                                className="btn btn-secondary btn-sm"
                                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none', fontWeight: 700 }}
                                            >
                                                <Users size={14} />
                                                <span>{job.applicantsCount || 0} Candidates</span>
                                            </Link>
                                        </td>

                                        <td style={{ padding: '16px 18px', textAlign: 'right' }}>
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                                <Link
                                                    to={`/edit-job/${job._id}`}
                                                    className="btn btn-ghost btn-sm"
                                                    title="Edit listing"
                                                >
                                                    <Edit3 size={15} />
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDuplicate(job._id)}
                                                    className="btn btn-ghost btn-sm"
                                                    title="Duplicate listing"
                                                >
                                                    <Copy size={15} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleStatus(job)}
                                                    className="btn btn-ghost btn-sm"
                                                    title={job.status === 'active' ? 'Close listing' : 'Reopen listing'}
                                                    style={{ color: job.status === 'active' ? '#d97706' : 'var(--success)' }}
                                                >
                                                    <Power size={15} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setJobToDelete(job)}
                                                    className="btn btn-ghost btn-sm"
                                                    title="Delete listing"
                                                    style={{ color: 'var(--danger)' }}
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Confirm Delete Modal */}
            <ConfirmModal
                isOpen={Boolean(jobToDelete)}
                onClose={() => setJobToDelete(null)}
                onConfirm={confirmDeleteJob}
                title="Delete Listing?"
                message={`Are you sure you want to delete "${jobToDelete?.title}"? All applicant history associated with this listing will be permanently removed.`}
                confirmText="Delete listing"
                confirmVariant="danger"
                loading={isDeleting}
            />
        </div>
    );
}
