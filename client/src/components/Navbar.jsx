import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
    Menu, X, LogOut, PlusCircle, Bookmark, FileText, Building2,
    LayoutDashboard, Briefcase
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getProfileCompletion } from '../services/api';
import Logo from './Logo';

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
    const navClass = ({ isActive }) => `nav-item${isActive ? ' active' : ''}`;

    return (
        <header className="navbar">
            <div className="container nav-inner">
                <Logo
                    to={user?.role === 'recruiter' ? '/dashboard/recruiter' : '/'}
                    showTagline
                    onClick={close}
                />

                <button
                    type="button"
                    className="nav-toggle"
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    aria-expanded={open}
                    onClick={() => setOpen((v) => !v)}
                >
                    {open ? <X size={20} /> : <Menu size={20} />}
                </button>

                <nav className={`nav-links${open ? ' open' : ''}`}>
                    {!isAuthenticated && (
                        <>
                            <NavLink to="/jobs" onClick={close} className={navClass}>
                                <Briefcase size={15} /> Jobs
                            </NavLink>
                            <NavLink to="/internships" onClick={close} className={navClass}>
                                Internships
                            </NavLink>
                            <div className="nav-actions">
                                <NavLink to="/login" onClick={close} className="btn btn-ghost btn-sm">
                                    Sign in
                                </NavLink>
                                <Link to="/register" onClick={close} className="btn btn-primary btn-sm">
                                    Get started
                                </Link>
                            </div>
                        </>
                    )}

                    {isAuthenticated && user?.role === 'jobseeker' && (
                        <>
                            <NavLink to="/jobs" onClick={close} className={navClass}>
                                <Briefcase size={15} /> Jobs
                            </NavLink>
                            <NavLink to="/internships" onClick={close} className={navClass}>
                                Internships
                            </NavLink>
                            <NavLink to="/my-applications" onClick={close} className={navClass}>
                                <FileText size={15} /> Applications
                            </NavLink>
                            <NavLink to="/saved-jobs" onClick={close} className={navClass}>
                                <Bookmark size={15} /> Saved
                            </NavLink>

                            <div className="nav-actions">
                                <Link to="/profile" onClick={close} className="nav-user" title="View profile">
                                    <span className="nav-avatar">
                                        {user?.name?.[0]?.toUpperCase() || 'U'}
                                    </span>
                                    <span className="nav-user-name">{user?.name?.split(' ')[0]}</span>
                                    {completion !== null && (
                                        <span className={`nav-completion${completion >= 80 ? ' done' : ''}`}>
                                            {completion}%
                                        </span>
                                    )}
                                </Link>
                                <button
                                    type="button"
                                    className="btn btn-ghost btn-sm"
                                    onClick={handleLogout}
                                    title="Sign out"
                                    aria-label="Sign out"
                                >
                                    <LogOut size={15} />
                                </button>
                            </div>
                        </>
                    )}

                    {isAuthenticated && user?.role === 'recruiter' && (
                        <>
                            <NavLink to="/dashboard/recruiter" onClick={close} className={navClass}>
                                <LayoutDashboard size={15} /> Dashboard
                            </NavLink>
                            <NavLink to="/my-jobs" onClick={close} className={navClass}>
                                My Listings
                            </NavLink>
                            <NavLink to="/applicants" onClick={close} className={navClass}>
                                Applicants
                            </NavLink>
                            <NavLink to="/company/profile" onClick={close} className={navClass}>
                                <Building2 size={15} /> Company
                            </NavLink>

                            <div className="nav-actions">
                                <Link to="/create-job" className="btn btn-primary btn-sm" onClick={close}>
                                    <PlusCircle size={15} /> Post a Job
                                </Link>
                                <button
                                    type="button"
                                    className="btn btn-ghost btn-sm"
                                    onClick={handleLogout}
                                    title="Sign out"
                                >
                                    <LogOut size={15} />
                                    <span>Sign out</span>
                                </button>
                            </div>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
