import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getJobs } from '../services/api';
import JobCard from '../components/JobCard';
import JobFilterSidebar from '../components/JobFilterSidebar';
import { JobCardSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/EmptyState';
import { useSavedMap } from '../hooks/useSavedMap';
import { useDebounce } from '../hooks/useDebounce';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';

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
            minSalary: searchParams.get('minSalary') || '',
            sort: searchParams.get('sort') || 'latest',
            type: typeFromUrl,
            page: parseInt(searchParams.get('page') || '1', 10)
        };
    });

    const [searchInput, setSearchInput] = useState(filters.search || '');
    const debouncedSearch = useDebounce(searchInput, 350);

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
            minSalary: '',
            sort: 'latest',
            type: defaultType,
            page: 1
        };
        setFilters(resetFilters);
        setSearchInput('');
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

    // Keep the search input in sync if the URL changes externally
    useEffect(() => {
        setSearchInput(filters.search || '');
    }, [filters.search]);

    // Push debounced search to the filters
    useEffect(() => {
        if (debouncedSearch !== (filters.search || '')) {
            handleFilterChange('search', debouncedSearch);
        }
    }, [debouncedSearch]);

    const goToPage = (page) => {
        handleFilterChange('page', page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const submitSearch = (e) => {
        e.preventDefault();
        const next = searchInput.trim();
        if (next !== (filters.search || '')) {
            handleFilterChange('search', next);
        }
    };

    return (
        <div className="jobs-page">
            {/* Page Header */}
            <div className="jobs-page-head">
                <h1>{isInternshipPage ? 'Browse Internships' : 'Explore Jobs & Opportunities'}</h1>
                <p>
                    {isInternshipPage
                        ? 'Apply to verified paid internships with stipend, certificates and pre-placement offers.'
                        : 'Discover full-time roles, contracts and hybrid opportunities across verified companies.'}
                </p>
            </div>

            {/* Two-column layout */}
            <div className="jobs-layout-grid">
                <JobFilterSidebar
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onReset={handleReset}
                    isInternshipPage={isInternshipPage}
                />

                <div style={{ minWidth: 0 }}>
                    {/* Search */}
                    <form className="jobs-search-bar" onSubmit={submitSearch} role="search">
                        <Search size={18} />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search by role, skill or company"
                            aria-label="Search jobs"
                        />
                        <button type="submit" className="btn btn-primary btn-sm">Search</button>
                    </form>

                    {/* Results count + sort */}
                    <div className="jobs-results-bar">
                        <span className="jobs-results-count">
                            {loading
                                ? 'Finding matching opportunities...'
                                : `${pagination?.totalJobs ?? jobs.length} ${isInternshipPage ? 'internships' : 'openings'} found`}
                        </span>

                        <div className="jobs-sort">
                            <label htmlFor="jobs-sort-select">Sort by</label>
                            <select
                                id="jobs-sort-select"
                                value={filters.sort || 'latest'}
                                onChange={(e) => handleFilterChange('sort', e.target.value)}
                            >
                                {SORT_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Listings */}
                    {loading ? (
                        <div className="jobs-list">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <JobCardSkeleton key={i} />
                            ))}
                        </div>
                    ) : error ? (
                        <div className="jobs-error">
                            <p>{error}</p>
                            <button onClick={loadJobs} className="btn btn-secondary btn-sm" style={{ marginTop: 12 }}>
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
                        <div className="jobs-list">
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
                        <div className="jobs-pagination">
                            <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                disabled={!pagination.hasPreviousPage}
                                onClick={() => goToPage(pagination.currentPage - 1)}
                            >
                                <ChevronLeft size={16} /> Previous
                            </button>

                            <span className="jobs-pagination-info">
                                Page {pagination.currentPage} of {pagination.totalPages}
                            </span>

                            <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                disabled={!pagination.hasNextPage}
                                onClick={() => goToPage(pagination.currentPage + 1)}
                            >
                                Next <ChevronRight size={16} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
