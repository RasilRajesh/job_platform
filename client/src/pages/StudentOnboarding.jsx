import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getMyProfile, saveOnboardingStep } from '../services/api';
import Stepper from '../components/ui/Stepper';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import {
    User, GraduationCap, Wrench, FileText, Compass,
    Plus, Trash2, UploadCloud, CheckCircle2, ArrowRight, AlertTriangle
} from 'lucide-react';

const ONBOARDING_STEPS = [
    { id: 1, title: 'Basic Details' },
    { id: 2, title: 'Education' },
    { id: 3, title: 'Skills & Work' },
    { id: 4, title: 'Resume & Links' },
    { id: 5, title: 'Preferences' }
];

const SKILL_SUGGESTIONS = [
    'React.js', 'Node.js', 'JavaScript', 'Python', 'Java', 'C++',
    'HTML/CSS', 'Tailwind CSS', 'MongoDB', 'SQL', 'Git', 'Data Structures',
    'Figma', 'Digital Marketing', 'Content Writing', 'SEO', 'Data Analysis'
];

const CATEGORY_OPTIONS = [
    'Software Development', 'Frontend Development', 'Backend Development',
    'Full Stack Development', 'Data Science', 'UI/UX Design',
    'Marketing', 'Human Resources', 'Finance', 'Content Writing'
];

export default function StudentOnboarding() {
    const { user } = useAuth();
    const { success, error: toastError } = useToast();
    const navigate = useNavigate();

    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    // Form data for all 5 steps
    const [step1, setStep1] = useState({
        name: user?.name || '',
        phone: '',
        city: '',
        gender: '',
        dateOfBirth: '',
        profilePicture: ''
    });

    const [educationList, setEducationList] = useState([
        { degree: '', institution: '', stream: '', startYear: new Date().getFullYear() - 2, endYear: new Date().getFullYear(), score: '' }
    ]);

    const [skillInput, setSkillInput] = useState('');
    const [skills, setSkills] = useState([]);
    const [languages, setLanguages] = useState(['English']);
    const [langInput, setLangInput] = useState('');
    const [experienceList, setExperienceList] = useState([]);

    const [step4, setStep4] = useState({
        resumeUrl: '',
        resumeName: '',
        portfolioUrl: '',
        githubUrl: '',
        linkedinUrl: '',
        bio: ''
    });

    const [step5, setStep5] = useState({
        lookingFor: 'both',
        categories: ['Software Development'],
        locations: ['Bangalore', 'Remote'],
        workMode: 'remote',
        expectedSalary: ''
    });

    useEffect(() => {
        const fetchInitial = async () => {
            try {
                const res = await getMyProfile();
                if (res.profile) {
                    const p = res.profile;
                    setStep1(prev => ({
                        ...prev,
                        name: p.name || prev.name,
                        phone: p.phone || '',
                        city: p.city || p.location || '',
                        gender: p.gender || '',
                        dateOfBirth: p.dateOfBirth || '',
                        profilePicture: p.profilePicture || ''
                    }));

                    if (p.education && p.education.length > 0) {
                        setEducationList(p.education);
                    }
                    if (p.skills && p.skills.length > 0) {
                        setSkills(p.skills);
                    }
                    if (p.languages && p.languages.length > 0) {
                        setLanguages(p.languages);
                    }
                    if (p.experience && p.experience.length > 0) {
                        setExperienceList(p.experience);
                    }

                    setStep4({
                        resumeUrl: p.resumeUrl || '',
                        resumeName: p.resumeName || '',
                        portfolioUrl: p.portfolioUrl || '',
                        githubUrl: p.githubUrl || '',
                        linkedinUrl: p.linkedinUrl || '',
                        bio: p.bio || ''
                    });

                    if (p.preferences) {
                        setStep5({
                            lookingFor: p.preferences.lookingFor || 'both',
                            categories: p.preferences.categories?.length ? p.preferences.categories : ['Software Development'],
                            locations: p.preferences.locations?.length ? p.preferences.locations : ['Remote'],
                            workMode: p.preferences.workMode || 'remote',
                            expectedSalary: p.preferences.expectedSalary || ''
                        });
                    }
                }
            } catch {
                // Ignore initial profile fetch errors on fresh user
            } finally {
                setFetching(false);
            }
        };

        fetchInitial();
    }, []);

    // Handlers
    const handleAddEducation = () => {
        setEducationList([
            ...educationList,
            { degree: '', institution: '', stream: '', startYear: 2022, endYear: 2026, score: '' }
        ]);
    };

    const handleRemoveEducation = (index) => {
        setEducationList(educationList.filter((_, i) => i !== index));
    };

    const handleAddSkill = (skill) => {
        const clean = skill.trim();
        if (clean && !skills.includes(clean)) {
            setSkills([...skills, clean]);
            setSkillInput('');
        }
    };

    const handleRemoveSkill = (skillToRemove) => {
        setSkills(skills.filter(s => s !== skillToRemove));
    };

    const handleAddLanguage = () => {
        const clean = langInput.trim();
        if (clean && !languages.includes(clean)) {
            setLanguages([...languages, clean]);
            setLangInput('');
        }
    };

    // File resume upload handler (converts to base64 data-URL so it can be previewed/downloaded anywhere)
    const handleFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toastError('File size exceeds the 5 MB limit.');
            return;
        }

        const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!validTypes.includes(file.type) && !file.name.endsWith('.pdf') && !file.name.endsWith('.docx') && !file.name.endsWith('.doc')) {
            toastError('Please upload a PDF, DOC, or DOCX file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setStep4(prev => ({
                ...prev,
                resumeUrl: reader.result,
                resumeName: file.name
            }));
            success(`Attached ${file.name}`);
        };
        reader.readAsDataURL(file);
    };

    // Step save and advance
    const handleSaveStep = async (isSkip = false) => {
        setLoading(true);
        try {
            let dataToSend = {};

            if (currentStep === 1) {
                dataToSend = step1;
            } else if (currentStep === 2) {
                const validEdu = educationList.filter(e => e.degree && e.institution);
                dataToSend = { education: validEdu };
            } else if (currentStep === 3) {
                dataToSend = { skills, languages, experience: experienceList };
            } else if (currentStep === 4) {
                dataToSend = step4;
            } else if (currentStep === 5) {
                dataToSend = { preferences: step5 };
            }

            if (!isSkip) {
                await saveOnboardingStep(currentStep, dataToSend);
            }

            if (currentStep < 5) {
                setCurrentStep(currentStep + 1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                success('Profile setup complete! Welcome to NEXORA.');
                navigate('/dashboard/jobseeker');
            }
        } catch (err) {
            toastError(err.message || 'Failed to save step.');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="container" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ color: 'var(--text-muted)' }}>Loading onboarding setup...</p>
            </div>
        );
    }

    return (
        <div className="container" style={{ maxWidth: '800px', margin: '40px auto', padding: '0 16px' }}>
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text)', marginBottom: '8px' }}>
                    Complete Your Student Profile
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
                    Stand out to recruiters and start applying for top internships and full-time jobs.
                </p>
            </div>

            {/* Stepper */}
            <Stepper
                steps={ONBOARDING_STEPS}
                currentStep={currentStep}
                onStepClick={(step) => setCurrentStep(step)}
            />

            {/* Step Card */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '32px', boxShadow: 'var(--shadow-md)', marginTop: '24px' }}>

                {/* STEP 1: Basic details */}
                {currentStep === 1 && (
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                            <div style={{ padding: '8px', background: 'var(--primary-soft)', borderRadius: 'var(--radius-sm)', color: 'var(--primary)' }}>
                                <User size={20} />
                            </div>
                            <div>
                                <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Personal Details</h2>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Tell employers who you are and where you are based</p>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <Input
                                id="ob-name"
                                label="Full Name"
                                value={step1.name}
                                onChange={(e) => setStep1({ ...step1, name: e.target.value })}
                                placeholder="e.g. Rahul Sharma"
                                required
                            />
                            <Input
                                id="ob-phone"
                                label="Phone Number"
                                value={step1.phone}
                                onChange={(e) => setStep1({ ...step1, phone: e.target.value })}
                                placeholder="+91 98765 43210"
                                required
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <Input
                                id="ob-city"
                                label="Current City"
                                value={step1.city}
                                onChange={(e) => setStep1({ ...step1, city: e.target.value })}
                                placeholder="e.g. Bangalore, Delhi, Pune"
                                required
                            />
                            <Select
                                id="ob-gender"
                                label="Gender"
                                value={step1.gender}
                                onChange={(e) => setStep1({ ...step1, gender: e.target.value })}
                                options={[
                                    { value: 'male', label: 'Male' },
                                    { value: 'female', label: 'Female' },
                                    { value: 'other', label: 'Other' },
                                    { value: 'prefer_not_to_say', label: 'Prefer not to say' }
                                ]}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <Input
                                id="ob-dob"
                                label="Date of Birth"
                                type="date"
                                value={step1.dateOfBirth}
                                onChange={(e) => setStep1({ ...step1, dateOfBirth: e.target.value })}
                            />
                            <Input
                                id="ob-photo"
                                label="Profile Photo URL (optional)"
                                value={step1.profilePicture}
                                onChange={(e) => setStep1({ ...step1, profilePicture: e.target.value })}
                                placeholder="https://example.com/photo.jpg"
                            />
                        </div>
                    </div>
                )}

                {/* STEP 2: Education */}
                {currentStep === 2 && (
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ padding: '8px', background: 'var(--primary-soft)', borderRadius: 'var(--radius-sm)', color: 'var(--primary)' }}>
                                    <GraduationCap size={20} />
                                </div>
                                <div>
                                    <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Education & Qualifications</h2>
                                    <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Add your college degree, school, or current studies</p>
                                </div>
                            </div>
                            <Button variant="ghost" size="sm" onClick={handleAddEducation} icon={Plus}>
                                Add Another
                            </Button>
                        </div>

                        {educationList.map((edu, index) => (
                            <div
                                key={index}
                                style={{
                                    background: 'var(--bg-subtle)',
                                    border: '1px solid var(--border)',
                                    borderRadius: 'var(--radius-md)',
                                    padding: '20px',
                                    marginBottom: '16px',
                                    position: 'relative'
                                }}
                            >
                                {educationList.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveEducation(index)}
                                        style={{ position: 'absolute', top: 14, right: 14, background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}
                                        title="Delete entry"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                )}

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                                    <Input
                                        label="Degree / Course"
                                        value={edu.degree}
                                        onChange={(e) => {
                                            const updated = [...educationList];
                                            updated[index].degree = e.target.value;
                                            setEducationList(updated);
                                        }}
                                        placeholder="e.g. B.Tech Computer Science, B.Com, BCA"
                                        required
                                    />
                                    <Input
                                        label="College / Institute / School"
                                        value={edu.institution}
                                        onChange={(e) => {
                                            const updated = [...educationList];
                                            updated[index].institution = e.target.value;
                                            setEducationList(updated);
                                        }}
                                        placeholder="e.g. Delhi Technological University"
                                        required
                                    />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                                    <Input
                                        label="Stream / Branch"
                                        value={edu.stream}
                                        onChange={(e) => {
                                            const updated = [...educationList];
                                            updated[index].stream = e.target.value;
                                            setEducationList(updated);
                                        }}
                                        placeholder="e.g. Computer Science"
                                    />
                                    <Input
                                        label="Start Year"
                                        type="number"
                                        value={edu.startYear}
                                        onChange={(e) => {
                                            const updated = [...educationList];
                                            updated[index].startYear = e.target.value;
                                            setEducationList(updated);
                                        }}
                                    />
                                    <Input
                                        label="End / Expected Year"
                                        type="number"
                                        value={edu.endYear}
                                        onChange={(e) => {
                                            const updated = [...educationList];
                                            updated[index].endYear = e.target.value;
                                            setEducationList(updated);
                                        }}
                                    />
                                </div>

                                <Input
                                    label="Percentage / CGPA (optional)"
                                    value={edu.score}
                                    onChange={(e) => {
                                        const updated = [...educationList];
                                        updated[index].score = e.target.value;
                                        setEducationList(updated);
                                    }}
                                    placeholder="e.g. 8.5 CGPA or 82%"
                                />
                            </div>
                        ))}
                    </div>
                )}

                {/* STEP 3: Skills & Languages */}
                {currentStep === 3 && (
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                            <div style={{ padding: '8px', background: 'var(--primary-soft)', borderRadius: 'var(--radius-sm)', color: 'var(--primary)' }}>
                                <Wrench size={20} />
                            </div>
                            <div>
                                <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Skills & Languages</h2>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Add your core technical & interpersonal skills to match with listings</p>
                            </div>
                        </div>

                        {/* Skills tag input */}
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Add Skills <span style={{ color: 'var(--danger)' }}>*</span>
                            </label>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <input
                                    type="text"
                                    value={skillInput}
                                    onChange={(e) => setSkillInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            handleAddSkill(skillInput);
                                        }
                                    }}
                                    placeholder="Type a skill (e.g. React.js, Python, Figma) and press Enter"
                                    style={{
                                        flex: 1,
                                        height: '42px',
                                        padding: '0 12px',
                                        borderRadius: 'var(--radius-sm)',
                                        border: '1px solid var(--border)',
                                        background: 'var(--surface)'
                                    }}
                                />
                                <Button type="button" onClick={() => handleAddSkill(skillInput)}>
                                    Add
                                </Button>
                            </div>

                            {/* Suggestions */}
                            <div style={{ marginTop: '10px' }}>
                                <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginRight: '6px' }}>
                                    Suggested:
                                </span>
                                <div style={{ display: 'inline-flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                                    {SKILL_SUGGESTIONS.map((s) => (
                                        <button
                                            key={s}
                                            type="button"
                                            onClick={() => handleAddSkill(s)}
                                            style={{
                                                fontSize: '11px',
                                                padding: '3px 8px',
                                                borderRadius: 'var(--radius-pill)',
                                                border: '1px dashed var(--border)',
                                                background: skills.includes(s) ? 'var(--primary-soft)' : 'var(--bg-subtle)',
                                                color: skills.includes(s) ? 'var(--primary)' : 'var(--text-muted)',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            + {s}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Added skills chips */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px', minHeight: '40px', padding: '10px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                                {skills.length === 0 ? (
                                    <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No skills added yet.</span>
                                ) : (
                                    skills.map((skill) => (
                                        <span
                                            key={skill}
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                background: 'var(--primary)',
                                                color: '#ffffff',
                                                fontSize: '12px',
                                                fontWeight: 600,
                                                padding: '4px 10px',
                                                borderRadius: 'var(--radius-pill)'
                                            }}
                                        >
                                            {skill}
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveSkill(skill)}
                                                style={{ background: 'transparent', border: 'none', color: '#ffffff', cursor: 'pointer', padding: 0, display: 'flex' }}
                                            >
                                                &times;
                                            </button>
                                        </span>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Languages */}
                        <div style={{ marginTop: '24px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Languages Known
                            </label>
                            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                <input
                                    type="text"
                                    value={langInput}
                                    onChange={(e) => setLangInput(e.target.value)}
                                    placeholder="e.g. English, Hindi, Spanish"
                                    style={{
                                        flex: 1,
                                        height: '42px',
                                        padding: '0 12px',
                                        borderRadius: 'var(--radius-sm)',
                                        border: '1px solid var(--border)',
                                        background: 'var(--surface)'
                                    }}
                                />
                                <Button type="button" variant="secondary" onClick={handleAddLanguage}>
                                    Add
                                </Button>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                {languages.map((lang) => (
                                    <span
                                        key={lang}
                                        style={{
                                            padding: '4px 10px',
                                            background: 'var(--bg-subtle)',
                                            border: '1px solid var(--border)',
                                            borderRadius: 'var(--radius-pill)',
                                            fontSize: '12px',
                                            fontWeight: 500
                                        }}
                                    >
                                        {lang}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* STEP 4: Resume & Links */}
                {currentStep === 4 && (
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                            <div style={{ padding: '8px', background: 'var(--primary-soft)', borderRadius: 'var(--radius-sm)', color: 'var(--primary)' }}>
                                <FileText size={20} />
                            </div>
                            <div>
                                <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Resume & Portfolio Links</h2>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                    A resume is required to apply for internships & jobs on NEXORA.
                                </p>
                            </div>
                        </div>

                        {/* Drag and Drop Resume Uploader */}
                        <div
                            style={{
                                border: '2px dashed var(--primary-border)',
                                background: 'var(--primary-soft)',
                                borderRadius: 'var(--radius-md)',
                                padding: '32px 20px',
                                textAlign: 'center',
                                marginBottom: '24px',
                                cursor: 'pointer'
                            }}
                            onClick={() => document.getElementById('resume-file-input').click()}
                        >
                            <input
                                id="resume-file-input"
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={handleFileUpload}
                                style={{ display: 'none' }}
                            />
                            <div style={{ color: 'var(--primary)', marginBottom: '10px' }}>
                                <UploadCloud size={40} style={{ margin: '0 auto' }} />
                            </div>
                            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>
                                Click to browse or drag & drop your resume
                            </h3>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                Supports PDF, DOC, DOCX up to 5 MB
                            </p>
                        </div>

                        {/* Resume preview / status */}
                        {step4.resumeUrl ? (
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    background: 'var(--bg-subtle)',
                                    border: '1px solid var(--border)',
                                    padding: '14px 18px',
                                    borderRadius: 'var(--radius-md)',
                                    marginBottom: '24px'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <CheckCircle2 size={24} color="var(--success)" />
                                    <div>
                                        <div style={{ fontSize: '14px', fontWeight: 700 }}>{step4.resumeName || 'Resume Attached'}</div>
                                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Ready for instant application</span>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <a
                                        href={step4.resumeUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-ghost btn-sm"
                                        style={{ textDecoration: 'none' }}
                                    >
                                        View
                                    </a>
                                    <button
                                        type="button"
                                        className="btn btn-ghost btn-sm"
                                        style={{ color: 'var(--danger)' }}
                                        onClick={() => setStep4({ ...step4, resumeUrl: '', resumeName: '' })}
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: 'var(--warning-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(180, 83, 9, 0.25)', marginBottom: '24px', fontSize: '13px', color: '#b45309' }}>
                                <AlertTriangle size={15} style={{ flexShrink: 0 }} />
                                <span>Note: A student cannot apply to any job or internship without an active resume.</span>
                            </div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <Input
                                label="GitHub Profile URL"
                                value={step4.githubUrl}
                                onChange={(e) => setStep4({ ...step4, githubUrl: e.target.value })}
                                placeholder="https://github.com/username"
                            />
                            <Input
                                label="LinkedIn Profile URL"
                                value={step4.linkedinUrl}
                                onChange={(e) => setStep4({ ...step4, linkedinUrl: e.target.value })}
                                placeholder="https://linkedin.com/in/username"
                            />
                        </div>

                        <Input
                            label="Portfolio / Personal Website"
                            value={step4.portfolioUrl}
                            onChange={(e) => setStep4({ ...step4, portfolioUrl: e.target.value })}
                            placeholder="https://myportfolio.com"
                        />

                        <div style={{ marginTop: '10px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                About Me / Short Bio
                            </label>
                            <textarea
                                value={step4.bio}
                                onChange={(e) => setStep4({ ...step4, bio: e.target.value })}
                                placeholder="Briefly describe your passion, goals, and strengths in 2-3 sentences..."
                                rows={3}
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
                )}

                {/* STEP 5: Preferences */}
                {currentStep === 5 && (
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                            <div style={{ padding: '8px', background: 'var(--primary-soft)', borderRadius: 'var(--radius-sm)', color: 'var(--primary)' }}>
                                <Compass size={20} />
                            </div>
                            <div>
                                <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Career Preferences</h2>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Help us recommend the best opportunities for you</p>
                            </div>
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>
                                What are you looking for?
                            </label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                                {[
                                    { value: 'internship', label: 'Internships Only' },
                                    { value: 'job', label: 'Full-time Jobs Only' },
                                    { value: 'both', label: 'Both Internships & Jobs' }
                                ].map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setStep5({ ...step5, lookingFor: opt.value })}
                                        style={{
                                            padding: '12px',
                                            borderRadius: 'var(--radius-md)',
                                            border: step5.lookingFor === opt.value ? '2px solid var(--primary)' : '1px solid var(--border)',
                                            background: step5.lookingFor === opt.value ? 'var(--primary-soft)' : 'var(--surface)',
                                            color: step5.lookingFor === opt.value ? 'var(--primary)' : 'var(--text)',
                                            fontWeight: 600,
                                            fontSize: '13px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <Select
                                id="ob-workmode"
                                label="Preferred Work Mode"
                                value={step5.workMode}
                                onChange={(e) => setStep5({ ...step5, workMode: e.target.value })}
                                options={[
                                    { value: 'remote', label: 'Work from home (Remote)' },
                                    { value: 'on-site', label: 'In-office (On-site)' },
                                    { value: 'hybrid', label: 'Hybrid' },
                                    { value: 'any', label: 'Flexible / Any' }
                                ]}
                            />
                            <Input
                                label="Expected Stipend / Salary"
                                value={step5.expectedSalary}
                                onChange={(e) => setStep5({ ...step5, expectedSalary: e.target.value })}
                                placeholder="e.g. ₹20,000/month or ₹6-8 LPA"
                            />
                        </div>

                        <div style={{ marginTop: '14px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>
                                Preferred Categories
                            </label>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {CATEGORY_OPTIONS.map((cat) => {
                                    const selected = step5.categories.includes(cat);
                                    return (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => {
                                                const newCats = selected
                                                    ? step5.categories.filter(c => c !== cat)
                                                    : [...step5.categories, cat];
                                                setStep5({ ...step5, categories: newCats });
                                            }}
                                            style={{
                                                padding: '6px 14px',
                                                borderRadius: 'var(--radius-pill)',
                                                border: selected ? '1px solid var(--primary)' : '1px solid var(--border)',
                                                background: selected ? 'var(--primary-soft)' : 'var(--bg-subtle)',
                                                color: selected ? 'var(--primary)' : 'var(--text-muted)',
                                                fontSize: '12px',
                                                fontWeight: 600,
                                                cursor: 'pointer'
                                            }}
                                        >
                                            {selected ? '✓ ' : '+ '} {cat}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {/* Bottom Action Buttons (Save & Continue / Skip) */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '32px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
                    {currentStep > 1 ? (
                        <Button
                            variant="ghost"
                            onClick={() => setCurrentStep(currentStep - 1)}
                            disabled={loading}
                        >
                            &larr; Previous Step
                        </Button>
                    ) : (
                        <div />
                    )}

                    <div style={{ display: 'flex', gap: '12px' }}>
                        {currentStep < 5 && (
                            <Button
                                variant="secondary"
                                onClick={() => handleSaveStep(true)}
                                disabled={loading}
                            >
                                Skip for now
                            </Button>
                        )}
                        <Button
                            variant="primary"
                            loading={loading}
                            onClick={() => handleSaveStep(false)}
                            icon={currentStep === 5 ? CheckCircle2 : ArrowRight}
                        >
                            {currentStep === 5 ? 'Complete Profile' : 'Save & Continue'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
