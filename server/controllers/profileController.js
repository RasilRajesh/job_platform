const User = require('../models/user.js');
const Job = require('../models/job.js');
const Application = require('../models/application.js');
const mongoose = require('mongoose');

const PUBLIC_PROFILE_FIELDS = '-password';

const formatProfile = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
    city: user.city || user.location || '',
    location: user.location || user.city || '',
    gender: user.gender || '',
    dateOfBirth: user.dateOfBirth || '',
    bio: user.bio || '',
    skills: user.skills || [],
    languages: user.languages || [],
    education: user.education || [],
    experience: user.experience || [],
    projects: user.projects || [],
    certifications: user.certifications || [],
    resumeUrl: user.resumeUrl || '',
    resumeName: user.resumeName || '',
    portfolioUrl: user.portfolioUrl || '',
    githubUrl: user.githubUrl || '',
    linkedinUrl: user.linkedinUrl || '',
    preferences: user.preferences || {
        lookingFor: 'both',
        categories: [],
        locations: [],
        workMode: 'any',
        expectedSalary: ''
    },
    onboardingCompleted: Boolean(user.onboardingCompleted),
    profilePicture: user.profilePicture || ''
});

const calculateCompletion = (user) => {
    const checks = [
        { field: 'Basic Details', weight: 15, filled: Boolean(user.name && user.phone && (user.city || user.location)) },
        { field: 'Education', weight: 20, filled: Array.isArray(user.education) && user.education.length > 0 },
        { field: 'Skills', weight: 15, filled: Array.isArray(user.skills) && user.skills.length > 0 },
        { field: 'Resume', weight: 25, filled: Boolean(user.resumeUrl && user.resumeUrl.trim()) },
        { field: 'Preferences', weight: 15, filled: Boolean(user.preferences && user.preferences.lookingFor) },
        { field: 'Bio & Links', weight: 10, filled: Boolean(user.bio || user.portfolioUrl || user.githubUrl || user.linkedinUrl) }
    ];

    const completion = checks.reduce((total, item) => (
        item.filled ? total + item.weight : total
    ), 0);

    const missing = checks.filter((item) => !item.filled).map((item) => item.field);

    return { completion, missing };
};

const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select(PUBLIC_PROFILE_FIELDS);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(200).json({ profile: formatProfile(user) });
    } catch (error) {
        return res.status(500).json({ message: 'Server error while fetching profile', error: error.message });
    }
};

const updateMyProfile = async (req, res) => {
    try {
        const {
            name,
            phone,
            city,
            location,
            gender,
            dateOfBirth,
            bio,
            skills,
            languages,
            resumeUrl,
            resumeName,
            portfolioUrl,
            githubUrl,
            linkedinUrl,
            preferences,
            profilePicture,
            onboardingCompleted
        } = req.body;

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (name !== undefined) user.name = name.trim();
        if (phone !== undefined) user.phone = phone.trim();
        if (city !== undefined) user.city = city.trim();
        if (location !== undefined) user.location = location.trim();
        if (gender !== undefined) user.gender = gender;
        if (dateOfBirth !== undefined) user.dateOfBirth = dateOfBirth;
        if (bio !== undefined) user.bio = bio.trim();
        if (skills !== undefined && Array.isArray(skills)) user.skills = skills.map(s => s.trim()).filter(Boolean);
        if (languages !== undefined && Array.isArray(languages)) user.languages = languages.map(l => l.trim()).filter(Boolean);
        if (resumeUrl !== undefined) user.resumeUrl = resumeUrl.trim();
        if (resumeName !== undefined) user.resumeName = resumeName.trim();
        if (portfolioUrl !== undefined) user.portfolioUrl = portfolioUrl.trim();
        if (githubUrl !== undefined) user.githubUrl = githubUrl.trim();
        if (linkedinUrl !== undefined) user.linkedinUrl = linkedinUrl.trim();
        if (profilePicture !== undefined) user.profilePicture = profilePicture.trim();
        if (onboardingCompleted !== undefined) user.onboardingCompleted = Boolean(onboardingCompleted);

        if (preferences !== undefined && typeof preferences === 'object') {
            user.preferences = {
                ...user.preferences,
                ...preferences
            };
        }

        await user.save();

        return res.status(200).json({
            message: 'Profile updated successfully',
            profile: formatProfile(user)
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server error while updating profile', error: error.message });
    }
};

// MULTI-STEP ONBOARDING ENDPOINT (Save step by step or complete all)
const saveOnboardingStep = async (req, res) => {
    try {
        const { step, data } = req.body;
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (step === 1) {
            // Basic details
            if (data.name) user.name = data.name.trim();
            if (data.phone) user.phone = data.phone.trim();
            if (data.city) {
                user.city = data.city.trim();
                user.location = data.city.trim();
            }
            if (data.gender) user.gender = data.gender;
            if (data.dateOfBirth) user.dateOfBirth = data.dateOfBirth;
            if (data.profilePicture) user.profilePicture = data.profilePicture;
        } else if (step === 2) {
            // Education
            if (Array.isArray(data.education)) {
                user.education = data.education;
            }
        } else if (step === 3) {
            // Skills & Languages
            if (Array.isArray(data.skills)) user.skills = data.skills;
            if (Array.isArray(data.languages)) user.languages = data.languages;
            if (Array.isArray(data.projects)) user.projects = data.projects;
            if (Array.isArray(data.experience)) user.experience = data.experience;
        } else if (step === 4) {
            // Resume and portfolio
            if (data.resumeUrl) user.resumeUrl = data.resumeUrl;
            if (data.resumeName) user.resumeName = data.resumeName;
            if (data.portfolioUrl) user.portfolioUrl = data.portfolioUrl;
            if (data.githubUrl) user.githubUrl = data.githubUrl;
            if (data.linkedinUrl) user.linkedinUrl = data.linkedinUrl;
            if (data.bio) user.bio = data.bio;
        } else if (step === 5) {
            // Preferences
            if (data.preferences) {
                user.preferences = {
                    ...user.preferences,
                    ...data.preferences
                };
            }
            user.onboardingCompleted = true;
        }

        await user.save();

        return res.status(200).json({
            message: `Step ${step} saved successfully`,
            profile: formatProfile(user)
        });
    } catch (error) {
        console.error("saveOnboardingStep error:", error);
        return res.status(500).json({ message: 'Server error saving onboarding step', error: error.message });
    }
};

const addEducation = async (req, res) => {
    try {
        const { degree, institution, stream, startYear, endYear, score } = req.body;
        if (!degree || !institution || startYear === undefined) {
            return res.status(400).json({ message: 'Please provide degree, institution, and start year' });
        }

        const user = await User.findById(req.user._id);
        user.education.push({
            degree: degree.trim(),
            institution: institution.trim(),
            stream: stream ? stream.trim() : '',
            startYear: Number(startYear),
            endYear: endYear ? Number(endYear) : undefined,
            score: score ? score.trim() : ''
        });

        await user.save();
        return res.status(201).json({ message: 'Education added successfully', education: user.education });
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const updateEducation = async (req, res) => {
    try {
        const { educationId } = req.params;
        const user = await User.findById(req.user._id);
        const item = user.education.id(educationId);
        if (!item) return res.status(404).json({ message: 'Education not found' });

        ['degree', 'institution', 'stream', 'score'].forEach(k => {
            if (req.body[k] !== undefined) item[k] = req.body[k];
        });
        if (req.body.startYear !== undefined) item.startYear = Number(req.body.startYear);
        if (req.body.endYear !== undefined) item.endYear = req.body.endYear ? Number(req.body.endYear) : undefined;

        await user.save();
        return res.status(200).json({ message: 'Education updated', education: user.education });
    } catch (error) {
        return res.status(500).json({ message: 'Server error' });
    }
};

const deleteEducation = async (req, res) => {
    try {
        const { educationId } = req.params;
        const user = await User.findById(req.user._id);
        const item = user.education.id(educationId);
        if (!item) return res.status(404).json({ message: 'Education not found' });

        item.deleteOne();
        await user.save();
        return res.status(200).json({ message: 'Education deleted', education: user.education });
    } catch (error) {
        return res.status(500).json({ message: 'Server error' });
    }
};

const addExperience = async (req, res) => {
    try {
        const { company, position, startDate, endDate, isCurrent, description } = req.body;
        if (!company || !position || !startDate) {
            return res.status(400).json({ message: 'Please provide company, position, and start date' });
        }

        const user = await User.findById(req.user._id);
        user.experience.push({
            company: company.trim(),
            position: position.trim(),
            startDate: new Date(startDate),
            endDate: isCurrent ? undefined : (endDate ? new Date(endDate) : undefined),
            isCurrent: Boolean(isCurrent),
            description: description || ''
        });

        await user.save();
        return res.status(201).json({ message: 'Experience added', experience: user.experience });
    } catch (error) {
        return res.status(500).json({ message: 'Server error' });
    }
};

const updateExperience = async (req, res) => {
    try {
        const { experienceId } = req.params;
        const user = await User.findById(req.user._id);
        const item = user.experience.id(experienceId);
        if (!item) return res.status(404).json({ message: 'Experience not found' });

        if (req.body.company !== undefined) item.company = req.body.company.trim();
        if (req.body.position !== undefined) item.position = req.body.position.trim();
        if (req.body.description !== undefined) item.description = req.body.description;
        if (req.body.startDate !== undefined) item.startDate = new Date(req.body.startDate);
        if (req.body.isCurrent !== undefined) item.isCurrent = Boolean(req.body.isCurrent);
        if (req.body.endDate !== undefined) item.endDate = item.isCurrent ? undefined : new Date(req.body.endDate);

        await user.save();
        return res.status(200).json({ message: 'Experience updated', experience: user.experience });
    } catch (error) {
        return res.status(500).json({ message: 'Server error' });
    }
};

const deleteExperience = async (req, res) => {
    try {
        const { experienceId } = req.params;
        const user = await User.findById(req.user._id);
        const item = user.experience.id(experienceId);
        if (!item) return res.status(404).json({ message: 'Experience not found' });

        item.deleteOne();
        await user.save();
        return res.status(200).json({ message: 'Experience deleted', experience: user.experience });
    } catch (error) {
        return res.status(500).json({ message: 'Server error' });
    }
};

const updateSkills = async (req, res) => {
    try {
        const { skills } = req.body;
        if (!Array.isArray(skills)) return res.status(400).json({ message: 'Skills must be an array' });

        const user = await User.findById(req.user._id);
        user.skills = skills.map(s => s.trim()).filter(Boolean);
        await user.save();

        return res.status(200).json({ message: 'Skills updated', skills: user.skills });
    } catch (error) {
        return res.status(500).json({ message: 'Server error' });
    }
};

const updateResume = async (req, res) => {
    try {
        const { resumeUrl, resumeName } = req.body;
        if (!resumeUrl) return res.status(400).json({ message: 'Resume is required' });

        const user = await User.findById(req.user._id);
        user.resumeUrl = resumeUrl;
        user.resumeName = resumeName || 'Resume.pdf';
        await user.save();

        return res.status(200).json({
            message: 'Resume updated successfully',
            resumeUrl: user.resumeUrl,
            resumeName: user.resumeName
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server error' });
    }
};

const getProfileCompletion = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select(PUBLIC_PROFILE_FIELDS);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const { completion, missing } = calculateCompletion(user);
        return res.status(200).json({ completion, missing });
    } catch (error) {
        return res.status(500).json({ message: 'Server error' });
    }
};

const getJobseekerProfile = async (req, res) => {
    try {
        const { userId } = req.params;
        const jobseeker = await User.findById(userId).select(PUBLIC_PROFILE_FIELDS);
        if (!jobseeker) return res.status(404).json({ message: 'Candidate not found' });

        return res.status(200).json({ profile: formatProfile(jobseeker) });
    } catch (error) {
        return res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getMyProfile,
    updateMyProfile,
    saveOnboardingStep,
    addEducation,
    updateEducation,
    deleteEducation,
    addExperience,
    updateExperience,
    deleteExperience,
    updateSkills,
    updateResume,
    getProfileCompletion,
    getJobseekerProfile
};
