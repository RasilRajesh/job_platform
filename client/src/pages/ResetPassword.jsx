import { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { verifyResetToken, resetPassword } from '../services/api';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';
import PasswordInput from '../components/ui/PasswordInput';
import { Key, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const navigate = useNavigate();
    const { success, error: toastError } = useToast();

    const [verifying, setVerifying] = useState(true);
    const [tokenValid, setTokenValid] = useState(false);
    const [email, setEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [completed, setCompleted] = useState(false);

    useEffect(() => {
        if (!token) {
            setVerifying(false);
            setTokenValid(false);
            return;
        }

        const checkToken = async () => {
            try {
                const res = await verifyResetToken(token);
                if (res.valid) {
                    setTokenValid(true);
                    setEmail(res.email);
                } else {
                    setTokenValid(false);
                }
            } catch {
                setTokenValid(false);
            } finally {
                setVerifying(false);
            }
        };

        checkToken();
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (newPassword.length < 8) {
            toastError('Password must be at least 8 characters long');
            return;
        }

        if (newPassword !== confirmPassword) {
            toastError('Passwords do not match');
            return;
        }

        setLoading(true);
        try {
            const res = await resetPassword({ token, newPassword });
            setCompleted(true);
            success(res.message || 'Password reset successfully!');
        } catch (err) {
            toastError(err.message || 'Failed to reset password');
        } finally {
            setLoading(false);
        }
    };

    if (verifying) {
        return (
            <div className="container" style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ width: 32, height: 32, border: '3px solid var(--primary)', borderRightColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite', margin: '0 auto 16px auto' }} />
                    <p style={{ color: 'var(--text-muted)' }}>Verifying password reset link...</p>
                </div>
            </div>
        );
    }

    if (!tokenValid && !completed) {
        return (
            <div className="container auth-page" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
                <div className="auth-card" style={{ maxWidth: '440px', width: '100%', background: 'var(--surface)', padding: '36px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border)', textAlign: 'center' }}>
                    <div style={{ color: 'var(--danger)', marginBottom: '16px' }}>
                        <AlertTriangle size={48} style={{ margin: '0 auto' }} />
                    </div>
                    <h2 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '8px' }}>Invalid or Expired Link</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px', lineHeight: 1.5 }}>
                        This password reset link is invalid, has already been used, or expired after 15 minutes.
                    </p>
                    <Link to="/forgot-password" className="btn btn-primary" style={{ width: '100%', display: 'inline-flex', justifyContent: 'center' }}>
                        Request New Reset Link
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container auth-page" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
            <div className="auth-card" style={{ maxWidth: '440px', width: '100%', background: 'var(--surface)', padding: '36px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border)' }}>
                {completed ? (
                    <div style={{ textAlign: 'center', padding: '16px 0' }}>
                        <div style={{ color: 'var(--success)', marginBottom: '16px' }}>
                            <CheckCircle2 size={48} style={{ margin: '0 auto' }} />
                        </div>
                        <h2 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '8px' }}>Password Reset Complete!</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px', lineHeight: 1.5 }}>
                            Your password has been successfully updated. You can now log into your account with your new credentials.
                        </p>
                        <Button
                            onClick={() => navigate('/login')}
                            style={{ width: '100%', height: '44px' }}
                        >
                            Sign In to Account
                        </Button>
                    </div>
                ) : (
                    <>
                        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary-soft)', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                                <Key size={24} />
                            </div>
                            <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)', marginBottom: '6px' }}>
                                Set New Password
                            </h1>
                            {email && (
                                <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                                    for account: <strong>{email}</strong>
                                </p>
                            )}
                        </div>

                        <form onSubmit={handleSubmit}>
                            <PasswordInput
                                id="new-password"
                                label="New Password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter min. 8 characters"
                                required
                                helperText="Must be at least 8 characters with upper, lower, & numbers"
                            />

                            <div style={{ marginTop: '16px' }}>
                                <PasswordInput
                                    id="confirm-password"
                                    label="Confirm New Password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Confirm new password"
                                    required
                                />
                            </div>

                            <Button
                                type="submit"
                                loading={loading}
                                style={{ width: '100%', marginTop: '20px', height: '44px', fontWeight: 600 }}
                            >
                                Reset Password
                            </Button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}
