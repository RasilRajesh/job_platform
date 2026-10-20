import { useState, useEffect, useMemo } from 'react';
import { getMyCompany, updateMyCompany } from '../services/api';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { Building2, Save, ExternalLink, Globe, MapPin, Mail, Phone, Image as ImageIcon } from 'lucide-react';

const SIZES = [
    '1-10 employees',
    '11-50 employees',
    '51-200 employees',
    '201-500 employees',
    '500+ employees'
];

export default function CompanyProfile() {
    const { success, error: toastError } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        name: '',
        tagline: '',
        about: '',
        logo: '',
        banner: '',
        industry: '',
        size: '11-50 employees',
        foundedYear: '',
        website: '',
        headquarters: '',
        locations: '',
        socialLinks: {
            linkedin: '',
            twitter: '',
            website: ''
        },
        culture: '',
        contactEmail: '',
        contactPhone: ''
    });

    useEffect(() => {
        const fetchCompany = async () => {
            try {
                const res = await getMyCompany();
                if (res.company) {
                    const c = res.company;
                    setForm({
                        name: c.name || '',
                        tagline: c.tagline || '',
                        about: c.about || '',
                        logo: c.logo || '',
                        banner: c.banner || '',
                        industry: c.industry || '',
                        size: c.size || '11-50 employees',
                        foundedYear: c.foundedYear || '',
                        website: c.website || '',
                        headquarters: c.headquarters || '',
                        locations: Array.isArray(c.locations) ? c.locations.join(', ') : '',
                        socialLinks: {
                            linkedin: c.socialLinks?.linkedin || '',
                            twitter: c.socialLinks?.twitter || '',
                            website: c.socialLinks?.website || ''
                        },
                        culture: c.culture || '',
                        contactEmail: c.contactEmail || '',
                        contactPhone: c.contactPhone || ''
                    });
                }
            } catch (err) {
                toastError(err.message || 'Failed to load company profile');
            } finally {
                setLoading(false);
            }
        };

        fetchCompany();
    }, []);

    // Calculate company profile completion
    const completionScore = useMemo(() => {
        const checks = [
            Boolean(form.name.trim()),
            Boolean(form.logo.trim()),
            Boolean(form.about.trim()),
            Boolean(form.industry.trim()),
            Boolean(form.website.trim()),
            Boolean(form.headquarters.trim()),
            Boolean(form.culture.trim()),
            Boolean(form.banner.trim())
        ];
        const filled = checks.filter(Boolean).length;
        return Math.round((filled / checks.length) * 100);
    }, [form]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                locations: form.locations.split(',').map(l => l.trim()).filter(Boolean)
            };
            await updateMyCompany(payload);
            success('Company profile updated successfully!');
        } catch (err) {
            toastError(err.message || 'Failed to update company profile');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="container" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ color: 'var(--text-muted)' }}>Loading company profile...</p>
            </div>
        );
    }

    return (
        <div className="container" style={{ maxWidth: '840px', margin: '40px auto', padding: '0 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text)', marginBottom: '4px' }}>
                        Company Profile
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                        Build a rich company brand to attract top student applicants.
                    </p>
                </div>

                {/* Profile Completion Indicator */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', padding: '8px 16px', borderRadius: 'var(--radius-pill)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Completion:</div>
                    <div style={{ width: '80px', height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${completionScore}%`, height: '100%', background: 'var(--primary)' }} />
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--primary)' }}>{completionScore}%</div>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                {/* Visual Branding Card */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
                    <h2 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '16px' }}>Visual Branding</h2>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Input
                            label="Company Logo URL"
                            value={form.logo}
                            onChange={(e) => setForm({ ...form, logo: e.target.value })}
                            placeholder="https://example.com/logo.png"
                            icon={ImageIcon}
                        />
                        <Input
                            label="Cover Banner URL"
                            value={form.banner}
                            onChange={(e) => setForm({ ...form, banner: e.target.value })}
                            placeholder="https://example.com/banner.jpg"
                            icon={ImageIcon}
                        />
                    </div>

                    {form.logo && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '10px' }}>
                            <img
                                src={form.logo}
                                alt="Logo Preview"
                                style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-sm)', objectFit: 'contain', border: '1px solid var(--border)' }}
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Logo preview</span>
                        </div>
                    )}
                </div>

                {/* Company Basics */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
                    <h2 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '16px' }}>Overview & Details</h2>

                    <Input
                        label="Company Name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                    />

                    <Input
                        label="Tagline / One-liner"
                        value={form.tagline}
                        onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                        placeholder="e.g. Revolutionizing payments for modern enterprises"
                    />

                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                            About the Company
                        </label>
                        <textarea
                            rows={4}
                            value={form.about}
                            onChange={(e) => setForm({ ...form, about: e.target.value })}
                            placeholder="Describe your company history, products, and vision..."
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

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Input
                            label="Industry"
                            value={form.industry}
                            onChange={(e) => setForm({ ...form, industry: e.target.value })}
                            placeholder="e.g. Fintech, Healthcare, E-Commerce"
                        />
                        <Select
                            label="Company Size"
                            value={form.size}
                            onChange={(e) => setForm({ ...form, size: e.target.value })}
                            options={SIZES}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Input
                            label="Founded Year"
                            type="number"
                            value={form.foundedYear}
                            onChange={(e) => setForm({ ...form, foundedYear: e.target.value })}
                            placeholder="e.g. 2018"
                        />
                        <Input
                            label="Website URL"
                            value={form.website}
                            onChange={(e) => setForm({ ...form, website: e.target.value })}
                            placeholder="https://company.com"
                            icon={Globe}
                        />
                    </div>
                </div>

                {/* Locations & Contact */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
                    <h2 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '16px' }}>Headquarters & Locations</h2>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Input
                            label="Headquarters City"
                            value={form.headquarters}
                            onChange={(e) => setForm({ ...form, headquarters: e.target.value })}
                            placeholder="e.g. Bangalore, Karnataka"
                            icon={MapPin}
                        />
                        <Input
                            label="Other Office Locations (comma-separated)"
                            value={form.locations}
                            onChange={(e) => setForm({ ...form, locations: e.target.value })}
                            placeholder="e.g. Mumbai, Delhi, Remote"
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Input
                            label="Recruitment Contact Email"
                            type="email"
                            value={form.contactEmail}
                            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                            placeholder="careers@company.com"
                            icon={Mail}
                        />
                        <Input
                            label="Contact Phone"
                            value={form.contactPhone}
                            onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                            placeholder="+91 80 1234 5678"
                            icon={Phone}
                        />
                    </div>
                </div>

                {/* Culture & Perks */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '28px', boxShadow: 'var(--shadow-sm)' }}>
                    <h2 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '16px' }}>Work Culture & Values</h2>
                    <textarea
                        rows={3}
                        value={form.culture}
                        onChange={(e) => setForm({ ...form, culture: e.target.value })}
                        placeholder="What is it like working at your company? Mention leadership values, work-life balance, and learning opportunities..."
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

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <Button
                        type="submit"
                        variant="primary"
                        loading={saving}
                        icon={Save}
                        style={{ padding: '12px 32px', fontWeight: 700 }}
                    >
                        Save Company Profile
                    </Button>
                </div>
            </form>
        </div>
    );
}
