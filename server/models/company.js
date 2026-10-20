const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    slug: {
        type: String,
        lowercase: true,
        trim: true
    },

    logo: {
        type: String,
        default: ''
    },

    banner: {
        type: String,
        default: ''
    },

    tagline: {
        type: String,
        default: ''
    },

    about: {
        type: String,
        default: ''
    },

    industry: {
        type: String,
        default: ''
    },

    size: {
        type: String,
        default: '11-50 employees'
    },

    foundedYear: {
        type: Number
    },

    website: {
        type: String,
        default: ''
    },

    headquarters: {
        type: String,
        default: ''
    },

    locations: {
        type: [String],
        default: []
    },

    socialLinks: {
        linkedin: { type: String, default: '' },
        twitter: { type: String, default: '' },
        website: { type: String, default: '' }
    },

    culture: {
        type: String,
        default: ''
    },

    photos: {
        type: [String],
        default: []
    },

    contactEmail: {
        type: String,
        default: ''
    },

    contactPhone: {
        type: String,
        default: ''
    },

    recruiter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

const Company = mongoose.model('Company', companySchema);

module.exports = Company;
