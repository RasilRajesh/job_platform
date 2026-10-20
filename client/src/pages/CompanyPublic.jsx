import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCompanyById } from '../services/api';
import { Building2, Globe, MapPin, Users, Calendar, ArrowLeft, ArrowUpRight } from 'lucide-react';
import JobCard from '../components/JobCard';
import { useSavedMap } from '../hooks/useSavedMap';
import { Skeleton } from '../components/ui/Skeleton';
import Badge from '../components/ui/Badge';

export default function CompanyPublic() {
    const { id } = useParams();
    const [company, setCompany] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { isSaved, toggleSave } = useSavedMap();

    useEffect(() => {
        const fetchCompanyData = async () => {
            setLoading(true);
            try {
                const res = await getCompanyById(id);
                setCompany(res.company);
                setJobs(res.jobs || []);
            } catch (err) {
                setError(err.message || 'Company not found');
            } finally {
                setLoading(false);
            }
        };

        fetchCompanyData();
    }, [id]);

    if (loading) {
        return (
            <div className="container" style={{ maxWidth: '960px', margin: '40px auto', padding: '0 16px' }}>
                <Skeleton width="100%" height="240px" borderRadius="var(--radius-lg)" />
            </div>
        );
    }

    if (error || !company) {
        return (
            <div className="container section" style={{ textAlign: 'center', padding: '40px 16px' }}>
                <h2>Company not found</h2>
                <Link to="/jobs" className="btn btn-primary" style={{ marginTop: '16px' }}>Back to Jobs</Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ maxWidth: '980px', margin: '30px auto', padding: '0 16px' }}>
            <div style={{ marginBottom: '18px' }}>
                <Link to="/jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)', textDecoration: 'none' }}>
                    <ArrowLeft size={14} /> Back to all listings
                </Link>
            </div>

            {/* Banner & Logo Card */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)', marginBottom: '32px' }}>
                {/* Banner */}
                <div
                    style={{
                        height: '180px',
                        background: company.banner ? `url(${company.banner}) center/cover no-repeat` : 'linear-gradient(135deg, #008BDC 0%, #005a92 100%)',
                        position: 'relative'
                    }}
                />

                <div style={{ padding: '0 32px 32px 32px', position: 'relative' }}>
                    {/* Logo */}
                    <div style={{ marginTop: '-42px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
                        <div style={{ background: '#ffffff', padding: '4px', borderRadius: 'var(--radius-md)', border: '2px solid var(--border)', display: 'inline-block' }}>
                            {company.logo ? (
                                <img
                                    src={company.logo}
                                    alt={company.name}
                                    style={{ width: '80px', height: '80px', objectFit: 'contain', borderRadius: 'var(--radius-sm)' }}
                                />
                            ) : (
                                <div style={{ width: '80px', height: '80px', background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 800 }}>
                                    {company.name?.[0]}
                                </div>
                            )}
                        </div>

                        {company.website && (
                            <a
                                href={company.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-secondary btn-sm"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
                            >
                                <Globe size={14} />
                                <span>Visit Website</span>
                                <ArrowUpRight size={13} />
                            </a>
                        )}
                    </div>

                    <h1 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text)', marginBottom: '4px' }}>
                        {company.name}
                    </h1>

                    {company.tagline && (
                        <p style={{ fontSize: '15px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                            {company.tagline}
                        </p>
                    )}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '13px', color: 'var(--text-muted)' }}>
                        {company.industry && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <Building2 size={15} /> {company.industry}
                            </span>
                        )}
                        {company.headquarters && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <MapPin size={15} /> {company.headquarters}
                            </span>
                        )}
                        {company.size && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <Users size={15} /> {company.size}
                            </span>
                        )}
                        {company.foundedYear && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <Calendar size={15} /> Founded {company.foundedYear}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* About and Culture */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '28px', marginBottom: '40px' }} className="company-details-grid">
                <div>
                    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '24px' }}>
                        <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '12px' }}>About {company.name}</h2>
                        <p style={{ fontSize: '14px', lineHeight: 1.7, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>
                            {company.about || 'No detailed description provided yet.'}
                        </p>
                    </div>

                    {company.culture && (
                        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
                            <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '12px' }}>Work Culture & Values</h2>
                            <p style={{ fontSize: '14px', lineHeight: 1.7, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>
                                {company.culture}
                            </p>
                        </div>
                    )}
                </div>

                <div>
                    <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
                        <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px' }}>Office Locations</h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {company.locations?.length ? (
                                company.locations.map((loc) => (
                                    <Badge key={loc} variant="neutral">{loc}</Badge>
                                ))
                            ) : (
                                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{company.headquarters || 'Remote'}</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Open Listings by this Company */}
            <div>
                <h2 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '20px' }}>
                    Active Openings at {company.name} ({jobs.length})
                </h2>

                {jobs.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)' }}>No open listings right now. Check back soon!</p>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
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
            </div>
        </div>
    );
}
