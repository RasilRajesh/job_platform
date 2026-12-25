import { useEffect, useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import {
    Search, MapPin, Briefcase, Building2, ArrowRight, Sparkles,
    Code2, Megaphone, Palette, BarChart3, Users, Landmark, ChevronRight
} from 'lucide-react';
import { getJobs, getAllCompanies } from '../services/api';
import JobCard from '../components/JobCard';
import { JobCardSkeleton } from '../components/ui/Skeleton';
import { useSavedMap } from '../hooks/useSavedMap';
import { useAuth } from '../context/AuthContext';

const POPULAR_CATEGORIES = [
    { label: 'Web Development', category: 'Software Development', icon: Code2 },
    { label: 'Marketing', category: 'Marketing', icon: Megaphone },
    { label: 'UI/UX Design', category: 'Design', icon: Palette },
    { label: 'Data Science', category: 'Data Science', icon: BarChart3 },
    { label: 'Human Resources', category: 'Human Resources', icon: Users },
    { label: 'Finance & Accounts', category: 'Finance', icon: Landmark }
];

const POPULAR_LOCATIONS = [
    { label: 'Work from home', query: 'remote=true' },
    { label: 'Bangalore', query: 'location=Bangalore' },
    { label: 'Delhi / NCR', query: 'location=Delhi' },
    { label: 'Mumbai', query: 'location=Mumbai' },
    { label: 'Hyderabad', query: 'location=Hyderabad' },
    { label: 'Pune', query: 'location=Pune' },
    { label: 'Chennai', query: 'location=Chennai' }
];

const STEPS = [
    {
        title: 'Create your profile',
        text: 'Add your skills, education and resume. It takes two minutes and gives recruiters the full picture.'
    },
    {
        title: 'Discover and apply',
        text: 'Search verified internships and jobs with smart filters, save favourites and apply in one click.'
    },
    {
        title: 'Track every step',
        text: 'Follow your applications in real time as recruiters review, shortlist and send interview offers.'
    }
];

export default function Home() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { isSaved, toggleSave } = useSavedMap();

    if (user?.role === 'recruiter') {
        return <Navigate to="/dashboard/recruiter" replace />;
    }

    const [keyword, setKeyword] = useState('');
    const [location, setLocation] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [internships, setInternships] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [totals, setTotals] = useState({ jobs: 0, internships: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHomeData = async () => {
            setLoading(true);
            try {
                const [internRes, jobRes, companyRes] = await Promise.all([
                    getJobs({ type: 'internship', limit: 4 }),
                    getJobs({ type: 'job', limit: 4 }),
                    getAllCompanies().catch(() => ({ companies: [] }))
                ]);
                setInternships(internRes.jobs || []);
                setJobs(jobRes.jobs || []);
                setTotals({
                    jobs: jobRes.pagination?.totalJobs ?? (jobRes.jobs || []).length,
                    internships: internRes.pagination?.totalJobs ?? (internRes.jobs || []).length
                });
                setCompanies(companyRes.companies || []);
            } catch (err) {
                console.error('Error fetching homepage listings:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchHomeData();
    }, []);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (keyword.trim()) params.append('search', keyword.trim());
        if (location.trim()) params.append('location', location.trim());
        if (selectedCategory) params.append('category', selectedCategory);
        navigate(`/jobs?${params.toString()}`);
    };

    const featuredJobs = [...internships, ...jobs].slice(0, 6);

    return (
        <div className="home-container">
            {/* HERO */}
            <section className="home-hero">
                <div className="container">
                    <div className="home-hero-inner">
                        <span className="hero-badge">
                            <Sparkles size={14} />
                            {loading
                                ? 'Verified internships and full-time roles'
                                : `${totals.jobs + totals.internships} open roles from verified companies`}
                        </span>

                        <h1 className="hero-title">
                            Make your next <span className="highlight">move.</span>
                        </h1>

                        <p className="hero-sub">
                            Discover opportunities that match your ambition.
                        </p>

                        <form className="home-search" onSubmit={handleSearchSubmit}>
                            <div className="home-search-field">
                                <Search size={18} />
                                <input
                                    type="text"
                                    value={keyword}
                                    onChange={(e) => setKeyword(e.target.value)}
                                    placeholder="Job title or skills"
                                    aria-label="Search jobs"
                                />
                            </div>

                            <span className="home-search-divider d-desktop" />

                            <div className="home-search-field">
                                <MapPin size={18} />
                                <input
                                    type="text"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    placeholder="Location"
                                    aria-label="Location"
                                />
                            </div>

                            <span className="home-search-divider d-desktop" />

                            <div className="home-search-field">
                                <Briefcase size={18} />
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    aria-label="Category"
                                >
                                    <option value="">All categories</option>
                                    <option value="Software Development">Software Development</option>
                                    <option value="Marketing">Marketing</option>
                                    <option value="Design">UI/UX Design</option>
                                    <option value="Data Science">Data Science</option>
                                    <option value="Human Resources">Human Resources</option>
                                    <option value="Finance">Finance</option>
                                </select>
                            </div>

                            <button type="submit" className="btn btn-primary">
                                <Search size={16} />
                                Search Jobs
                            </button>
                        </form>

                        <div className="hero-locations">
                            <span className="hero-locations-label">Popular:</span>
                            {POPULAR_LOCATIONS.map((loc) => (
                                <Link key={loc.label} to={`/jobs?${loc.query}`} className="hero-chip">
                                    {loc.label}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* STATS */}
            <section className="home-stats">
                <div className="container home-stats-grid">
                    <div>
                        <div className="home-stat-value accent">{totals.jobs + totals.internships}</div>
                        <div className="home-stat-label">Open roles</div>
                    </div>
                    <div>
                        <div className="home-stat-value">{totals.jobs}</div>
                        <div className="home-stat-label">Full-time jobs</div>
                    </div>
                    <div>
                        <div className="home-stat-value">{totals.internships}</div>
                        <div className="home-stat-label">Internships</div>
                    </div>
                    <div>
                        <div className="home-stat-value">{companies.length}</div>
                        <div className="home-stat-label">Verified companies</div>
                    </div>
                </div>
            </section>

            {/* FEATURED JOBS */}
            <section className="home-section">
                <div className="container">
                    <div className="home-section-head">
                        <div>
                            <span className="section-eyebrow">Featured opportunities</span>
                            <h2 className="section-title">Fresh roles, handpicked for you</h2>
                            <p className="section-sub">
                                Explore the newest verified jobs and internships from companies hiring right now.
                            </p>
                        </div>
                        <Link to="/jobs" className="btn btn-ghost btn-sm">
                            View all jobs <ArrowRight size={14} />
                        </Link>
                    </div>

                    <div className="job-grid">
                        {loading ? (
                            Array.from({ length: 6 }).map((_, i) => <JobCardSkeleton key={i} />)
                        ) : featuredJobs.length > 0 ? (
                            featuredJobs.map((job) => (
                                <JobCard
                                    key={job._id}
                                    job={job}
                                    saved={typeof isSaved === 'function' ? isSaved(job._id) : false}
                                    onToggleSave={toggleSave}
                                />
                            ))
                        ) : (
                            <div
                                style={{
                                    gridColumn: '1 / -1',
                                    textAlign: 'center',
                                    padding: '44px 20px',
                                    background: 'var(--surface)',
                                    borderRadius: 'var(--radius-lg)',
                                    border: '1px dashed var(--border)'
                                }}
                            >
                                <Briefcase size={28} color="var(--text-muted)" style={{ margin: '0 auto 10px' }} />
                                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>No openings posted yet</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 14 }}>
                                    Be the first employer to post an opportunity on NEXORA.
                                </p>
                                <Link to="/create-job" className="btn btn-primary btn-sm">Post a job</Link>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* CATEGORIES */}
            <section className="home-section alt">
                <div className="container">
                    <div className="home-section-head">
                        <div>
                            <span className="section-eyebrow">Browse by category</span>
                            <h2 className="section-title">Find work that fits your skills</h2>
                            <p className="section-sub">Explore openings tailored to your stream and passion.</p>
                        </div>
                        <Link to="/jobs" className="btn btn-ghost btn-sm">
                            Explore all <ChevronRight size={14} />
                        </Link>
                    </div>

                    <div className="category-grid">
                        {POPULAR_CATEGORIES.map((cat) => {
                            const Icon = cat.icon;
                            return (
                                <Link
                                    key={cat.label}
                                    to={`/jobs?category=${encodeURIComponent(cat.category)}`}
                                    className="category-card"
                                >
                                    <span className="category-icon"><Icon size={20} /></span>
                                    <div>
                                        <div className="category-name">{cat.label}</div>
                                        <div className="category-count">View openings</div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section className="home-section">
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: 36 }}>
                        <span className="section-eyebrow">Simple by design</span>
                        <h2 className="section-title">How NEXORA works</h2>
                        <p className="section-sub" style={{ margin: '0 auto' }}>
                            From sign-up to offer letter, everything is streamlined in three simple steps.
                        </p>
                    </div>

                    <div className="steps-grid">
                        {STEPS.map((step, index) => (
                            <div key={step.title} className="step-card">
                                <div className="step-num">0{index + 1}</div>
                                <h3>{step.title}</h3>
                                <p>{step.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* COMPANIES */}
            <section className="home-section alt">
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: 32 }}>
                        <span className="section-eyebrow">Trusted employers</span>
                        <h2 className="section-title">Top companies hiring now</h2>
                        <p className="section-sub" style={{ margin: '0 auto' }}>
                            Trusted by leading enterprises and India&apos;s fastest-growing startups.
                        </p>
                    </div>

                    {companies.length > 0 ? (
                        <div className="companies-grid">
                            {companies.slice(0, 6).map((comp) => (
                                <Link key={comp._id} to={`/companies/${comp._id}`} className="company-card">
                                    <span className="company-logo">
                                        {comp.logo ? <img src={comp.logo} alt="" /> : <Building2 size={20} />}
                                    </span>
                                    <span className="company-name">{comp.name}</span>
                                    <span className="company-industry">
                                        {comp.industry || comp.headquarters || 'Hiring now'}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className="section-sub" style={{ margin: '0 auto', textAlign: 'center' }}>
                            Verified company profiles appear here as employers join NEXORA.
                        </p>
                    )}
                </div>
            </section>

            {/* CTA */}
            <section className="cta-banner">
                <div className="container cta-inner">
                    <div>
                        <h2>Hiring interns or full-time talent?</h2>
                        <p>
                            Reach verified candidates from India&apos;s leading colleges. Post your
                            opening on NEXORA in under two minutes.
                        </p>
                    </div>
                    <Link to="/register?role=recruiter" className="cta-btn">
                        Post a job <ArrowRight size={16} />
                    </Link>
                </div>
            </section>
        </div>
    );
}
