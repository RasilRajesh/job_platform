const Application = require('../models/application.js');
const Job = require('../models/job.js');
const User = require('../models/user.js');
const mongoose = require('mongoose');

const VALID_STATUSES = ['applied', 'viewed', 'shortlisted', 'rejected', 'hired'];
const VALID_STAGES = ['applied', 'reviewing', 'interview', 'offer', 'rejected'];

const mapStatusToStage = (status) => {
    switch (status) {
        case 'viewed': return 'reviewing';
        case 'shortlisted': return 'interview';
        case 'hired': return 'offer';
        case 'rejected': return 'rejected';
        case 'applied':
        default:
            return 'applied';
    }
};

const mapStageToStatus = (stage) => {
    switch (stage) {
        case 'reviewing': return 'viewed';
        case 'interview': return 'shortlisted';
        case 'offer': return 'hired';
        case 'rejected': return 'rejected';
        case 'applied':
        default:
            return 'applied';
    }
};

// APPLY FOR A JOB OR INTERNSHIP
const applyForJob = async (req, res) => {
    try {
        const { jobId } = req.params;
        const { coverLetter = '', resume, answers = [] } = req.body;

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({ message: 'Invalid listing ID format' });
        }

        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        if (job.status === 'closed') {
            return res.status(400).json({ message: 'This listing is closed and no longer accepting applications.' });
        }

        // Check if student has a resume
        const user = await User.findById(req.user._id);
        const resolvedResume = resume || user.resumeUrl;

        if (!resolvedResume || !resolvedResume.trim()) {
            return res.status(400).json({
                message: 'A resume is required to apply. Please upload your resume in your profile or application dialog.'
            });
        }

        // Duplicate application check
        const existingApplication = await Application.findOne({
            job: jobId,
            applicant: req.user._id
        });

        if (existingApplication) {
            return res.status(409).json({ message: 'You have already applied for this position.' });
        }

        const application = await Application.create({
            job: jobId,
            applicant: req.user._id,
            coverLetter: coverLetter.trim(),
            resume: resolvedResume.trim(),
            answers: Array.isArray(answers) ? answers : [],
            status: 'applied',
            stage: 'applied',
            stageHistory: [{
                stage: 'applied',
                changedBy: req.user.name,
                changedAt: new Date()
            }]
        });

        return res.status(201).json({
            message: 'Application submitted successfully!',
            application
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'You have already applied for this position.' });
        }
        console.error("applyForJob error:", error);
        return res.status(500).json({ message: 'Server error while submitting application', error: error.message });
    }
};

// GET MY APPLICATIONS (Job seeker)
const getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({ applicant: req.user._id })
            .populate({
                path: 'job',
                select: 'title company location salary type duration employmentType status',
                populate: { path: 'companyRef', select: 'name logo' }
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: applications.length,
            applications
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server error fetching applications', error: error.message });
    }
};

// GET APPLICATIONS FOR A SPECIFIC JOB (Recruiter)
const getApplicationsForJob = async (req, res) => {
    try {
        const { jobId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({ message: 'Invalid listing ID format' });
        }

        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        if (job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const applications = await Application.find({ job: jobId })
            .populate(
                'applicant',
                'name email phone city location skills education experience resumeUrl resumeName portfolioUrl githubUrl linkedinUrl profilePicture'
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            jobTitle: job.title,
            count: applications.length,
            applications
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server error fetching applicants', error: error.message });
    }
};

// GET ALL APPLICANTS ACROSS ALL JOBS FOR RECRUITER
const getAllRecruiterApplicants = async (req, res) => {
    try {
        const recruiterJobs = await Job.find({ recruiter: req.user._id }).select('_id title type company');
        const jobIds = recruiterJobs.map(j => j._id);

        const { jobId, status } = req.query;
        const filter = { job: { $in: jobIds } };

        if (jobId && mongoose.Types.ObjectId.isValid(jobId)) {
            filter.job = jobId;
        }

        if (status && status !== 'all') {
            filter.status = status;
        }

        const applications = await Application.find(filter)
            .populate('job', 'title type company location salary')
            .populate(
                'applicant',
                'name email phone city location skills education experience resumeUrl resumeName portfolioUrl githubUrl linkedinUrl profilePicture'
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: applications.length,
            applications,
            jobs: recruiterJobs
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server error fetching all applicants', error: error.message });
    }
};

// UPDATE APPLICATION STATUS
const updateApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid application ID format' });
        }

        if (!VALID_STATUSES.includes(status)) {
            return res.status(400).json({ message: `Invalid status. Allowed values: ${VALID_STATUSES.join(', ')}` });
        }

        const application = await Application.findById(id).populate('job');
        if (!application || !application.job) {
            return res.status(404).json({ message: 'Application or listing not found' });
        }

        if (application.job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        application.status = status;
        application.stage = mapStatusToStage(status);

        if (!application.stageHistory) application.stageHistory = [];
        application.stageHistory.push({
            stage: application.stage,
            changedBy: req.user.name || 'Recruiter',
            changedAt: new Date()
        });

        await application.save();

        return res.status(200).json({
            message: `Application status updated to ${status}`,
            application
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server error updating status', error: error.message });
    }
};

// UPDATE APPLICATION STAGE (Pipeline)
const updateApplicationStage = async (req, res) => {
    try {
        const { id } = req.params;
        const { stage } = req.body;

        if (!VALID_STAGES.includes(stage)) {
            return res.status(400).json({ message: `Invalid stage. Allowed: ${VALID_STAGES.join(', ')}` });
        }

        const application = await Application.findById(id).populate('job');
        if (!application || !application.job) {
            return res.status(404).json({ message: 'Application not found' });
        }

        if (application.job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        application.stage = stage;
        application.status = mapStageToStatus(stage);

        if (!application.stageHistory) application.stageHistory = [];
        application.stageHistory.push({
            stage,
            changedBy: req.user.name || 'Recruiter',
            changedAt: new Date()
        });

        await application.save();

        return res.status(200).json({
            message: `Candidate moved to ${stage}`,
            application
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server error updating stage', error: error.message });
    }
};

// ADD RECRUITER NOTE
const addApplicationNote = async (req, res) => {
    try {
        const { id } = req.params;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({ message: 'Note text cannot be empty' });
        }

        const application = await Application.findById(id).populate('job');
        if (!application || application.job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const newNote = {
            author: req.user.name || 'Recruiter',
            text: text.trim(),
            createdAt: new Date()
        };

        if (!application.notes) application.notes = [];
        application.notes.push(newNote);
        await application.save();

        return res.status(201).json({ message: 'Note added', notes: application.notes });
    } catch (error) {
        return res.status(500).json({ message: 'Server error adding note' });
    }
};

// DELETE RECRUITER NOTE
const deleteApplicationNote = async (req, res) => {
    try {
        const { id, noteId } = req.params;
        const application = await Application.findById(id).populate('job');
        if (!application || application.job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        application.notes = (application.notes || []).filter(n => n._id.toString() !== noteId);
        await application.save();

        return res.status(200).json({ message: 'Note deleted', notes: application.notes });
    } catch (error) {
        return res.status(500).json({ message: 'Server error deleting note' });
    }
};

module.exports = {
    applyForJob,
    getMyApplications,
    getApplicationsForJob,
    getAllRecruiterApplicants,
    updateApplicationStatus,
    updateApplicationStage,
    addApplicationNote,
    deleteApplicationNote
};
