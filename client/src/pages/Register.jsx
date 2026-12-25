import { useState, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import PasswordInput from '../components/ui/PasswordInput';
import Logo from '../components/Logo';
import { UserPlus, User, Building2, Check, X, Mail, Phone, Briefcase } from 'lucide-react';

export default function Register() {
    const [searchParams] = useSearchParams();
    const defaultRole = searchParams.get('role') === 'recruiter' ? 'recruiter' : 'jobseeker';

    const { register } = useAuth();
    const { success, error: toastError } = useToast();
    const navigate = useNavigate();

    const [role, setRole] = useState(defaultRole);
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        designation: '',
        companyName: ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    // Password strength calculation
    const passwordChecks = useMemo(() => {
        const pwd = form.password;
        return {
            length: pwd.length >= 8,
            hasUpper: /[A-Z]/.test(pwd),
            hasLower: /[a-z]/.test(pwd),
            hasNumber: /[0-9]/.test(pwd)
        };
    }, [form.password]);

    const passwordScore = useMemo(() => {
        let score = 0;
        if (passwordChecks.length) score += 25;
        if (passwordChecks.hasUpper) score += 25;
        if (passwordChecks.hasLower) score += 25;
        if (passwordChecks.hasNumber) score += 25;
        return score;
    }, [passwordChecks]);

    const passwordStrengthLabel = useMemo(() => {
        if (passwordScore === 0) return { label: '', color: 'transparent' };
        if (passwordScore <= 50) return { label: 'Weak', color: 'var(--danger)' };
        if (passwordScore <= 75) return { label: 'Fair', color: 'var(--warning)' };
        return { label: 'Strong', color: 'var(--success)' };
    }, [passwordScore]);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.name.trim() || !form.email.trim() || !form.password) {
            toastError('Please fill out all required fields.');
            return;
        }

        if (passwordScore < 100) {
            toastError('Please fulfill all password requirements (8+ chars, upper, lower, & number).');
            return;
        }

        if (role === 'recruiter' && !form.companyName.trim()) {
            toastError('Company name is required for recruiter registration.');
            return;
        }

        setLoading(true);
        try {
            const user = await register({
                ...form,
                role
            });

            success(`Account created successfully! Welcome, ${user.name}`);

            if (role === 'recruiter') {
                navigate('/dashboard/recruiter');
            } else {
                navigate('/onboarding/student');
            }
        } catch (err) {
            toastError(err.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container auth-page" style={{ minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
            <div className="auth-card" style={{ maxWidth: '520px', width: '100%', background: 'var(--surface)', padding: '36px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border)' }}>
                <div className="auth-header">
                    <Logo />
                </div>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <h1 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text)', marginBottom: '8px' }}>
                        Create your account
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                        Create a candidate or employer account to get started.
                    </p>
                </div>

                {/* Role Choice Switcher Tabs */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
                    <button
                        type="button"
                        onClick={() => setRole('jobseeker')}
                        style={{
                            padding: '14px',
                            borderRadius: 'var(--radius-md)',
                            border: role === 'jobseeker' ? '2px solid var(--primary)' : '1px solid var(--border)',
                            background: role === 'jobseeker' ? 'var(--primary-soft)' : 'var(--surface)',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <User size={22} color={role === 'jobseeker' ? 'var(--primary)' : 'var(--text-muted)'} />
                        <span style={{ fontSize: '14px', fontWeight: 700, color: role === 'jobseeker' ? 'var(--primary)' : 'var(--text)' }}>
                            Student / Candidate
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Looking for jobs & internships</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setRole('recruiter')}
                        style={{
                            padding: '14px',
                            borderRadius: 'var(--radius-md)',
                            border: role === 'recruiter' ? '2px solid var(--primary)' : '1px solid var(--border)',
                            background: role === 'recruiter' ? 'var(--primary-soft)' : 'var(--surface)',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <Building2 size={22} color={role === 'recruiter' ? 'var(--primary)' : 'var(--text-muted)'} />
                        <span style={{ fontSize: '14px', fontWeight: 700, color: role === 'recruiter' ? 'var(--primary)' : 'var(--text)' }}>
                            Employer / Recruiter
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Hiring talent for company</span>
                    </button>
                </div>

                {/* Google Sign Up Button */}
                <button
                    type="button"
                    onClick={() => toastError('Google authentication is configured in single sign-on mode.')}
                    style={{
                        width: '100%',
                        height: '42px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)',
                        background: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        transition: 'background 0.2s ease',
                        marginBottom: '18px'
                    }}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    Sign up with Google
                </button>

                <div style={{ display: 'flex', alignItems: 'center', margin: '18px 0', gap: '10px' }}>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        or sign up with email
                    </span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                </div>

                <form onSubmit={handleSubmit}>
                    <Input
                        id="reg-name"
                        name="name"
                        label={role === 'recruiter' ? 'Your Full Name' : 'Full Name'}
                        value={form.name}
                        onChange={handleChange}
                        placeholder={role === 'recruiter' ? 'e.g. Sarah Jenkins' : 'e.g. Rahul Sharma'}
                        required
                        icon={User}
                    />

                    <Input
                        id="reg-email"
                        name="email"
                        type="email"
                        label={role === 'recruiter' ? 'Official Work Email' : 'Email Address'}
                        value={form.email}
                        onChange={handleChange}
                        placeholder={role === 'recruiter' ? 'sarah@company.com' : 'rahul@example.com'}
                        required
                        icon={Mail}
                        helperText={role === 'recruiter' ? 'Please use your official company email' : ''}
                    />

                    {/* Recruiter extra fields */}
                    {role === 'recruiter' && (
                        <>
                            <Input
                                id="reg-company"
                                name="companyName"
                                label="Company Name"
                                value={form.companyName}
                                onChange={handleChange}
                                placeholder="e.g. Razorpay Inc."
                                required
                                icon={Building2}
                            />

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <Input
                                    id="reg-phone"
                                    name="phone"
                                    label="Mobile Phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="+91 98765 43210"
                                    icon={Phone}
                                />
                                <Input
                                    id="reg-designation"
                                    name="designation"
                                    label="Designation"
                                    value={form.designation}
                                    onChange={handleChange}
                                    placeholder="e.g. HR Lead"
                                    icon={Briefcase}
                                />
                            </div>
                        </>
                    )}

                    <div style={{ marginTop: '4px' }}>
                        <PasswordInput
                            id="reg-password"
                            name="password"
                            label="Password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Create a strong password"
                            required
                        />

                        {/* Password Strength Meter */}
                        {form.password && (
                            <div style={{ marginTop: '8px', background: 'var(--bg-subtle)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                    <span style={{ fontSize: '12px', fontWeight: 600 }}>Password Strength:</span>
                                    <span style={{ fontSize: '12px', fontWeight: 700, color: passwordStrengthLabel.color }}>
                                        {passwordStrengthLabel.label}
                                    </span>
                                </div>
                                <div style={{ height: '5px', width: '100%', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden', marginBottom: '10px' }}>
                                    <div
                                        style={{
                                            height: '100%',
                                            width: `${passwordScore}%`,
                                            background: passwordStrengthLabel.color,
                                            transition: 'width 0.3s ease, background 0.3s ease'
                                        }}
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: passwordChecks.length ? 'var(--success)' : 'var(--text-muted)' }}>
                                        {passwordChecks.length ? <Check size={12} strokeWidth={3} /> : <X size={12} />} 8+ Characters
                                    </span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: passwordChecks.hasUpper ? 'var(--success)' : 'var(--text-muted)' }}>
                                        {passwordChecks.hasUpper ? <Check size={12} strokeWidth={3} /> : <X size={12} />} Uppercase Letter
                                    </span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: passwordChecks.hasLower ? 'var(--success)' : 'var(--text-muted)' }}>
                                        {passwordChecks.hasLower ? <Check size={12} strokeWidth={3} /> : <X size={12} />} Lowercase Letter
                                    </span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: passwordChecks.hasNumber ? 'var(--success)' : 'var(--text-muted)' }}>
                                        {passwordChecks.hasNumber ? <Check size={12} strokeWidth={3} /> : <X size={12} />} Number (0-9)
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    <Button
                        type="submit"
                        loading={loading}
                        icon={UserPlus}
                        style={{ width: '100%', marginTop: '20px', height: '44px', fontWeight: 700 }}
                    >
                        {role === 'recruiter' ? 'Register as Employer' : 'Register as Student'}
                    </Button>

                    <p style={{ color: 'var(--text-muted)', fontSize: '12px', textAlign: 'center', marginTop: '14px', lineHeight: 1.4 }}>
                        By signing up, you agree to NEXORA's{' '}
                        <span style={{ color: 'var(--primary)', cursor: 'pointer' }}>Terms of Service</span> and{' '}
                        <span style={{ color: 'var(--primary)', cursor: 'pointer' }}>Privacy Policy</span>.
                    </p>

                    <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: 'var(--text-muted)' }}>
                        Already have an account?{' '}
                        <Link to="/login" style={{ fontWeight: 700, color: 'var(--primary)', textDecoration: 'none' }}>
                            Sign in
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
