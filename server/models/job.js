const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['job', 'internship'],
        default: 'job'
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        default: 'Software Development'
    },

    department: {
        type: String,
        default: ''
    },

    openings: {
        type: Number,
        default: 1,
        min: 1
    },

    company: {
        type: String,
        required: true,
        trim: true
    },

    companyRef: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company'
    },

    location: {
        type: String,
        required: true,
        trim: true
    },

    workMode: {
        type: String,
        enum: ['on-site', 'remote', 'hybrid'],
        default: 'on-site'
    },

    employmentType: {
        type: String,
        enum: ['full-time', 'part-time', 'contract', 'internship'],
        default: 'full-time'
    },

    // Duration for internships (e.g. '3 Months', '6 Months')
    duration: {
        type: String,
        default: ''
    },

    startDate: {
        type: String,
        default: 'Immediately'
    },

    workingHours: {
        type: String,
        default: 'Standard (9:30 AM - 6:30 PM)'
    },

    payType: {
        type: String,
        enum: ['fixed', 'negotiable', 'performance-based', 'unpaid'],
        default: 'fixed'
    },

    // Salary object with structured units required by user prompt:
    // LPA, per-month, per-year, per-week, thousands-month
    salary: {
        min: {
            type: Number,
            default: 0
        },
        max: {
            type: Number,
            default: 0
        },
        unit: {
            type: String,
            enum: ['LPA', 'per-month', 'per-year', 'per-week', 'thousands-month'],
            default: 'per-month'
        },
        currency: {
            type: String,
            default: 'INR'
        }
    },

    incentives: {
        type: String,
        default: ''
    },

    description: {
        type: String,
        required: true
    },

    responsibilities: {
        type: String,
        default: ''
    },

    eligibility: {
        type: String,
        default: ''
    },

    skills: {
        type: [String],
        required: true,
        default: []
    },

    minEducation: {
        type: String,
        default: "Bachelor's Degree"
    },

    experience: {
        type: String,
        default: 'Fresher'
    },

    preferredLanguages: {
        type: [String],
        default: []
    },

    // Perks checkboxes e.g. Certificate, Letter of recommendation, Flexible hours, 5-day week, etc.
    perks: {
        type: [String],
        default: []
    },

    deadline: {
        type: Date
    },

    // Custom screening questions added by recruiter
    questions: [{
        question: { type: String, required: true },
        required: { type: Boolean, default: false }
    }],

    showContactEmail: {
        type: Boolean,
        default: true
    },

    status: {
        type: String,
        enum: ['active', 'draft', 'closed'],
        default: 'active'
    },

    recruiter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Index for search optimization
jobSchema.index({ title: 'text', description: 'text', company: 'text', location: 'text' });

const Job = mongoose.model('Job', jobSchema);

module.exports = Job;
