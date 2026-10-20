import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
    Briefcase, Menu, X, LogOut, User as UserIcon, PlusCircle,
    Bookmark, FileText, Building2, LayoutDashboard, ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getProfileCompletion } from '../services/api';

export default function Navbar() {
    const { isAuthenticated, user, logout } = useAuth();
    const { info } = useToast();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [completion, setCompletion] = useState(null);

    useEffect(() => {
        if (isAuthenticated && user?.role === 'jobseeker') {
            getProfileCompletion()
                .then(res => setCompletion(res.completion))
                .catch(() => {});
        }
    }, [isAuthenticated, user]);

    const handleLogout = () => {
        logout();
        setOpen(false);
        info('Signed out successfully');
        navigate('/');
    };

    const close = () => setOpen(false);

    return (
        <header
            className="navbar"
            style={{
                position: 'sticky',
                top: 0,
                zIndex: 100,
                background: '#ffffff',
                borderBottom: '1px solid var(--border)',
                boxShadow: 'var(--shadow-sm)'
            }}
        >
            <div className="container nav-inner" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>
                {/* Brand Logo */}
                <Link
                    to={user?.role === 'recruiter' ? '/dashboard/recruiter' : '/'}
                    className="logo"
                    onClick={close}
                    style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                    <div
                        style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'var(--primary)',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800
                        }}
                    >
                        <Briefcase size={18} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.02em', lineHeight: 1 }}>
                            HireHub
                        </span>
                        <span style={{ fontSize: '10px', color: 'var(--primary)', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                            {user?.role === 'recruiter' ? 'Employer Portal' : 'Internships & Jobs'}
                        </span>
                    </div>
                </Link>

                {/* Mobile Menu Toggle */}
                <button
                    type="button"
                    className="nav-toggle"
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    onClick={() => setOpen((value) => !value)}
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'none' }}
                >
                    {open ? <X size={24} /> : <Menu size={24} />}
                </button>

                {/* NAVIGATION LINKS */}
                <nav
                    className={`nav-links ${open ? 'open' : ''}`}
                    style={{ display: 'flex', alignItems: 'center', gap: '20px' }}
                >
                    {/* VISITOR NAVBAR */}
                    {!isAuthenticated && (
                        <>
                            <NavLink to="/internships" onClick={close} className="nav-item">
                                Internships
                            </NavLink>
                            <NavLink to="/jobs" onClick={close} className="nav-item">
                                Jobs
                            </NavLink>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: '12px' }}>
                                <NavLink
                                    to="/login"
                                    onClick={close}
                                    className="btn btn-ghost btn-sm"
                                    style={{ fontWeight: 600 }}
                                >
                                    Login
                                </NavLink>
                                <Link
                                    to="/register"
                                    className="btn btn-primary btn-sm"
                                    onClick={close}
                                    style={{ fontWeight: 600, padding: '8px 16px' }}
                                >
                                    Register
                                </Link>
                            </div>
                        </>
                    )}

                    {/* STUDENT NAVBAR */}
                    {isAuthenticated && user?.role === 'jobseeker' && (
                        <>
                            <NavLink to="/internships" onClick={close} className="nav-item">
                                Internships
                            </NavLink>
                            <NavLink to="/jobs" onClick={close} className="nav-item">
                                Jobs
                            </NavLink>
                            <NavLink to="/my-applications" onClick={close} className="nav-item">
                                <FileText size={15} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                                Applications
                            </NavLink>
                            <NavLink to="/saved-jobs" onClick={close} className="nav-item">
                                <Bookmark size={15} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                                Saved
                            </NavLink>

                            {/* Profile Dropdown / Completion Pill */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderLeft: '1px solid var(--border)', paddingLeft: '14px' }}>
                                <Link
                                    to="/profile"
                                    onClick={close}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        textDecoration: 'none',
                                        background: 'var(--bg-subtle)',
                                        padding: '4px 10px',
                                        borderRadius: 'var(--radius-pill)',
                                        border: '1px solid var(--border)'
                                    }}
                                >
                                    <div
                                        style={{
                                            width: '26px',
                                            height: '26px',
                                            borderRadius: '50%',
                                            background: 'var(--primary)',
                                            color: '#fff',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '12px',
                                            fontWeight: 700
                                        }}
                                    >
                                        {user?.name?.[0]?.toUpperCase() || 'S'}
                                    </div>
                                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)' }}>
                                        {user?.name?.split(' ')[0]}
                                    </span>
                                    {completion !== null && (
                                        <span
                                            style={{
                                                fontSize: '11px',
                                                fontWeight: 700,
                                                color: completion >= 80 ? 'var(--success)' : 'var(--primary)',
                                                background: completion >= 80 ? 'var(--success-soft)' : 'var(--primary-soft)',
                                                padding: '2px 6px',
                                                borderRadius: 'var(--radius-pill)'
                                            }}
                                        >
                                            {completion}%
                                        </span>
                                    )}
                                </Link>

                                <button
                                    type="button"
                                    className="btn btn-ghost btn-sm"
                                    onClick={handleLogout}
                                    title="Sign out"
                                    style={{ color: 'var(--text-muted)' }}
                                >
                                    <LogOut size={16} />
                                </button>
                            </div>
                        </>
                    )}

                    {/* RECRUITER NAVBAR */}
                    {isAuthenticated && user?.role === 'recruiter' && (
                        <>
                            <NavLink to="/dashboard/recruiter" onClick={close} className="nav-item">
                                <LayoutDashboard size={15} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                                Dashboard
                            </NavLink>
                            <NavLink to="/my-jobs" onClick={close} className="nav-item">
                                My Listings
                            </NavLink>
                            <NavLink to="/applicants" onClick={close} className="nav-item">
                                Applicants
                            </NavLink>
                            <NavLink to="/company/profile" onClick={close} className="nav-item">
                                <Building2 size={15} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                                Company Profile
                            </NavLink>

                            <Link
                                to="/create-job"
                                className="btn btn-primary btn-sm"
                                onClick={close}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                            >
                                <PlusCircle size={15} />
                                <span>Post Opening</span>
                            </Link>

                            <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={handleLogout}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)' }}
                            >
                                <LogOut size={15} />
                                <span>Sign out</span>
                            </button>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
