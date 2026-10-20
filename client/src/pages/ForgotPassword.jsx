import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../services/api';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Mail, ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react';

export default function ForgotPassword() {
    const { success, error: toastError } = useToast();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [resetUrl, setResetUrl] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim()) {
            toastError('Please enter your email address');
            return;
        }

        setLoading(true);
        try {
            const res = await forgotPassword(email);
            setSubmitted(true);
            success(res.message || 'Reset link generated successfully');
            if (res.resetUrl) {
                setResetUrl(res.resetUrl);
            }
        } catch (err) {
            toastError(err.message || 'Failed to send reset link');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container auth-page" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
            <div className="auth-card" style={{ maxWidth: '440px', width: '100%', background: 'var(--surface)', padding: '36px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border)' }}>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary-soft)', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                        <KeyRound size={24} />
                    </div>
                    <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)', marginBottom: '8px' }}>
                        Forgot password?
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.5 }}>
                        No worries! Enter your registered email address and we will provide you a secure link to reset your password.
                    </p>
                </div>

                {submitted ? (
                    <div style={{ textAlign: 'center', padding: '16px 0' }}>
                        <div style={{ color: 'var(--success)', marginBottom: '16px' }}>
                            <CheckCircle2 size={42} style={{ margin: '0 auto' }} />
                        </div>
                        <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>Reset link generated!</h3>
                        <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '20px', lineHeight: 1.5 }}>
                            The reset token has been created and will expire in <strong>15 minutes</strong>.
                        </p>
                        {resetUrl && (
                            <div style={{ background: 'var(--bg-subtle)', padding: '16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', marginBottom: '20px', textAlign: 'left' }}>
                                <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                                    Direct reset link for testing:
                                </span>
                                <Link
                                    to={resetUrl}
                                    style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '14px', wordBreak: 'break-all' }}
                                >
                                    Click here to set your new password &rarr;
                                </Link>
                            </div>
                        )}
                        <Link to="/login" className="btn btn-secondary" style={{ width: '100%', display: 'inline-flex', justifyContent: 'center' }}>
                            Back to login
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <Input
                            id="forgot-email"
                            label="Registered Email Address"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            required
                            icon={Mail}
                        />

                        <Button
                            type="submit"
                            loading={loading}
                            style={{ width: '100%', marginTop: '12px', height: '44px', fontWeight: 600 }}
                        >
                            Generate Password Reset Link
                        </Button>

                        <div style={{ textAlign: 'center', marginTop: '24px' }}>
                            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>
                                <ArrowLeft size={16} />
                                <span>Back to log in</span>
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
