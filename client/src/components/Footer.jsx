import { Link } from 'react-router-dom';
import { MapPin, Mail, Globe } from 'lucide-react';
import Logo from './Logo';

function Footer() {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    <div className="footer-brand">
                        <Logo showTagline />
                        <p className="footer-tagline">
                            A modern recruitment platform that connects ambitious talent with teams
                            building the future.
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)' }}>
                                <MapPin size={14} /> Bangalore, India
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)' }}>
                                <Mail size={14} /> hello@nexora.jobs
                            </span>
                        </div>
                    </div>

                    <div className="footer-col">
                        <h4 className="footer-col-title">Candidates</h4>
                        <Link to="/jobs">Browse Jobs</Link>
                        <Link to="/internships">Internships</Link>
                        <Link to="/register">Create Account</Link>
                        <Link to="/login">Sign In</Link>
                    </div>

                    <div className="footer-col">
                        <h4 className="footer-col-title">Employers</h4>
                        <Link to="/register?role=recruiter">Post a Job</Link>
                        <Link to="/dashboard/recruiter">Recruiter Dashboard</Link>
                        <Link to="/company/profile">Company Profile</Link>
                        <Link to="/applicants">Manage Applicants</Link>
                    </div>

                    <div className="footer-col">
                        <h4 className="footer-col-title">Company</h4>
                        <Link to="/">About NEXORA</Link>
                        <Link to="/jobs">Job Board</Link>
                        <Link to="/register">Get Started</Link>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)' }}>
                            <Globe size={14} /> Made for India
                        </span>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p className="footer-copy">
                        &copy; {new Date().getFullYear()} NEXORA. All rights reserved.
                    </p>
                    <div className="footer-bottom-links">
                        <span>Privacy Policy</span>
                        <span>Terms of Service</span>
                        <span>Help Center</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
