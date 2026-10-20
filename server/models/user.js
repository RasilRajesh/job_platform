const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema({
    degree: {
        type: String,
        required: true
    },
    institution: {
        type: String,
        required: true
    },
    stream: {
        type: String
    },
    startYear: {
        type: Number,
        required: true
    },
    endYear: {
        type: Number
    },
    score: {
        type: String
    }
});

const experienceSchema = new mongoose.Schema({
    company: {
        type: String,
        required: true
    },
    position: {
        type: String,
        required: true
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date
    },
    isCurrent: {
        type: Boolean,
        default: false
    },
    description: {
        type: String
    }
});

const projectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    link: {
        type: String
    }
});

const certificationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    issuer: {
        type: String
    },
    issueDate: {
        type: String
    }
});

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ['jobseeker', 'recruiter'],
        default: 'jobseeker'
    },

    phone: {
        type: String
    },

    city: {
        type: String
    },

    location: {
        type: String
    },

    gender: {
        type: String,
        enum: ['male', 'female', 'other', 'prefer_not_to_say', '']
    },

    dateOfBirth: {
        type: String
    },

    bio: {
        type: String
    },

    skills: {
        type: [String],
        default: []
    },

    languages: {
        type: [String],
        default: []
    },

    education: {
        type: [educationSchema],
        default: []
    },

    experience: {
        type: [experienceSchema],
        default: []
    },

    projects: {
        type: [projectSchema],
        default: []
    },

    certifications: {
        type: [certificationSchema],
        default: []
    },

    resumeUrl: {
        type: String
    },

    resumeName: {
        type: String
    },

    profilePicture: {
        type: String
    },

    portfolioUrl: {
        type: String
    },

    githubUrl: {
        type: String
    },

    linkedinUrl: {
        type: String
    },

    preferences: {
        lookingFor: {
            type: String,
            enum: ['internship', 'job', 'both', ''],
            default: 'both'
        },
        categories: {
            type: [String],
            default: []
        },
        locations: {
            type: [String],
            default: []
        },
        workMode: {
            type: String,
            enum: ['remote', 'on-site', 'hybrid', 'any', ''],
            default: 'any'
        },
        expectedSalary: {
            type: String,
            default: ''
        }
    },

    onboardingCompleted: {
        type: Boolean,
        default: false
    },

    // Recruiter specific fields
    designation: {
        type: String
    },

    companyName: {
        type: String
    },

    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company'
    }
}, {
    timestamps: true
});

const User = mongoose.model('User', userSchema);

module.exports = User;
