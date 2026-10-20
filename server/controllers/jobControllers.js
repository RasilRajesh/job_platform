const Job = require('../models/job.js');
const SavedJob = require('../models/savedJob.js');
const Company = require('../models/company.js');
const mongoose = require('mongoose');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// CREATE JOB OR INTERNSHIP
const createJob = async (req, res) => {
    try {
        const {
            type = 'job',
            title,
            category = 'Software Development',
            department,
            openings = 1,
            company,
            location,
            workMode = 'on-site',
            employmentType = 'full-time',
            duration,
            startDate = 'Immediately',
            workingHours,
            payType = 'fixed',
            salary,
            incentives,
            description,
            responsibilities,
            eligibility,
            skills = [],
            minEducation,
            experience,
            preferredLanguages = [],
            perks = [],
            deadline,
            questions = [],
            showContactEmail = true,
            status = 'active'
        } = req.body;

        if (!title || !description || !company || !location) {
            return res.status(400).json({
                message: 'Please provide title, description, company, and location'
            });
        }

        // Parse salary structure safely
        let normalizedSalary = {
            min: 0,
            max: 0,
            unit: 'per-month',
            currency: 'INR'
        };

        if (typeof salary === 'object' && salary !== null) {
            normalizedSalary.min = Number(salary.min) || 0;
            normalizedSalary.max = Number(salary.max) || normalizedSalary.min;
            normalizedSalary.unit = salary.unit || 'per-month';
            normalizedSalary.currency = salary.currency || 'INR';
        } else if (typeof salary === 'number') {
            normalizedSalary.min = salary;
            normalizedSalary.max = salary;
        }

        // Link company document if available
        const companyDoc = await Company.findOne({
            $or: [
                { recruiter: req.user._id },
                { name: { $regex: new RegExp(`^${company.trim()}$`, 'i') } }
            ]
        });

        const newListing = await Job.create({
            type: type === 'internship' ? 'internship' : 'job',
            title: title.trim(),
            category: category.trim(),
            department: department ? department.trim() : '',
            openings: Number(openings) || 1,
            company: company.trim(),
            companyRef: companyDoc ? companyDoc._id : undefined,
            location: location.trim(),
            workMode,
            employmentType,
            duration: duration ? duration.trim() : '',
            startDate: startDate ? startDate.trim() : 'Immediately',
            workingHours: workingHours ? workingHours.trim() : '',
            payType,
            salary: normalizedSalary,
            incentives: incentives ? incentives.trim() : '',
            description,
            responsibilities: responsibilities || '',
            eligibility: eligibility || '',
            skills: Array.isArray(skills) ? skills.map(s => s.trim()).filter(Boolean) : [],
            minEducation: minEducation || "Bachelor's Degree",
            experience: experience || 'Fresher',
            preferredLanguages: Array.isArray(preferredLanguages) ? preferredLanguages : [],
            perks: Array.isArray(perks) ? perks : [],
            deadline: deadline ? new Date(deadline) : undefined,
            questions: Array.isArray(questions) ? questions : [],
            showContactEmail: Boolean(showContactEmail),
            status: status === 'draft' ? 'draft' : 'active',
            recruiter: req.user._id
        });

        return res.status(201).json({
            message: `${type === 'internship' ? 'Internship' : 'Job'} created successfully`,
            job: newListing
        });
    } catch (error) {
        console.error("createJob error:", error);
        return res.status(500).json({
            message: 'Server error while creating listing',
            error: error.message
        });
    }
};

// GET ALL LISTINGS with rich Internshala filters
const getAllJobs = async (req, res) => {
    try {
        const {
            search,
            q,
            type, // 'job' or 'internship'
            category,
            location,
            workMode,
            remote,
            employmentType,
            minSalary,
            maxSalary,
            skills,
            duration,
            sort = 'latest',
            page = 1,
            limit = 12
        } = req.query;

        const searchTerm = search || q;
        const query = { status: 'active' };

        // Type filter (Job vs Internship)
        if (type && ['job', 'internship'].includes(type.toLowerCase())) {
            query.type = type.toLowerCase();
        }

        // Category filter
        if (category && category !== 'All' && category.trim()) {
            query.category = { $regex: new RegExp(escapeRegex(category.trim()), 'i') };
        }

        // Work Mode filter
        if (workMode && ['on-site', 'remote', 'hybrid'].includes(workMode.toLowerCase())) {
            query.workMode = workMode.toLowerCase();
        }

        // Remote toggle
        if (remote === 'true' || remote === true) {
            query.$or = [
                { workMode: 'remote' },
                { location: { $regex: /remote|work from home/i } }
            ];
        }

        // Employment Type filter
        if (employmentType && employmentType !== 'all') {
            query.employmentType = employmentType;
        }

        // Location filter
        if (location && location.trim() && location.toLowerCase() !== 'all') {
            const locRegex = { $regex: escapeRegex(location.trim()), $options: 'i' };
            if (query.$or) {
                query.$and = [{ $or: query.$or }, { location: locRegex }];
                delete query.$or;
            } else {
                query.location = locRegex;
            }
        }

        // Duration filter for internships
        if (duration && duration.trim()) {
            query.duration = { $regex: escapeRegex(duration.trim()), $options: 'i' };
        }

        // Search across title, description, company, location, skills
        if (searchTerm && searchTerm.trim()) {
            const searchRegex = { $regex: escapeRegex(searchTerm.trim()), $options: 'i' };
            const searchOr = [
                { title: searchRegex },
                { company: searchRegex },
                { location: searchRegex },
                { description: searchRegex },
                { category: searchRegex },
                { skills: searchRegex }
            ];

            if (query.$and) {
                query.$and.push({ $or: searchOr });
            } else if (query.$or) {
                query.$and = [{ $or: query.$or }, { $or: searchOr }];
                delete query.$or;
            } else {
                query.$or = searchOr;
            }
        }

        // Skills filter
        if (skills && skills.trim()) {
            const skillsArr = skills.split(',').map(s => s.trim()).filter(Boolean);
            if (skillsArr.length > 0) {
                query.skills = { $in: skillsArr.map(s => new RegExp(escapeRegex(s), 'i')) };
            }
        }

        // Salary range filter
        if (minSalary !== undefined || maxSalary !== undefined) {
            const min = Number(minSalary) || 0;
            const max = Number(maxSalary) || Infinity;
            query['salary.min'] = { $gte: min };
            if (max !== Infinity) {
                query['salary.max'] = { $lte: max };
            }
        }

        // Sorting
        let sortOption = { createdAt: -1 };
        switch (sort) {
            case 'oldest':
                sortOption = { createdAt: 1 };
                break;
            case 'salary-high':
                sortOption = { 'salary.max': -1, 'salary.min': -1 };
                break;
            case 'salary-low':
                sortOption = { 'salary.min': 1 };
                break;
            case 'relevance':
            case 'latest':
            default:
                sortOption = { createdAt: -1 };
                break;
        }

        const currentPage = Math.max(1, parseInt(page, 10) || 1);
        const pageLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
        const skip = (currentPage - 1) * pageLimit;

        const totalJobs = await Job.countDocuments(query);
        const totalPages = Math.ceil(totalJobs / pageLimit) || 0;

        const jobs = await Job.find(query)
            .populate('recruiter', 'name email')
            .populate('companyRef', 'name logo website industry')
            .sort(sortOption)
            .skip(skip)
            .limit(pageLimit);

        return res.status(200).json({
            jobs,
            pagination: {
                currentPage,
                totalPages,
                totalJobs,
                hasNextPage: currentPage < totalPages,
                hasPreviousPage: currentPage > 1
            }
        });
    } catch (error) {
        console.error("getAllJobs error:", error);
        return res.status(500).json({
            message: 'Server error while fetching listings',
            error: error.message
        });
    }
};

// GET SINGLE LISTING BY ID
const getJobById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid listing ID format' });
        }

        const job = await Job.findById(id)
            .populate('recruiter', 'name email')
            .populate('companyRef');

        if (!job) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        // Fetch similar listings in same category
        const similarJobs = await Job.find({
            _id: { $ne: job._id },
            category: job.category,
            status: 'active'
        })
            .limit(4)
            .sort({ createdAt: -1 });

        return res.status(200).json({ job, similarJobs });
    } catch (error) {
        return res.status(500).json({
            message: 'Server error while fetching listing',
            error: error.message
        });
    }
};

// UPDATE LISTING
const updateJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid listing ID format' });
        }

        const job = await Job.findById(id);

        if (!job) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        if (job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Access denied. You can only update your own listings.' });
        }

        const fields = [
            'type', 'title', 'category', 'department', 'openings', 'company', 'location',
            'workMode', 'employmentType', 'duration', 'startDate', 'workingHours', 'payType',
            'incentives', 'description', 'responsibilities', 'eligibility', 'skills',
            'minEducation', 'experience', 'preferredLanguages', 'perks', 'deadline',
            'questions', 'showContactEmail', 'status'
        ];

        fields.forEach(field => {
            if (req.body[field] !== undefined) {
                job[field] = req.body[field];
            }
        });

        if (req.body.salary !== undefined) {
            if (typeof req.body.salary === 'object' && req.body.salary !== null) {
                job.salary = {
                    min: Number(req.body.salary.min) || 0,
                    max: Number(req.body.salary.max) || Number(req.body.salary.min) || 0,
                    unit: req.body.salary.unit || 'per-month',
                    currency: req.body.salary.currency || 'INR'
                };
            } else if (typeof req.body.salary === 'number') {
                job.salary = {
                    min: req.body.salary,
                    max: req.body.salary,
                    unit: 'per-month',
                    currency: 'INR'
                };
            }
        }

        await job.save();

        return res.status(200).json({
            message: 'Listing updated successfully',
            job
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Server error while updating listing',
            error: error.message
        });
    }
};

// DUPLICATE LISTING
const duplicateJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid listing ID format' });
        }

        const original = await Job.findById(id);
        if (!original) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        if (original.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const duplicatedData = original.toObject();
        delete duplicatedData._id;
        delete duplicatedData.createdAt;
        delete duplicatedData.updatedAt;
        duplicatedData.title = `${duplicatedData.title} (Copy)`;
        duplicatedData.status = 'draft';

        const newJob = await Job.create(duplicatedData);

        return res.status(201).json({
            message: 'Listing duplicated as draft',
            job: newJob
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server error while duplicating listing' });
    }
};

// TOGGLE STATUS (Active <-> Closed)
const toggleJobStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const job = await Job.findById(id);
        if (!job) return res.status(404).json({ message: 'Listing not found' });

        if (job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        job.status = status || (job.status === 'active' ? 'closed' : 'active');
        await job.save();

        return res.status(200).json({
            message: `Listing status changed to ${job.status}`,
            job
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server error toggling status' });
    }
};

// DELETE LISTING
const deleteJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid listing ID format' });
        }

        const job = await Job.findById(id);

        if (!job) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        if (job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Access denied. You can only delete your own listings.' });
        }

        await SavedJob.deleteMany({ job: id });
        await Job.findByIdAndDelete(id);

        return res.status(200).json({ message: 'Listing deleted successfully' });
    } catch (error) {
        return res.status(500).json({
            message: 'Server error while deleting listing',
            error: error.message
        });
    }
};

// GET RECRUITER'S OWN LISTINGS
const getMyListings = async (req, res) => {
    try {
        const Application = require('../models/application.js');
        const jobs = await Job.find({ recruiter: req.user._id }).sort({ createdAt: -1 });

        // Augment with applicant count per job
        const jobsWithCounts = await Promise.all(
            jobs.map(async (job) => {
                const applicantsCount = await Application.countDocuments({ job: job._id });
                return {
                    ...job.toObject(),
                    applicantsCount
                };
            })
        );

        return res.status(200).json({ jobs: jobsWithCounts });
    } catch (error) {
        return res.status(500).json({ message: 'Server error fetching your listings' });
    }
};

module.exports = {
    createJob,
    getAllJobs,
    getJobById,
    updateJob,
    duplicateJob,
    toggleJobStatus,
    deleteJob,
    getMyListings
};
