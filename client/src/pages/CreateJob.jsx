import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createJob, getJobById, updateJob } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import {
    Briefcase, Sparkles, Plus, Trash2, Eye, Send,
    Calendar, MapPin, DollarSign, HelpCircle, CheckCircle2
} from 'lucide-react';

const CATEGORIES = [
    'Software Development', 'Frontend Development', 'Backend Development',
    'Full Stack Development', 'Mobile App Development', 'Data Science',
    'UI/UX Design', 'Marketing', 'Digital Marketing', 'Content Writing',
    'Human Resources', 'Finance & Accounting', 'Business Development / Sales'
];

const PERKS_OPTIONS = [
    'Certificate',
    'Letter of recommendation',
    'Flexible work hours',
    '5 days a week',
    'Free snacks & beverages',
    'Informal dress code',
    'Pre-placement offer (Job offer)',
    'Health Insurance',
    'Gym Membership'
];

export default function CreateJob({ mode = 'create' }) {
    const { id } = useParams();
    const isEdit = mode === 'edit' || Boolean(id);
    const navigate = useNavigate();
    const { user } = useAuth();
    const { success, error: toastError } = useToast();

    const [form, setForm] = useState({
        type: 'job', // 'job' | 'internship'
        title: '',
        category: 'Software Development',
        department: '',
        openings: 1,
        company: user?.companyName || '',
        location: 'Bangalore',
        workMode: 'on-site',
        employmentType: 'full-time',
        duration: '3 Months',
        startDate: 'Immediately',
        workingHours: '9:30 AM - 6:30 PM (Mon-Fri)',
        payType: 'fixed',
        salary: {
            min: '',
            max: '',
            unit: 'LPA',
            currency: 'INR'
        },
        incentives: '',
        description: '',
        responsibilities: '',
        eligibility: '',
        skills: [],
        minEducation: "Bachelor's Degree",
        experience: 'Fresher',
        preferredLanguages: ['English'],
        perks: ['Certificate', '5 days a week'],
        deadline: '',
        questions: [{ question: 'Why should we hire you for this role?', required: true }],
        showContactEmail: true,
        status: 'active'
    });

    const [skillInput, setSkillInput] = useState('');
    const [loading, setLoading] = useState(isEdit);
    const [submitting, setSubmitting] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);

    // If edit mode, load existing listing
    useEffect(() => {
        if (!isEdit || !id) return;
        const fetchJob = async () => {
            try {
                const data = await getJobById(id);
                const j = data.job;
                setForm({
                    type: j.type || (j.jobType === 'internship' ? 'internship' : 'job'),
                    title: j.title || '',
                    category: j.category || 'Software Development',
                    department: j.department || '',
                    openings: j.openings || 1,
                    company: j.company || '',
                    location: j.location || '',
                    workMode: j.workMode || 'on-site',
                    employmentType: j.employmentType || j.jobType || 'full-time',
                    duration: j.duration || '3 Months',
                    startDate: j.startDate || 'Immediately',
                    workingHours: j.workingHours || '',
                    payType: j.payType || 'fixed',
                    salary: typeof j.salary === 'object' && j.salary !== null
                        ? {
                            min: j.salary.min || '',
                            max: j.salary.max || '',
                            unit: j.salary.unit || (j.type === 'internship' ? 'per-month' : 'LPA'),
                            currency: j.salary.currency || 'INR'
                        }
                        : {
                            min: j.salary ?? '',
                            max: j.salary ?? '',
                            unit: 'per-month',
                            currency: 'INR'
                        },
                    incentives: j.incentives || '',
                    description: j.description || '',
                    responsibilities: j.responsibilities || '',
                    eligibility: j.eligibility || '',
                    skills: j.skills || [],
                    minEducation: j.minEducation || "Bachelor's Degree",
                    experience: j.experience || 'Fresher',
                    preferredLanguages: j.preferredLanguages || ['English'],
                    perks: j.perks || [],
                    deadline: j.deadline ? new Date(j.deadline).toISOString().split('T')[0] : '',
                    questions: j.questions?.length ? j.questions : [{ question: 'Why should we hire you?', required: true }],
                    showContactEmail: j.showContactEmail !== undefined ? j.showContactEmail : true,
                    status: j.status || 'active'
                });
            } catch (err) {
                toastError(err.message || 'Failed to load listing for editing');
            } finally {
                setLoading(false);
            }
        };

        fetchJob();
    }, [id, isEdit]);

    // When type changes, switch default unit if needed
    const handleTypeChange = (type) => {
        setForm(prev => ({
            ...prev,
            type,
            employmentType: type === 'internship' ? 'internship' : 'full-time',
            salary: {
                ...prev.salary,
                unit: type === 'internship' ? 'per-month' : 'LPA'
            }
        }));
    };

    const handleAddSkill = () => {
        const clean = skillInput.trim();
        if (clean && !form.skills.includes(clean)) {
            setForm(prev => ({ ...prev, skills: [...prev.skills, clean] }));
            setSkillInput('');
        }
    };

    const handleRemoveSkill = (skill) => {
        setForm(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }));
    };

    const handleAddQuestion = () => {
        setForm(prev => ({
            ...prev,
            questions: [...prev.questions, { question: '', required: false }]
        }));
    };

    const handleRemoveQuestion = (idx) => {
        setForm(prev => ({
            ...prev,
            questions: prev.questions.filter((_, i) => i !== idx)
        }));
    };

    const handleTogglePerk = (perk) => {
        setForm(prev => {
            const has = prev.perks.includes(perk);
            return {
                ...prev,
                perks: has ? prev.perks.filter(p => p !== perk) : [...prev.perks, perk]
            };
        });
    };

    const handleSubmit = async (targetStatus = 'active') => {
        if (!form.title.trim()) {
            toastError('Please enter a role title');
            return;
        }
        if (!form.company.trim()) {
            toastError('Please provide your company name');
            return;
        }
        if (!form.location.trim()) {
            toastError('Please provide a job location');
            return;
        }
        if (!form.description.trim()) {
            toastError('Please provide a role description');
            return;
        }
        if (form.skills.length === 0) {
            toastError('Please add at least one required skill');
            return;
        }

        const payload = {
            ...form,
            status: targetStatus,
            salary: {
                min: Number(form.salary.min) || 0,
                max: Number(form.salary.max) || Number(form.salary.min) || 0,
                unit: form.salary.unit,
                currency: form.salary.currency || 'INR'
            }
        };

        setSubmitting(true);
        try {
            if (isEdit) {
                await updateJob(id, payload);
                success('Listing updated successfully!');
            } else {
                await createJob(payload);
                success(`${form.type === 'internship' ? 'Internship' : 'Job'} ${targetStatus === 'draft' ? 'saved as draft' : 'published successfully'}!`);
            }
            navigate('/my-jobs');
        } catch (err) {
            toastError(err.message || 'Failed to save listing');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="container" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ color: 'var(--text-muted)' }}>Loading listing data...</p>
            </div>
        );
    }

    return (
        <div className="container" style={{ maxWidth: '920px', margin: '40px auto', padding: '0 16px' }}>
            <div style={{ marginBottom: '28px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text)', marginBottom: '6px' }}>
                    {isEdit ? 'Edit Opportunity' : 'Post an Opportunity'}
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
                    Reach millions of motivated students and qualified jobseekers across India.
                </p>
            </div>

            {/* TYPE SWITCHER: Job vs Internship */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '12px',
                    background: 'var(--surface)',
                    padding: '8px',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border)',
                    marginBottom: '28px'
                }}
            >
                <button
                    type="button"
                    onClick={() => handleTypeChange('internship')}
                    style={{
                        padding: '16px',
                        borderRadius: 'var(--radius-md)',
                        border: form.type === 'internship' ? '2px solid var(--primary)' : '1px solid transparent',
                        background: form.type === 'internship' ? 'var(--primary-soft)' : 'transparent',
                        cursor: 'pointer',
                        textAlign: 'left'
                    }}
                >
                    <div style={{ fontSize: '16px', fontWeight: 800, color: form.type === 'internship' ? 'var(--primary)' : 'var(--text)' }}>
                        🎓 Internship
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        College students, freshers, monthly stipend, 1-6 months duration
                    </div>
                </button>

                <button
                    type="button"
                    onClick={() => handleTypeChange('job')}
                    style={{
                        padding: '16px',
                        borderRadius: 'var(--radius-md)',
                        border: form.type === 'job' ? '2px solid var(--primary)' : '1px solid transparent',
                        background: form.type === 'job' ? 'var(--primary-soft)' : 'transparent',
                        cursor: 'pointer',
                        textAlign: 'left'
                    }}
                >
                    <div style={{ fontSize: '16px', fontWeight: 800, color: form.type === 'job' ? 'var(--primary)' : 'var(--text)' }}>
                        💼 Full-Time / Permanent Job
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Graduates, experienced professionals, annual CTC (LPA)
                    </div>
                </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSubmit('active'); }}>
                {/* SECTION 1: BASICS */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '28px', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Briefcase size={20} color="var(--primary)" />
                        <span>Basic Information</span>
                    </h2>

                    <Input
                        label="Opportunity Title"
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        placeholder={form.type === 'internship' ? 'e.g. Frontend Web Development Intern' : 'e.g. Software Development Engineer (Full Stack)'}
                        required
                    />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Select
                            label="Category"
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                            options={CATEGORIES}
                            required
                        />
                        <Input
                            label="Department (optional)"
                            value={form.department}
                            onChange={(e) => setForm({ ...form, department: e.target.value })}
                            placeholder="e.g. Engineering, Growth"
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                        <Input
                            label="Company Name"
                            value={form.company}
                            onChange={(e) => setForm({ ...form, company: e.target.value })}
                            placeholder="e.g. Razorpay"
                            required
                        />
                        <Input
                            label="Location (City)"
                            value={form.location}
                            onChange={(e) => setForm({ ...form, location: e.target.value })}
                            placeholder="e.g. Bangalore, Delhi, Remote"
                            required
                        />
                        <Select
                            label="Work Mode"
                            value={form.workMode}
                            onChange={(e) => setForm({ ...form, workMode: e.target.value })}
                            options={[
                                { value: 'on-site', label: 'On-site (In-office)' },
                                { value: 'remote', label: 'Remote (Work from home)' },
                                { value: 'hybrid', label: 'Hybrid' }
                            ]}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Input
                            label="Number of Openings"
                            type="number"
                            min="1"
                            value={form.openings}
                            onChange={(e) => setForm({ ...form, openings: e.target.value })}
                            required
                        />
                        <Select
                            label="Employment Type"
                            value={form.employmentType}
                            onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                            options={[
                                { value: 'full-time', label: 'Full-time' },
                                { value: 'part-time', label: 'Part-time' },
                                { value: 'internship', label: 'Internship' },
                                { value: 'contract', label: 'Contract' }
                            ]}
                        />
                    </div>

                    {/* DURATION & TIMING FOR INTERNSHIPS */}
                    {form.type === 'internship' && (
                        <div style={{ background: 'var(--bg-subtle)', padding: '16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', marginTop: '8px' }}>
                            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)', marginBottom: '12px' }}>
                                Internship Timing & Duration
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                                <Select
                                    label="Duration"
                                    value={form.duration}
                                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                                    options={[
                                        '1 Month', '2 Months', '3 Months', '4 Months', '6 Months'
                                    ]}
                                />
                                <Input
                                    label="Start Date"
                                    value={form.startDate}
                                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                                    placeholder="Immediately"
                                />
                                <Input
                                    label="Working Hours"
                                    value={form.workingHours}
                                    onChange={(e) => setForm({ ...form, workingHours: e.target.value })}
                                    placeholder="e.g. 10 AM - 6 PM"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* SECTION 2: COMPENSATION (WITH UNIT SELECTOR REQUIRED BY USER) */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '28px', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <DollarSign size={20} color="var(--primary)" />
                        <span>Compensation & Salary Details</span>
                    </h2>

                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>
                            Pay Structure
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                            {[
                                { value: 'fixed', label: 'Fixed' },
                                { value: 'negotiable', label: 'Negotiable' },
                                { value: 'performance-based', label: 'Incentive Based' },
                                { value: 'unpaid', label: 'Unpaid' }
                            ].map((p) => (
                                <button
                                    key={p.value}
                                    type="button"
                                    onClick={() => setForm({ ...form, payType: p.value })}
                                    style={{
                                        padding: '10px',
                                        borderRadius: 'var(--radius-sm)',
                                        border: form.payType === p.value ? '2px solid var(--primary)' : '1px solid var(--border)',
                                        background: form.payType === p.value ? 'var(--primary-soft)' : 'var(--surface)',
                                        fontWeight: 600,
                                        fontSize: '13px',
                                        color: form.payType === p.value ? 'var(--primary)' : 'var(--text)',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {form.payType !== 'unpaid' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.4fr', gap: '16px' }}>
                            <Input
                                label="Minimum Amount"
                                type="number"
                                min="0"
                                value={form.salary.min}
                                onChange={(e) => setForm({ ...form, salary: { ...form.salary, min: e.target.value } })}
                                placeholder={form.salary.unit === 'LPA' ? 'e.g. 6' : 'e.g. 20000'}
                                required
                            />
                            <Input
                                label="Maximum Amount"
                                type="number"
                                min="0"
                                value={form.salary.max}
                                onChange={(e) => setForm({ ...form, salary: { ...form.salary, max: e.target.value } })}
                                placeholder={form.salary.unit === 'LPA' ? 'e.g. 10' : 'e.g. 30000'}
                            />

                            {/* SALARY UNIT SELECTOR: LPA, Per Month, Per Year, Per Week, Thousands (K)/month */}
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                    Salary Unit <span style={{ color: 'var(--danger)' }}>*</span>
                                </label>
                                <select
                                    value={form.salary.unit}
                                    onChange={(e) => setForm({ ...form, salary: { ...form.salary, unit: e.target.value } })}
                                    style={{
                                        width: '100%',
                                        height: '42px',
                                        padding: '0 12px',
                                        borderRadius: 'var(--radius-sm)',
                                        border: '1px solid var(--border)',
                                        background: 'var(--surface)',
                                        fontWeight: 600,
                                        fontSize: '13px',
                                        outline: 'none',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <option value="per-month">₹ Per Month (e.g. ₹20,000/month)</option>
                                    <option value="LPA">LPA - Lakhs Per Annum (e.g. ₹6-10 LPA)</option>
                                    <option value="thousands-month">In Thousands (K) / month (e.g. ₹15K/month)</option>
                                    <option value="per-year">₹ Per Year (e.g. ₹8,00,000/year)</option>
                                    <option value="per-week">₹ Per Week (e.g. ₹5,000/week)</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <Input
                        label="Incentives & Bonuses (optional)"
                        value={form.incentives}
                        onChange={(e) => setForm({ ...form, incentives: e.target.value })}
                        placeholder="e.g. ₹10,000 performance bonus upon successful milestone"
                    />
                </div>

                {/* SECTION 3: DESCRIPTION, RESPONSIBILITIES & ELIGIBILITY */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '28px', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px' }}>
                        Role Description & Responsibilities
                    </h2>

                    <div style={{ marginBottom: '18px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                            About the Role <span style={{ color: 'var(--danger)' }}>*</span>
                        </label>
                        <textarea
                            rows={4}
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            placeholder="Provide a high-level overview of the position, team culture, and mission..."
                            required
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--border)',
                                background: 'var(--surface)',
                                fontSize: '14px',
                                fontFamily: 'inherit',
                                outline: 'none'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '18px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                            Key Responsibilities (Day-to-day work)
                        </label>
                        <textarea
                            rows={4}
                            value={form.responsibilities}
                            onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
                            placeholder="• Build modular user interfaces in React.js&#10;• Collaborate with backend engineers on REST APIs&#10;• Participate in daily standups and code reviews"
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--border)',
                                background: 'var(--surface)',
                                fontSize: '14px',
                                fontFamily: 'inherit',
                                outline: 'none'
                            }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                            Who Can Apply (Eligibility criteria)
                        </label>
                        <textarea
                            rows={3}
                            value={form.eligibility}
                            onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
                            placeholder="• Available for a full-time 6 months duration&#10;• Have relevant skills and interest&#10;• Women wanting to start/restart their career can also apply"
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--border)',
                                background: 'var(--surface)',
                                fontSize: '14px',
                                fontFamily: 'inherit',
                                outline: 'none'
                            }}
                        />
                    </div>
                </div>

                {/* SECTION 4: REQUIREMENTS & SKILLS */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '28px', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px' }}>
                        Candidate Requirements
                    </h2>

                    {/* Skill tag input */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                            Required Skills <span style={{ color: 'var(--danger)' }}>*</span>
                        </label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <input
                                type="text"
                                value={skillInput}
                                onChange={(e) => setSkillInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddSkill();
                                    }
                                }}
                                placeholder="Type a skill (e.g. React.js, Node.js) and press Enter"
                                style={{
                                    flex: 1,
                                    height: '42px',
                                    padding: '0 12px',
                                    borderRadius: 'var(--radius-sm)',
                                    border: '1px solid var(--border)',
                                    background: 'var(--surface)',
                                    outline: 'none'
                                }}
                            />
                            <Button type="button" onClick={handleAddSkill}>
                                Add Skill
                            </Button>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                            {form.skills.map((s) => (
                                <span
                                    key={s}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        background: 'var(--primary)',
                                        color: '#fff',
                                        padding: '4px 12px',
                                        borderRadius: 'var(--radius-pill)',
                                        fontSize: '12px',
                                        fontWeight: 600
                                    }}
                                >
                                    {s}
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveSkill(s)}
                                        style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}
                                    >
                                        &times;
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Select
                            label="Minimum Education"
                            value={form.minEducation}
                            onChange={(e) => setForm({ ...form, minEducation: e.target.value })}
                            options={[
                                "Bachelor's Degree", "Master's Degree", "High School (12th)", "Diploma", "Any Degree"
                            ]}
                        />
                        <Select
                            label="Experience Level"
                            value={form.experience}
                            onChange={(e) => setForm({ ...form, experience: e.target.value })}
                            options={[
                                'Fresher', '0-1 years', '1-3 years', '3-5 years', '5+ years'
                            ]}
                        />
                    </div>
                </div>

                {/* SECTION 5: PERKS & BENEFITS CHECKBOXES */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '28px', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>
                        Perks & Benefits (Check all that apply)
                    </h2>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                        {PERKS_OPTIONS.map((perk) => {
                            const checked = form.perks.includes(perk);
                            return (
                                <label
                                    key={perk}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        padding: '10px 14px',
                                        borderRadius: 'var(--radius-sm)',
                                        border: checked ? '1px solid var(--primary)' : '1px solid var(--border)',
                                        background: checked ? 'var(--primary-soft)' : 'var(--bg-subtle)',
                                        cursor: 'pointer',
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        color: checked ? 'var(--primary)' : 'var(--text)'
                                    }}
                                >
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => handleTogglePerk(perk)}
                                        style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }}
                                    />
                                    <span>{perk}</span>
                                </label>
                            );
                        })}
                    </div>
                </div>

                {/* SECTION 6: SCREENING QUESTIONS & DEADLINE */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '28px', marginBottom: '32px', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h2 style={{ fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <HelpCircle size={20} color="var(--primary)" />
                            <span>Candidate Screening Questions</span>
                        </h2>
                        <Button variant="ghost" size="sm" onClick={handleAddQuestion} icon={Plus}>
                            Add Question
                        </Button>
                    </div>

                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                        Candidates will answer these questions when submitting their application.
                    </p>

                    {form.questions.map((q, idx) => (
                        <div
                            key={idx}
                            style={{
                                display: 'flex',
                                gap: '10px',
                                alignItems: 'center',
                                marginBottom: '12px'
                            }}
                        >
                            <input
                                type="text"
                                value={q.question}
                                onChange={(e) => {
                                    const next = [...form.questions];
                                    next[idx].question = e.target.value;
                                    setForm({ ...form, questions: next });
                                }}
                                placeholder={`Question ${idx + 1} (e.g. Share a link to your portfolio)`}
                                style={{
                                    flex: 1,
                                    height: '42px',
                                    padding: '0 12px',
                                    borderRadius: 'var(--radius-sm)',
                                    border: '1px solid var(--border)',
                                    background: 'var(--surface)',
                                    fontSize: '13px'
                                }}
                            />
                            {form.questions.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => handleRemoveQuestion(idx)}
                                    style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '8px' }}
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </div>
                    ))}

                    <div style={{ marginTop: '20px', maxWidth: '320px' }}>
                        <Input
                            label="Application Deadline"
                            type="date"
                            value={form.deadline}
                            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                        />
                    </div>
                </div>

                {/* BOTTOM ACTION BAR: Save Draft / Preview / Publish */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: 'var(--surface)',
                        padding: '18px 24px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border)',
                        boxShadow: 'var(--shadow-md)',
                        position: 'sticky',
                        bottom: '20px'
                    }}
                >
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => handleSubmit('draft')}
                        disabled={submitting}
                    >
                        Save as Draft
                    </Button>

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setPreviewOpen(true)}
                            icon={Eye}
                        >
                            Preview Listing
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={submitting}
                            icon={Send}
                            style={{ fontWeight: 700, padding: '10px 28px' }}
                        >
                            {isEdit ? 'Update & Publish' : 'Publish Opportunity'}
                        </Button>
                    </div>
                </div>
            </form>

            {/* PREVIEW MODAL */}
            <Modal
                isOpen={previewOpen}
                onClose={() => setPreviewOpen(false)}
                title="Listing Preview"
                maxWidth="760px"
            >
                <div style={{ padding: '10px 0' }}>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
                        <Badge variant="primary">{form.type === 'internship' ? 'Internship' : 'Job'}</Badge>
                        <Badge variant="neutral">{form.workMode}</Badge>
                    </div>
                    <h2 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '6px' }}>{form.title || 'Role Title'}</h2>
                    <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                        {form.company || 'Company Name'} • {form.location || 'Location'}
                    </div>

                    <div style={{ background: 'var(--bg-subtle)', padding: '14px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', display: 'flex', gap: '24px' }}>
                        <div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Compensation</span>
                            <span style={{ fontSize: '14px', fontWeight: 700 }}>
                                {form.salary.min ? `₹${form.salary.min} - ₹${form.salary.max || form.salary.min} (${form.salary.unit})` : 'Unpaid / Not Disclosed'}
                            </span>
                        </div>
                        {form.type === 'internship' && (
                            <div>
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Duration</span>
                                <span style={{ fontSize: '14px', fontWeight: 700 }}>{form.duration}</span>
                            </div>
                        )}
                        <div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Openings</span>
                            <span style={{ fontSize: '14px', fontWeight: 700 }}>{form.openings}</span>
                        </div>
                    </div>

                    <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '6px' }}>About the Role</h4>
                    <p style={{ fontSize: '14px', lineHeight: 1.6, whiteSpace: 'pre-wrap', marginBottom: '16px' }}>
                        {form.description || 'No description provided.'}
                    </p>

                    <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>Required Skills</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
                        {form.skills.map((s) => (
                            <Badge key={s} variant="neutral">{s}</Badge>
                        ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                        <Button onClick={() => setPreviewOpen(false)}>
                            Close Preview
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
