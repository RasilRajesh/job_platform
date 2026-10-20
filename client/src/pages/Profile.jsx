import { useEffect, useState } from 'react';
import {
    addEducation,
    addExperience,
    deleteEducation,
    deleteExperience,
    getMyProfile,
    getProfileCompletion,
    updateProfile,
    updateResume,
    updateSkills
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Badge from '../components/ui/Badge';
import {
    User, GraduationCap, Briefcase, FileText, Compass,
    CheckCircle2, UploadCloud, Plus, Trash2, Globe, ExternalLink
} from 'lucide-react';

const CATEGORY_OPTIONS = [
    'Software Development', 'Frontend Development', 'Backend Development',
    'Full Stack Development', 'Data Science', 'UI/UX Design',
    'Marketing', 'Human Resources', 'Finance', 'Content Writing'
];

export default function Profile() {
    const { user } = useAuth();
    const isSeeker = user?.role === 'jobseeker';
    const { success, error: toastError } = useToast();

    const [profile, setProfile] = useState(null);
    const [completion, setCompletion] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Form states
    const [basicForm, setBasicForm] = useState({
        name: '',
        email: '',
        phone: '',
        city: '',
        gender: '',
        dateOfBirth: '',
        bio: '',
        profilePicture: ''
    });

    const [socialForm, setSocialForm] = useState({
        portfolioUrl: '',
        githubUrl: '',
        linkedinUrl: ''
    });

    const [prefForm, setPrefForm] = useState({
        lookingFor: 'both',
        categories: [],
        locations: [],
        workMode: 'any',
        expectedSalary: ''
    });

    const [skillInput, setSkillInput] = useState('');
    const [skills, setSkills] = useState([]);

    const [newEdu, setNewEdu] = useState({ degree: '', institution: '', stream: '', startYear: 2022, endYear: 2026, score: '' });
    const [newExp, setNewExp] = useState({ company: '', position: '', startDate: '', endDate: '', isCurrent: false, description: '' });

    const load = async () => {
        setLoading(true);
        try {
            const data = await getMyProfile();
            const p = data.profile;
            setProfile(p);
            setBasicForm({
                name: p.name || '',
                email: p.email || '',
                phone: p.phone || '',
                city: p.city || p.location || '',
                gender: p.gender || '',
                dateOfBirth: p.dateOfBirth || '',
                bio: p.bio || '',
                profilePicture: p.profilePicture || ''
            });
            setSocialForm({
                portfolioUrl: p.portfolioUrl || '',
                githubUrl: p.githubUrl || '',
                linkedinUrl: p.linkedinUrl || ''
            });
            setSkills(p.skills || []);
            if (p.preferences) {
                setPrefForm({
                    lookingFor: p.preferences.lookingFor || 'both',
                    categories: p.preferences.categories || [],
                    locations: p.preferences.locations || [],
                    workMode: p.preferences.workMode || 'any',
                    expectedSalary: p.preferences.expectedSalary || ''
                });
            }
            if (isSeeker) {
                const comp = await getProfileCompletion();
                setCompletion(comp);
            }
        } catch (err) {
            toastError(err.message || 'Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, [isSeeker]);

    const handleSaveBasic = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateProfile({
                ...basicForm,
                ...socialForm,
                preferences: prefForm
            });
            success('Profile updated successfully!');
            const comp = await getProfileCompletion();
            setCompletion(comp);
        } catch (err) {
            toastError(err.message || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const handleAddSkill = async () => {
        const clean = skillInput.trim();
        if (clean && !skills.includes(clean)) {
            const next = [...skills, clean];
            setSkills(next);
            setSkillInput('');
            try {
                await updateSkills(next);
                success(`Added ${clean}`);
                const comp = await getProfileCompletion();
                setCompletion(comp);
            } catch (err) {
                toastError('Failed to save skill');
            }
        }
    };

    const handleRemoveSkill = async (skillToRemove) => {
        const next = skills.filter(s => s !== skillToRemove);
        setSkills(next);
        try {
            await updateSkills(next);
            const comp = await getProfileCompletion();
            setCompletion(comp);
        } catch (err) {
            toastError('Failed to remove skill');
        }
    };

    const handleResumeUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toastError('File size exceeds the 5 MB limit.');
            return;
        }

        const reader = new FileReader();
        reader.onload = async () => {
            try {
                await updateResume(reader.result, file.name);
                setProfile(prev => ({ ...prev, resumeUrl: reader.result, resumeName: file.name }));
                success(`Resume ${file.name} saved!`);
                const comp = await getProfileCompletion();
                setCompletion(comp);
            } catch (err) {
                toastError(err.message || 'Failed to save resume');
            }
        };
        reader.readAsDataURL(file);
    };

    const handleAddEducation = async (e) => {
        e.preventDefault();
        if (!newEdu.degree || !newEdu.institution) {
            toastError('Degree and institution are required');
            return;
        }
        try {
            await addEducation(newEdu);
            success('Education entry added');
            setNewEdu({ degree: '', institution: '', stream: '', startYear: 2022, endYear: 2026, score: '' });
            load();
        } catch (err) {
            toastError(err.message || 'Failed to add education');
        }
    };

    const handleDeleteEdu = async (eduId) => {
        try {
            await deleteEducation(eduId);
            success('Education entry deleted');
            load();
        } catch (err) {
            toastError(err.message || 'Failed to delete education');
        }
    };

    if (loading) return <div className="container section"><Loading message="Loading profile..." /></div>;

    const completionScore = completion?.completion ?? 50;

    return (
        <div className="container" style={{ maxWidth: '860px', margin: '40px auto', padding: '0 16px' }}>
            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text)', marginBottom: '4px' }}>
                    Candidate Profile
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                    Keep your profile updated so top recruiters can reach out with matching offers.
                </p>
            </div>

            {/* Profile Completion Bar (Internshala-Style) */}
            {isSeeker && (
                <div
                    style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '24px',
                        marginBottom: '28px',
                        boxShadow: 'var(--shadow-sm)'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '15px', fontWeight: 800 }}>Profile Strength</span>
                            <Badge variant={completionScore >= 80 ? 'success' : 'primary'} size="sm">
                                {completionScore >= 80 ? 'All Star' : 'In Progress'}
                            </Badge>
                        </div>
                        <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--primary)' }}>
                            {completionScore}%
                        </span>
                    </div>

                    <div style={{ width: '100%', height: '8px', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden', marginBottom: '14px' }}>
                        <div
                            style={{
                                width: `${completionScore}%`,
                                height: '100%',
                                background: completionScore >= 80 ? 'var(--success)' : 'var(--primary)',
                                transition: 'width 0.4s ease'
                            }}
                        />
                    </div>

                    {completion?.missing?.length > 0 && (
                        <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                            <span style={{ fontWeight: 600 }}>Recommended next step:</span> Complete {completion.missing.join(', ')} to boost profile visibility.
                        </div>
                    )}
                </div>
            )}

            {/* SECTION 1: BASIC DETAILS */}
            <form onSubmit={handleSaveBasic} style={{ marginBottom: '28px' }}>
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '28px', boxShadow: 'var(--shadow-sm)' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <User size={20} color="var(--primary)" />
                        <span>Personal Details</span>
                    </h2>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Input
                            label="Full Name"
                            value={basicForm.name}
                            onChange={(e) => setBasicForm({ ...basicForm, name: e.target.value })}
                            required
                        />
                        <Input
                            label="Email Address"
                            type="email"
                            value={basicForm.email}
                            disabled
                            helperText="Email cannot be changed"
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                        <Input
                            label="Phone Number"
                            value={basicForm.phone}
                            onChange={(e) => setBasicForm({ ...basicForm, phone: e.target.value })}
                            placeholder="+91 98765 43210"
                        />
                        <Input
                            label="Current City"
                            value={basicForm.city}
                            onChange={(e) => setBasicForm({ ...basicForm, city: e.target.value })}
                            placeholder="e.g. Bangalore"
                        />
                        <Select
                            label="Gender"
                            value={basicForm.gender}
                            onChange={(e) => setBasicForm({ ...basicForm, gender: e.target.value })}
                            options={[
                                { value: 'male', label: 'Male' },
                                { value: 'female', label: 'Female' },
                                { value: 'other', label: 'Other' },
                                { value: 'prefer_not_to_say', label: 'Prefer not to say' }
                            ]}
                        />
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                            About Me / Bio
                        </label>
                        <textarea
                            rows={3}
                            value={basicForm.bio}
                            onChange={(e) => setBasicForm({ ...basicForm, bio: e.target.value })}
                            placeholder="A short summary of your background, career interests, and skills..."
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--border)',
                                background: 'var(--surface)',
                                fontSize: '14px',
                                outline: 'none'
                            }}
                        />
                    </div>

                    {/* Social links */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Input
                            label="GitHub Profile URL"
                            value={socialForm.githubUrl}
                            onChange={(e) => setSocialForm({ ...socialForm, githubUrl: e.target.value })}
                            placeholder="https://github.com/username"
                            icon={Github}
                        />
                        <Input
                            label="LinkedIn Profile URL"
                            value={socialForm.linkedinUrl}
                            onChange={(e) => setSocialForm({ ...socialForm, linkedinUrl: e.target.value })}
                            placeholder="https://linkedin.com/in/username"
                            icon={Linkedin}
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                        <Button type="submit" variant="primary" loading={saving}>
                            Save Changes
                        </Button>
                    </div>
                </div>
            </form>

            {/* SECTION 2: RESUME UPLOAD */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '28px', marginBottom: '28px', boxShadow: 'var(--shadow-sm)' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileText size={20} color="var(--primary)" />
                    <span>Resume</span>
                </h2>

                {profile?.resumeUrl ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <CheckCircle2 size={24} color="var(--success)" />
                            <div>
                                <div style={{ fontSize: '14px', fontWeight: 700 }}>{profile.resumeName || 'My_Resume.pdf'}</div>
                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Ready for instant applications</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '10px' }}>
                            <a
                                href={profile.resumeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-secondary btn-sm"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
                            >
                                <ExternalLink size={13} />
                                <span>Preview</span>
                            </a>
                            <label
                                htmlFor="profile-resume-replace"
                                className="btn btn-ghost btn-sm"
                                style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                            >
                                Replace File
                            </label>
                            <input
                                id="profile-resume-replace"
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={handleResumeUpload}
                                style={{ display: 'none' }}
                            />
                        </div>
                    </div>
                ) : (
                    <div
                        style={{
                            border: '2px dashed var(--primary-border)',
                            background: 'var(--primary-soft)',
                            borderRadius: 'var(--radius-md)',
                            padding: '30px',
                            textAlign: 'center',
                            cursor: 'pointer'
                        }}
                        onClick={() => document.getElementById('profile-resume-new').click()}
                    >
                        <input
                            id="profile-resume-new"
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={handleResumeUpload}
                            style={{ display: 'none' }}
                        />
                        <UploadCloud size={36} color="var(--primary)" style={{ margin: '0 auto 8px auto' }} />
                        <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--primary)' }}>Upload your Resume</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>PDF, DOC, DOCX up to 5 MB</div>
                    </div>
                )}
            </div>

            {/* SECTION 3: SKILLS */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '28px', marginBottom: '28px', boxShadow: 'var(--shadow-sm)' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>
                    Skills & Competencies
                </h2>

                <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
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
                        placeholder="Type a skill and press Enter"
                        style={{
                            flex: 1,
                            height: '42px',
                            padding: '0 12px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border)',
                            background: 'var(--surface)'
                        }}
                    />
                    <Button type="button" onClick={handleAddSkill}>
                        Add
                    </Button>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {skills.map((skill) => (
                        <span
                            key={skill}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                background: 'var(--primary)',
                                color: '#ffffff',
                                padding: '4px 12px',
                                borderRadius: 'var(--radius-pill)',
                                fontSize: '12px',
                                fontWeight: 600
                            }}
                        >
                            {skill}
                            <button
                                type="button"
                                onClick={() => handleRemoveSkill(skill)}
                                style={{ background: 'transparent', border: 'none', color: '#ffffff', cursor: 'pointer' }}
                            >
                                &times;
                            </button>
                        </span>
                    ))}
                </div>
            </div>

            {/* SECTION 4: EDUCATION */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '28px', marginBottom: '28px', boxShadow: 'var(--shadow-sm)' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <GraduationCap size={20} color="var(--primary)" />
                    <span>Education</span>
                </h2>

                {(profile?.education || []).map((edu) => (
                    <div
                        key={edu._id}
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            background: 'var(--bg-subtle)',
                            padding: '14px 18px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border)',
                            marginBottom: '12px'
                        }}
                    >
                        <div>
                            <div style={{ fontSize: '15px', fontWeight: 700 }}>{edu.degree}</div>
                            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                {edu.institution} • {edu.stream ? `${edu.stream} • ` : ''} {edu.startYear} - {edu.endYear || 'Present'}
                            </div>
                            {edu.score && <div style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600 }}>Score: {edu.score}</div>}
                        </div>
                        <button
                            type="button"
                            onClick={() => handleDeleteEdu(edu._id)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '6px' }}
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                ))}

                <form onSubmit={handleAddEducation} style={{ marginTop: '20px', padding: '16px', border: '1px dashed var(--border)', borderRadius: 'var(--radius-sm)' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px' }}>Add Education</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <Input
                            placeholder="Degree / Course"
                            value={newEdu.degree}
                            onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })}
                            required
                        />
                        <Input
                            placeholder="College / Institute"
                            value={newEdu.institution}
                            onChange={(e) => setNewEdu({ ...newEdu, institution: e.target.value })}
                            required
                        />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                        <Input
                            placeholder="Stream"
                            value={newEdu.stream}
                            onChange={(e) => setNewEdu({ ...newEdu, stream: e.target.value })}
                        />
                        <Input
                            type="number"
                            placeholder="Start Year"
                            value={newEdu.startYear}
                            onChange={(e) => setNewEdu({ ...newEdu, startYear: e.target.value })}
                        />
                        <Input
                            type="number"
                            placeholder="End Year"
                            value={newEdu.endYear}
                            onChange={(e) => setNewEdu({ ...newEdu, endYear: e.target.value })}
                        />
                    </div>
                    <Button type="submit" variant="secondary" size="sm">
                        + Add Education Entry
                    </Button>
                </form>
            </div>
        </div>
    );
}
