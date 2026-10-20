import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getJobs } from '../services/api';
import JobCard from '../components/JobCard';
import JobFilterSidebar from '../components/JobFilterSidebar';
import { JobCardSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/EmptyState';
import { useSavedMap } from '../hooks/useSavedMap';
import { ChevronLeft, ChevronRight, Briefcase, SlidersHorizontal } from 'lucide-react';

const SORT_OPTIONS = [
    { value: 'latest', label: 'Latest / Newest' },
    { value: 'salary-high', label: 'Salary: High to Low' },
    { value: 'salary-low', label: 'Salary: Low to High' },
    { value: 'oldest', label: 'Oldest' }
];

export default function Jobs({ defaultType = '' }) {
    const [searchParams, setSearchParams] = useSearchParams();

    // Initialize filters from URL params
    const [filters, setFilters] = useState(() => {
        const typeFromUrl = searchParams.get('type') || defaultType;
        return {
            search: searchParams.get('search') || '',
            location: searchParams.get('location') || '',
            category: searchParams.get('category') || '',
            workMode: searchParams.get('workMode') || '',
            remote: searchParams.get('remote') || '',
            employmentType: searchParams.get('employmentType') || '',
            duration: searchParams.get('duration') || '',
            sort: searchParams.get('sort') || 'latest',
            type: typeFromUrl,
            page: parseInt(searchParams.get('page') || '1', 10)
        };
    });

    const [jobs, setJobs] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { isSaved, toggleSave } = useSavedMap();

    const isInternshipPage = defaultType === 'internship' || filters.type === 'internship';

    const handleFilterChange = (key, value) => {
        setFilters((prev) => {
            const next = { ...prev, [key]: value, page: 1 };
            // Update URL search params
            const params = new URLSearchParams();
            Object.entries(next).forEach(([k, v]) => {
                if (v !== '' && v !== null && v !== undefined) {
                    params.set(k, v);
                }
            });
            setSearchParams(params);
            return next;
        });
    };

    const handleReset = () => {
        const resetFilters = {
            search: '',
            location: '',
            category: '',
            workMode: '',
            remote: '',
            employmentType: '',
            duration: '',
            sort: 'latest',
            type: defaultType,
            page: 1
        };
        setFilters(resetFilters);
        setSearchParams(defaultType ? { type: defaultType } : {});
    };

    const loadJobs = async () => {
        setLoading(true);
        setError('');
        try {
            const paramsToSend = { ...filters };
            if (defaultType) paramsToSend.type = defaultType;

            const data = await getJobs(paramsToSend);
            setJobs(data.jobs || []);
            setPagination(data.pagination || null);
        } catch (err) {
            setError(err.message || 'Failed to load listings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadJobs();
    }, [JSON.stringify(filters), defaultType]);

    const goToPage = (page) => {
        handleFilterChange('page', page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="container" style={{ maxWidth: '1200px', margin: '30px auto', padding: '0 16px' }}>
            {/* Page Header */}
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text)', marginBottom: '6px' }}>
                    {isInternshipPage ? 'Browse Internships' : 'Explore Jobs & Opportunities'}
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                    {isInternshipPage
                        ? 'Apply to top verified paid internships with stipend, certificates, and pre-placement job offers.'
                        : 'Discover full-time roles, contracts, and hybrid opportunities across verified companies.'}
                </p>
            </div>

            {/* 2-Column Layout */}
            <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '28px', alignItems: 'flex-start' }} className="jobs-layout-grid">
                {/* Left Sidebar */}
                <JobFilterSidebar
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onReset={handleReset}
                    isInternshipPage={isInternshipPage}
                />

                {/* Right Results Column */}
                <div>
                    {/* Top Results Bar: Count + Sort */}
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-sm)',
                            padding: '12px 18px',
                            marginBottom: '20px'
                        }}
                    >
                        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)' }}>
                            {loading
                                ? 'Finding matching opportunities...'
                                : `${pagination?.totalJobs || jobs.length} total ${isInternshipPage ? 'internships' : 'openings'} found`}
                        </span>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Sort by:</span>
                            <select
                                value={filters.sort || 'latest'}
                                onChange={(e) => handleFilterChange('sort', e.target.value)}
                                style={{
                                    border: '1px solid var(--border)',
                                    borderRadius: 'var(--radius-sm)',
                                    padding: '6px 10px',
                                    fontSize: '13px',
                                    color: 'var(--text)',
                                    background: 'var(--surface)',
                                    cursor: 'pointer',
                                    outline: 'none'
                                }}
                            >
                                {SORT_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Listings Grid */}
                    {loading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {Array.from({ length: 4 }).map((_, i) => (
                                <JobCardSkeleton key={i} />
                            ))}
                        </div>
                    ) : error ? (
                        <div style={{ padding: '24px', background: 'var(--danger-soft)', color: 'var(--danger)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                            <p>{error}</p>
                            <button onClick={loadJobs} className="btn btn-secondary btn-sm" style={{ marginTop: '12px' }}>
                                Retry
                            </button>
                        </div>
                    ) : jobs.length === 0 ? (
                        <EmptyState
                            title="No matching listings found"
                            message="Try adjusting or clearing your filters to discover more active opportunities."
                            action={
                                <button type="button" onClick={handleReset} className="btn btn-primary btn-sm">
                                    Clear all filters
                                </button>
                            }
                        />
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {jobs.map((job) => (
                                <JobCard
                                    key={job._id}
                                    job={job}
                                    saved={typeof isSaved === 'function' ? isSaved(job._id) : false}
                                    onToggleSave={toggleSave}
                                />
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {pagination && pagination.totalPages > 1 && (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginTop: '36px' }}>
                            <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                disabled={!pagination.hasPreviousPage}
                                onClick={() => goToPage(pagination.currentPage - 1)}
                                style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                            >
                                <ChevronLeft size={16} />
                                <span>Previous</span>
                            </button>

                            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>
                                Page {pagination.currentPage} of {pagination.totalPages}
                            </span>

                            <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                disabled={!pagination.hasNextPage}
                                onClick={() => goToPage(pagination.currentPage + 1)}
                                style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                            >
                                <span>Next</span>
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
