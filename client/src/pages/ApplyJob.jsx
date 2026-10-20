import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Send, FileText, CheckCircle2, UploadCloud, AlertCircle } from 'lucide-react';
import { applyForJob, getJobById, getMyProfile } from '../services/api';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';

export default function ApplyJob() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { success, error: toastError } = useToast();

    const [job, setJob] = useState(null);
    const [profile, setProfile] = useState(null);
    const [resume, setResume] = useState('');
    const [resumeName, setResumeName] = useState('');
    const [coverLetter, setCoverLetter] = useState('');
    const [answers, setAnswers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [jobData, profileData] = await Promise.all([
                    getJobById(id),
                    getMyProfile()
                ]);

                setJob(jobData.job);
                setProfile(profileData.profile);
                setResume(profileData.profile?.resumeUrl || '');
                setResumeName(profileData.profile?.resumeName || (profileData.profile?.resumeUrl ? 'Profile_Resume.pdf' : ''));

                if (jobData.job?.questions?.length) {
                    setAnswers(jobData.job.questions.map(q => ({
                        question: q.question,
                        answer: ''
                    })));
                }
            } catch (err) {
                toastError(err.message || 'Failed to load application data');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [id]);

    const handleFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toastError('Resume file size must be less than 5 MB.');
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setResume(reader.result);
            setResumeName(file.name);
            success(`Attached ${file.name}`);
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!resume) {
            toastError('A resume is required to apply. Please upload your resume.');
            return;
        }

        // Validate required questions
        for (let i = 0; i < (job?.questions || []).length; i++) {
            const q = job.questions[i];
            const ans = answers[i]?.answer || '';
            if (q.required && !ans.trim()) {
                toastError(`Please answer: "${q.question}"`);
                return;
            }
        }

        setSubmitting(true);
        try {
            await applyForJob(id, {
                resume,
                coverLetter: coverLetter.trim(),
                answers
            });
            success('Application submitted successfully!');
            navigate('/my-applications');
        } catch (err) {
            toastError(err.message || 'Failed to submit application');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="container" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ color: 'var(--text-muted)' }}>Preparing application...</p>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="container section" style={{ textAlign: 'center' }}>
                <p>Listing not found.</p>
                <Link to="/jobs" className="btn btn-primary" style={{ marginTop: '12px' }}>Browse Opportunities</Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ maxWidth: '680px', margin: '36px auto', padding: '0 16px' }}>
            <div style={{ marginBottom: '20px' }}>
                <Link to={`/jobs/${id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)', textDecoration: 'none' }}>
                    <ArrowLeft size={14} /> Back to listing details
                </Link>
            </div>

            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '32px', boxShadow: 'var(--shadow-md)' }}>
                {/* Header */}
                <div style={{ paddingBottom: '20px', borderBottom: '1px solid var(--border)', marginBottom: '24px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Applying to
                    </span>
                    <h1 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text)', margin: '4px 0' }}>
                        {job.title}
                    </h1>
                    <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                        {job.company} • {job.location}
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* 1. RESUME ATTACHMENT */}
                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>
                            Your Resume <span style={{ color: 'var(--danger)' }}>*</span>
                        </label>

                        {resume ? (
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    background: 'var(--bg-subtle)',
                                    border: '1px solid var(--border)',
                                    padding: '14px 18px',
                                    borderRadius: 'var(--radius-md)'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <CheckCircle2 size={24} color="var(--success)" />
                                    <div>
                                        <div style={{ fontSize: '14px', fontWeight: 700 }}>{resumeName || 'Resume.pdf'}</div>
                                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Attached from your candidate profile</span>
                                    </div>
                                </div>
                                <div>
                                    <label
                                        htmlFor="replace-resume"
                                        style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer' }}
                                    >
                                        Replace
                                    </label>
                                    <input
                                        id="replace-resume"
                                        type="file"
                                        accept=".pdf,.doc,.docx"
                                        onChange={handleFileUpload}
                                        style={{ display: 'none' }}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div
                                style={{
                                    border: '2px dashed var(--danger)',
                                    background: 'var(--danger-soft)',
                                    borderRadius: 'var(--radius-md)',
                                    padding: '24px',
                                    textAlign: 'center',
                                    cursor: 'pointer'
                                }}
                                onClick={() => document.getElementById('apply-resume-input').click()}
                            >
                                <input
                                    id="apply-resume-input"
                                    type="file"
                                    accept=".pdf,.doc,.docx"
                                    onChange={handleFileUpload}
                                    style={{ display: 'none' }}
                                />
                                <UploadCloud size={32} color="var(--danger)" style={{ margin: '0 auto 8px auto' }} />
                                <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--danger)' }}>
                                    Upload Resume to proceed (Required)
                                </div>
                                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>PDF, DOC, DOCX up to 5 MB</div>
                            </div>
                        )}
                    </div>

                    {/* 2. COVER LETTER */}
                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 700, marginBottom: '6px' }}>
                            Cover Letter & Why Should We Hire You? (Optional)
                        </label>
                        <textarea
                            rows={5}
                            value={coverLetter}
                            onChange={(e) => setCoverLetter(e.target.value)}
                            placeholder="Introduce yourself, mention key projects, and explain what makes you a great fit for this specific opportunity..."
                            style={{
                                width: '100%',
                                padding: '12px',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--border)',
                                background: 'var(--surface)',
                                fontSize: '14px',
                                fontFamily: 'inherit',
                                outline: 'none'
                            }}
                        />
                    </div>

                    {/* 3. SCREENING QUESTIONS (IF ADDED BY RECRUITER) */}
                    {job.questions && job.questions.length > 0 && (
                        <div style={{ marginBottom: '28px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px' }}>
                                Employer Screening Questions
                            </h3>
                            {job.questions.map((q, idx) => (
                                <div key={idx} style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                        {q.question} {q.required && <span style={{ color: 'var(--danger)' }}>*</span>}
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={answers[idx]?.answer || ''}
                                        onChange={(e) => {
                                            const next = [...answers];
                                            next[idx] = { question: q.question, answer: e.target.value };
                                            setAnswers(next);
                                        }}
                                        required={q.required}
                                        placeholder="Type your response here..."
                                        style={{
                                            width: '100%',
                                            padding: '10px 12px',
                                            borderRadius: 'var(--radius-sm)',
                                            border: '1px solid var(--border)',
                                            background: 'var(--surface)',
                                            fontSize: '13px',
                                            fontFamily: 'inherit',
                                            outline: 'none'
                                        }}
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Actions */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                        <Link to={`/jobs/${id}`} className="btn btn-ghost">
                            Cancel
                        </Link>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={submitting}
                            icon={Send}
                            style={{ padding: '10px 24px', fontWeight: 700 }}
                        >
                            Confirm & Submit Application
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
