const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },

    applicant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    coverLetter: {
        type: String,
        default: ''
    },

    resume: {
        type: String,
        default: ''
    },

    // Candidate answers to recruiter screening questions
    answers: [{
        question: { type: String, required: true },
        answer: { type: String, default: '' }
    }],

    status: {
        type: String,
        enum: ['applied', 'viewed', 'shortlisted', 'rejected', 'hired'],
        default: 'applied'
    },

    stage: {
        type: String,
        enum: ['applied', 'reviewing', 'interview', 'offer', 'rejected'],
        default: 'applied'
    },

    notes: [{
        author: { type: String, required: true },
        text: { type: String, required: true },
        createdAt: { type: Date, default: Date.now }
    }],

    stageHistory: [{
        stage: { type: String, required: true },
        changedBy: { type: String },
        changedAt: { type: Date, default: Date.now }
    }]
}, {
    timestamps: true
});

// Prevent duplicate applications
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;
