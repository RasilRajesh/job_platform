import { useEffect, useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import {
    Search, MapPin, Briefcase, Building2, Users,
    ArrowRight, CheckCircle2, Sparkles, TrendingUp, Layers, ChevronRight
} from 'lucide-react';
import { getJobs } from '../services/api';
import JobCard from '../components/JobCard';
import { JobCardSkeleton } from '../components/ui/Skeleton';
import { useSavedMap } from '../hooks/useSavedMap';
import { useAuth } from '../context/AuthContext';

const POPULAR_CATEGORIES = [
    { label: 'Web Development', category: 'Software Development', icon: '💻', count: '1,420+ open' },
    { label: 'Marketing', category: 'Marketing', icon: '📈', count: '650+ open' },
    { label: 'UI/UX Design', category: 'Design', icon: '🎨', count: '480+ open' },
    { label: 'Data Science', category: 'Data Science', icon: '📊', count: '520+ open' },
    { label: 'Human Resources', category: 'Human Resources', icon: '👥', count: '310+ open' },
    { label: 'Finance & Accounts', category: 'Finance', icon: '💰', count: '290+ open' }
];

const POPULAR_LOCATIONS = [
    { label: '🏠 Work from home', query: 'remote=true' },
    { label: 'Bangalore', query: 'location=Bangalore' },
    { label: 'Delhi / NCR', query: 'location=Delhi' },
    { label: 'Mumbai', query: 'location=Mumbai' },
    { label: 'Hyderabad', query: 'location=Hyderabad' },
    { label: 'Pune', query: 'location=Pune' },
    { label: 'Chennai', query: 'location=Chennai' }
];

const TOP_COMPANIES = [
    { name: 'Razorpay', industry: 'Fintech & Payments', logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80' },
    { name: 'Swiggy', industry: 'Consumer Tech', logo: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=100&auto=format&fit=crop&q=80' },
    { name: 'Zomato', industry: 'FoodTech', logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=100&auto=format&fit=crop&q=80' },
    { name: 'Google', industry: 'Internet & Cloud', logo: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=100&auto=format&fit=crop&q=80' },
    { name: 'Microsoft', industry: 'Enterprise Software', logo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&auto=format&fit=crop&q=80' },
    { name: 'Zepto', industry: 'Quick Commerce', logo: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=100&auto=format&fit=crop&q=80' }
];

export default function Home() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { isSaved, toggleSave } = useSavedMap();

    // Recruiters must NOT see the student home page. They land on Recruiter Dashboard.
    if (user?.role === 'recruiter') {
        return <Navigate to="/dashboard/recruiter" replace />;
    }

    const [keyword, setKeyword] = useState('');
    const [location, setLocation] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');

    const [internships, setInternships] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHomeData = async () => {
            setLoading(true);
            try {
                const [internRes, jobRes] = await Promise.all([
                    getJobs({ type: 'internship', limit: 4 }),
                    getJobs({ type: 'job', limit: 4 })
                ]);
                setInternships(internRes.jobs || []);
                setJobs(jobRes.jobs || []);
            } catch (err) {
                console.error("Error fetching homepage listings:", err);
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

    return (
        <div className="home-container">
            {/* HERO SECTION */}
            <section
                style={{
                    background: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%)',
                    padding: '60px 16px 50px 16px',
                    textAlign: 'center',
                    borderBottom: '1px solid var(--border)'
                }}
            >
                <div className="container" style={{ maxWidth: '960px' }}>
                    <div
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            background: '#e0f2fe',
                            color: 'var(--primary)',
                            padding: '4px 14px',
                            borderRadius: 'var(--radius-pill)',
                            fontSize: '13px',
                            fontWeight: 700,
                            marginBottom: '18px'
                        }}
                    >
                        <Sparkles size={14} />
                        <span>Over 15,000+ Verified Opportunities</span>
                    </div>

                    <h1
                        style={{
                            fontSize: 'clamp(32px, 5vw, 48px)',
                            fontWeight: 800,
                            color: 'var(--text)',
                            lineHeight: 1.2,
                            marginBottom: '16px',
                            letterSpacing: '-0.02em'
                        }}
                    >
                        Make your dream career a reality
                    </h1>

                    <p
                        style={{
                            fontSize: '18px',
                            color: 'var(--text-muted)',
                            maxWidth: '620px',
                            margin: '0 auto 36px auto',
                            lineHeight: 1.5
                        }}
                    >
                        Trending internships and full-time jobs with verified top companies across India.
                    </p>

                    {/* BIG SEARCH BAR */}
                    <form
                        onSubmit={handleSearchSubmit}
                        style={{
                            background: '#ffffff',
                            borderRadius: 'var(--radius-lg)',
                            padding: '8px 12px',
                            boxShadow: 'var(--shadow-lg)',
                            border: '1px solid var(--border)',
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '8px',
                            alignItems: 'center',
                            maxWidth: '900px',
                            margin: '0 auto'
                        }}
                    >
                        {/* Keyword input */}
                        <div style={{ flex: '1 1 240px', display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 12px' }}>
                            <Search size={18} color="var(--primary)" />
                            <input
                                type="text"
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                                placeholder="e.g. React, Python, Marketing..."
                                style={{
                                    border: 'none',
                                    outline: 'none',
                                    width: '100%',
                                    fontSize: '14px',
                                    color: 'var(--text)',
                                    background: 'transparent'
                                }}
                            />
                        </div>

                        <div style={{ width: '1px', height: '28px', background: 'var(--border)', display: 'none' }} className="d-desktop" />

                        {/* Location input */}
                        <div style={{ flex: '1 1 180px', display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 12px' }}>
                            <MapPin size={18} color="var(--text-muted)" />
                            <input
                                type="text"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="Location (e.g. Bangalore)"
                                style={{
                                    border: 'none',
                                    outline: 'none',
                                    width: '100%',
                                    fontSize: '14px',
                                    color: 'var(--text)',
                                    background: 'transparent'
                                }}
                            />
                        </div>

                        <div style={{ width: '1px', height: '28px', background: 'var(--border)', display: 'none' }} className="d-desktop" />

                        {/* Category selector */}
                        <div style={{ flex: '1 1 180px', padding: '6px 12px' }}>
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                style={{
                                    border: 'none',
                                    outline: 'none',
                                    width: '100%',
                                    fontSize: '14px',
                                    color: 'var(--text)',
                                    background: 'transparent',
                                    cursor: 'pointer'
                                }}
                            >
                                <option value="">All Categories</option>
                                <option value="Software Development">Software Development</option>
                                <option value="Marketing">Marketing</option>
                                <option value="Design">UI/UX Design</option>
                                <option value="Data Science">Data Science</option>
                                <option value="Human Resources">Human Resources</option>
                                <option value="Finance">Finance</option>
                            </select>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{
                                padding: '12px 28px',
                                borderRadius: 'var(--radius-md)',
                                fontWeight: 700,
                                fontSize: '15px',
                                flex: '0 0 auto',
                                cursor: 'pointer'
                            }}
                        >
                            Search
                        </button>
                    </form>

                    {/* LOCATION CHIPS */}
                    <div style={{ marginTop: '24px', display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Popular locations:</span>
                        {POPULAR_LOCATIONS.map((loc) => (
                            <Link
                                key={loc.label}
                                to={`/jobs?${loc.query}`}
                                style={{
                                    fontSize: '12px',
                                    padding: '4px 12px',
                                    borderRadius: 'var(--radius-pill)',
                                    background: '#ffffff',
                                    border: '1px solid var(--border)',
                                    color: 'var(--text)',
                                    textDecoration: 'none',
                                    fontWeight: 500,
                                    transition: 'all 0.2s ease'
                                }}
                                className="hover-chip"
                            >
                                {loc.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* QUICK STATS ROW */}
            <section style={{ background: '#ffffff', borderBottom: '1px solid var(--border)', padding: '24px 16px' }}>
                <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '24px', textAlign: 'center' }}>
                    <div>
                        <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--primary)' }}>15,000+</div>
                        <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Active Listings</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--primary)' }}>4,500+</div>
                        <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Verified Companies</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--primary)' }}>250,000+</div>
                        <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Registered Students</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--success)' }}>₹40,000</div>
                        <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Highest Monthly Stipend</div>
                    </div>
                </div>
            </section>

            {/* BROWSE BY CATEGORY */}
            <section className="container" style={{ padding: '60px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
                    <div>
                        <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)', marginBottom: '6px' }}>
                            Popular Categories
                        </h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                            Explore openings tailored to your specific stream and passion
                        </p>
                    </div>
                    <Link to="/jobs" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '14px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <span>Explore all</span>
                        <ChevronRight size={16} />
                    </Link>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
                    {POPULAR_CATEGORIES.map((cat) => (
                        <Link
                            key={cat.label}
                            to={`/jobs?category=${encodeURIComponent(cat.category)}`}
                            style={{
                                background: 'var(--surface)',
                                border: '1px solid var(--border)',
                                borderRadius: 'var(--radius-md)',
                                padding: '20px',
                                textDecoration: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '16px',
                                transition: 'all 0.2s ease',
                                boxShadow: 'var(--shadow-sm)'
                            }}
                            className="category-card"
                        >
                            <span style={{ fontSize: '28px' }}>{cat.icon}</span>
                            <div>
                                <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                                    {cat.label}
                                </h3>
                                <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600 }}>
                                    {cat.count}
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* LATEST INTERNSHIPS SECTION */}
            <section style={{ background: 'var(--bg-subtle)', padding: '60px 16px', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
                <div className="container">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
                        <div>
                            <div style={{ display: 'inline-block', fontSize: '12px', fontWeight: 700, color: '#d97706', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                                Earn While You Learn
                            </div>
                            <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)' }}>
                                Latest Internships
                            </h2>
                        </div>
                        <Link
                            to="/internships"
                            className="btn btn-secondary btn-sm"
                            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                            <span>View all internships</span>
                            <ArrowRight size={14} />
                        </Link>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                        {loading ? (
                            Array.from({ length: 4 }).map((_, i) => <JobCardSkeleton key={i} />)
                        ) : internships.length > 0 ? (
                            internships.map((job) => (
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
                                    padding: '40px 20px',
                                    background: 'var(--surface)',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px dashed var(--border)'
                                }}
                            >
                                <Briefcase size={32} color="var(--primary)" style={{ margin: '0 auto 10px auto' }} />
                                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '4px' }}>No internships posted yet</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '14px' }}>
                                    Be the first employer to post an internship opportunity!
                                </p>
                                <Link to="/create-job" className="btn btn-primary btn-sm">
                                    Post an Internship
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* LATEST FULL-TIME JOBS SECTION */}
            <section className="container" style={{ padding: '60px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
                    <div>
                        <div style={{ display: 'inline-block', fontSize: '12px', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                            Kickstart Your Career
                        </div>
                        <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)' }}>
                            Latest Full-Time Jobs
                        </h2>
                    </div>
                    <Link
                        to="/jobs?type=job"
                        className="btn btn-secondary btn-sm"
                        style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                        <span>View all jobs</span>
                        <ArrowRight size={14} />
                    </Link>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                    {loading ? (
                        Array.from({ length: 4 }).map((_, i) => <JobCardSkeleton key={i} />)
                    ) : jobs.length > 0 ? (
                        jobs.map((job) => (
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
                                padding: '40px 20px',
                                background: 'var(--surface)',
                                borderRadius: 'var(--radius-md)',
                                border: '1px dashed var(--border)'
                            }}
                        >
                            <Briefcase size={32} color="var(--primary)" style={{ margin: '0 auto 10px auto' }} />
                            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '4px' }}>No full-time jobs posted yet</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '14px' }}>
                                Are you hiring? Post your opening to reach verified candidates.
                            </p>
                            <Link to="/create-job" className="btn btn-primary btn-sm">
                                Post a Job
                            </Link>
                        </div>
                    )}
                </div>
            </section>

            {/* HOW IT WORKS (3 STEPS) */}
            <section style={{ background: '#f8fafc', padding: '60px 16px', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
                <div className="container" style={{ textAlign: 'center' }}>
                    <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '8px' }}>
                        How HireHub Works in 3 Simple Steps
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px', maxWidth: '520px', margin: '0 auto 40px auto' }}>
                        From signing up to landing your dream opportunity, everything is streamlined for you.
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '28px' }}>
                        <div style={{ background: '#ffffff', padding: '32px 24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', fontSize: '20px', fontWeight: 800 }}>
                                1
                            </div>
                            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '10px' }}>Create Profile</h3>
                            <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                                Fill out your college details, attach your resume, and select your career preferences in minutes.
                            </p>
                        </div>

                        <div style={{ background: '#ffffff', padding: '32px 24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', fontSize: '20px', fontWeight: 800 }}>
                                2
                            </div>
                            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '10px' }}>1-Click Apply</h3>
                            <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                                Browse through thousands of verified openings and apply directly with auto-attached credentials.
                            </p>
                        </div>

                        <div style={{ background: '#ffffff', padding: '32px 24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--success-soft)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', fontSize: '20px', fontWeight: 800 }}>
                                3
                            </div>
                            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '10px' }}>Get Hired</h3>
                            <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                                Track status in real-time as recruiters review, shortlist, and extend verified interview offers.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* TOP HIRING COMPANIES ROW */}
            <section className="container" style={{ padding: '60px 16px', textAlign: 'center' }}>
                <h2 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '8px' }}>
                    Top Companies Actively Hiring
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '32px' }}>
                    Trusted by Fortune 500s and India's fastest growing tech startups
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '20px' }}>
                    {TOP_COMPANIES.map((comp) => (
                        <div
                            key={comp.name}
                            style={{
                                background: 'var(--surface)',
                                border: '1px solid var(--border)',
                                borderRadius: 'var(--radius-md)',
                                padding: '20px 16px',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '8px',
                                boxShadow: 'var(--shadow-sm)'
                            }}
                        >
                            <div
                                style={{
                                    width: '44px',
                                    height: '44px',
                                    borderRadius: 'var(--radius-sm)',
                                    background: 'var(--primary-soft)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '4px'
                                }}
                            >
                                <Building2 size={22} color="var(--primary)" />
                            </div>
                            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)' }}>{comp.name}</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{comp.industry}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* RECRUITER CTA BANNER */}
            <section style={{ background: 'linear-gradient(135deg, #008BDC 0%, #005a92 100%)', color: '#ffffff', padding: '50px 16px' }}>
                <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '24px' }}>
                    <div style={{ maxWidth: '600px' }}>
                        <h2 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px', color: '#ffffff' }}>
                            Are you hiring interns or full-time talent?
                        </h2>
                        <p style={{ fontSize: '16px', opacity: 0.9, lineHeight: 1.5 }}>
                            Connect with verified students and graduates from India's premier engineering and business colleges. Post your listing in 2 minutes.
                        </p>
                    </div>
                    <div>
                        <Link
                            to="/register?role=recruiter"
                            className="btn"
                            style={{
                                background: '#ffffff',
                                color: 'var(--primary)',
                                fontWeight: 700,
                                fontSize: '15px',
                                padding: '14px 28px',
                                borderRadius: 'var(--radius-md)',
                                textDecoration: 'none',
                                display: 'inline-block'
                            }}
                        >
                            Post an Internship / Job &rarr;
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
