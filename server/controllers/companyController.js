const Company = require('../models/company.js');
const Job = require('../models/job.js');
const User = require('../models/user.js');
const mongoose = require('mongoose');

// Recruiter gets their own company
const getMyCompany = async (req, res) => {
    try {
        let company = await Company.findOne({ recruiter: req.user._id });

        if (!company) {
            // Auto-create blank or draft company for recruiter
            company = await Company.create({
                name: req.user.companyName || 'My Company',
                recruiter: req.user._id,
                contactEmail: req.user.email,
                contactPhone: req.user.phone || ''
            });

            await User.findByIdAndUpdate(req.user._id, { company: company._id });
        }

        return res.status(200).json({ company });
    } catch (error) {
        console.error("getMyCompany error:", error);
        return res.status(500).json({ message: "Server error while fetching company", error: error.message });
    }
};

// Recruiter updates their company
const updateMyCompany = async (req, res) => {
    try {
        const {
            name,
            tagline,
            about,
            logo,
            banner,
            industry,
            size,
            foundedYear,
            website,
            headquarters,
            locations,
            socialLinks,
            culture,
            photos,
            contactEmail,
            contactPhone
        } = req.body;

        let company = await Company.findOne({ recruiter: req.user._id });

        if (!company) {
            company = new Company({
                recruiter: req.user._id,
                name: name || 'My Company'
            });
        }

        if (name !== undefined) company.name = name.trim();
        if (tagline !== undefined) company.tagline = tagline.trim();
        if (about !== undefined) company.about = about.trim();
        if (logo !== undefined) company.logo = logo.trim();
        if (banner !== undefined) company.banner = banner.trim();
        if (industry !== undefined) company.industry = industry.trim();
        if (size !== undefined) company.size = size;
        if (foundedYear !== undefined) company.foundedYear = Number(foundedYear) || undefined;
        if (website !== undefined) company.website = website.trim();
        if (headquarters !== undefined) company.headquarters = headquarters.trim();
        if (locations !== undefined) company.locations = Array.isArray(locations) ? locations : [];
        if (socialLinks !== undefined) company.socialLinks = { ...company.socialLinks, ...socialLinks };
        if (culture !== undefined) company.culture = culture.trim();
        if (photos !== undefined) company.photos = Array.isArray(photos) ? photos : [];
        if (contactEmail !== undefined) company.contactEmail = contactEmail.trim();
        if (contactPhone !== undefined) company.contactPhone = contactPhone.trim();

        // Also update company name in User profile
        if (name) {
            await User.findByIdAndUpdate(req.user._id, { companyName: name.trim(), company: company._id });
        }

        await company.save();

        return res.status(200).json({
            message: "Company profile updated successfully",
            company
        });
    } catch (error) {
        console.error("updateMyCompany error:", error);
        return res.status(500).json({ message: "Server error while updating company", error: error.message });
    }
};

// Public gets company by ID or name
const getCompanyById = async (req, res) => {
    try {
        const { id } = req.params;

        let company;
        if (mongoose.Types.ObjectId.isValid(id)) {
            company = await Company.findById(id).populate('recruiter', 'name email');
        } else {
            company = await Company.findOne({ name: { $regex: new RegExp(`^${id}$`, 'i') } });
        }

        if (!company) {
            return res.status(404).json({ message: "Company not found" });
        }

        // Fetch company open listings
        const jobs = await Job.find({
            $or: [
                { companyRef: company._id },
                { company: company.name }
            ],
            status: 'active'
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            company,
            jobsCount: jobs.length,
            jobs
        });
    } catch (error) {
        console.error("getCompanyById error:", error);
        return res.status(500).json({ message: "Server error while fetching company profile" });
    }
};

// Public list of all companies
const getAllCompanies = async (req, res) => {
    try {
        const companies = await Company.find()
            .select('name logo industry headquarters size about website')
            .limit(30)
            .sort({ createdAt: -1 });

        return res.status(200).json({ companies });
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    getMyCompany,
    updateMyCompany,
    getCompanyById,
    getAllCompanies
};
