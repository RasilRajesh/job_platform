const dotenv = require('dotenv');
dotenv.config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/user');
const Company = require('./models/company');
const Job = require('./models/job');
const Application = require('./models/application');
const SavedJob = require('./models/savedJob');

const seedData = async () => {
    try {
        if (!process.env.MONGO_URI) {
            console.error("❌ MONGO_URI not found in .env file");
            process.exit(1);
        }

        console.log("Connecting to MongoDB...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connected to MongoDB");

        // Clear existing demo collections
        await User.deleteMany({});
        await Company.deleteMany({});
        await Job.deleteMany({});
        await Application.deleteMany({});
        await SavedJob.deleteMany({});
        console.log("🧹 Cleared existing data");

        const hashedPassword = await bcrypt.hash('Password123', 10);

        // 1. Create Demo Recruiter
        const recruiterUser = await User.create({
            name: 'Sarah Jenkins',
            email: 'recruiter@example.com',
            password: hashedPassword,
            role: 'recruiter',
            phone: '+91 98765 43210',
            designation: 'Head of Talent Acquisition',
            companyName: 'Razorpay'
        });

        // 2. Create Companies
        const razorpay = await Company.create({
            name: 'Razorpay',
            tagline: 'Powering financial operations for growing businesses',
            about: 'Razorpay is India\'s first full-stack financial solutions company. We enable payments, payouts, banking, credit, and payroll for businesses of all sizes.',
            logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
            banner: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&auto=format&fit=crop&q=80',
            industry: 'Fintech & Payments',
            size: '1000+ employees',
            foundedYear: 2014,
            website: 'https://razorpay.com',
            headquarters: 'Bangalore, Karnataka',
            locations: ['Bangalore', 'Mumbai', 'Delhi NCR', 'Remote'],
            socialLinks: {
                linkedin: 'https://linkedin.com/company/razorpay',
                twitter: 'https://twitter.com/razorpay',
                website: 'https://razorpay.com'
            },
            culture: 'High autonomy, customer-first mindset, and fast-paced innovation with industry-leading benefits.',
            recruiter: recruiterUser._id,
            contactEmail: 'careers@razorpay.com',
            contactPhone: '+91 80 4683 9000'
        });

        recruiterUser.company = razorpay._id;
        await recruiterUser.save();

        const swiggy = await Company.create({
            name: 'Swiggy',
            tagline: 'Delivering unmatched convenience across India',
            about: 'Swiggy is India\'s leading on-demand convenience platform, delivering food, grocery, and household essentials in minutes.',
            logo: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=150&auto=format&fit=crop&q=80',
            banner: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&auto=format&fit=crop&q=80',
            industry: 'Consumer Tech & Logistics',
            size: '5000+ employees',
            foundedYear: 2014,
            website: 'https://swiggy.com',
            headquarters: 'Bangalore, Karnataka',
            locations: ['Bangalore', 'Hyderabad', 'Pune'],
            recruiter: recruiterUser._id
        });

        const zomato = await Company.create({
            name: 'Zomato',
            tagline: 'Better food for more people',
            about: 'Zomato connects customers, restaurant partners, and delivery partners to transform food experiences.',
            logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&auto=format&fit=crop&q=80',
            industry: 'FoodTech',
            size: '4000+ employees',
            foundedYear: 2008,
            headquarters: 'Gurugram, Haryana',
            locations: ['Gurugram', 'Delhi NCR', 'Remote'],
            recruiter: recruiterUser._id
        });

        // 3. Create Demo Student
        const studentUser = await User.create({
            name: 'Rahul Sharma',
            email: 'student@example.com',
            password: hashedPassword,
            role: 'jobseeker',
            phone: '+91 91234 56789',
            city: 'Bangalore',
            location: 'Bangalore',
            gender: 'male',
            dateOfBirth: '2002-05-14',
            bio: 'Final-year Computer Science student passionate about full-stack web engineering, React, Node.js, and distributed architectures.',
            skills: ['React.js', 'Node.js', 'JavaScript', 'MongoDB', 'Express.js', 'TypeScript', 'Tailwind CSS', 'Git'],
            languages: ['English', 'Hindi'],
            education: [
                {
                    degree: 'B.Tech in Computer Science',
                    institution: 'National Institute of Technology',
                    stream: 'Computer Engineering',
                    startYear: 2021,
                    endYear: 2025,
                    score: '8.8 CGPA'
                },
                {
                    degree: 'Higher Secondary (12th)',
                    institution: 'Delhi Public School',
                    stream: 'Science (PCM)',
                    startYear: 2019,
                    endYear: 2021,
                    score: '94%'
                }
            ],
            experience: [
                {
                    company: 'InnoTech Labs',
                    position: 'Frontend Web Intern',
                    startDate: new Date('2024-05-01'),
                    endDate: new Date('2024-07-31'),
                    isCurrent: false,
                    description: 'Built interactive dashboard components in React and optimized Lighthouse performance score from 65 to 92.'
                }
            ],
            projects: [
                {
                    title: 'Collaborative Code Editor',
                    description: 'Real-time collaborative code editor with syntax highlighting using WebSockets and Monaco Editor.',
                    link: 'https://github.com/rahul/code-collab'
                }
            ],
            resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            resumeName: 'Rahul_Sharma_Resume.pdf',
            portfolioUrl: 'https://rahulsharma.dev',
            githubUrl: 'https://github.com/rahulsharma-dev',
            linkedinUrl: 'https://linkedin.com/in/rahulsharma-dev',
            preferences: {
                lookingFor: 'both',
                categories: ['Software Development', 'Frontend Development', 'Full Stack Development'],
                locations: ['Bangalore', 'Remote', 'Delhi NCR'],
                workMode: 'remote',
                expectedSalary: '₹25,000/month or ₹8-12 LPA'
            },
            onboardingCompleted: true
        });

        // 4. Create Listings (Internships & Jobs)
        const sampleListings = [
            {
                type: 'internship',
                title: 'Full Stack Web Development Intern',
                category: 'Software Development',
                department: 'Core Engineering',
                openings: 3,
                company: 'Razorpay',
                companyRef: razorpay._id,
                location: 'Bangalore',
                workMode: 'hybrid',
                employmentType: 'internship',
                duration: '6 Months',
                startDate: 'Immediately',
                workingHours: '9:30 AM - 6:30 PM (Mon-Fri)',
                payType: 'fixed',
                salary: {
                    min: 25000,
                    max: 35000,
                    unit: 'per-month',
                    currency: 'INR'
                },
                incentives: 'Performance bonus up to ₹15,000 upon successful completion',
                description: 'We are looking for a driven Full Stack Developer Intern who loves building scalable products that impact millions of businesses every day.',
                responsibilities: '• Build modular frontend UI components using React and TypeScript.\n• Assist in building high-throughput REST APIs and microservices in Node.js.\n• Write clean, testable code and participate in code reviews.\n• Collaborate closely with product managers and designers.',
                eligibility: '• Pre-final or final year B.Tech/B.E/MCA students.\n• Strong foundation in Data Structures, JavaScript, React, and Node.js.\n• Available for a full-time 6-month internship in Bangalore.',
                skills: ['React.js', 'Node.js', 'JavaScript', 'MongoDB', 'REST APIs', 'Git'],
                minEducation: "Bachelor's Degree",
                experience: 'Fresher',
                preferredLanguages: ['English'],
                perks: ['Certificate', 'Letter of recommendation', 'Flexible work hours', '5 days a week', 'Free snacks & beverages', 'Job offer'],
                deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                questions: [
                    { question: 'Why do you want to intern at Razorpay?', required: true },
                    { question: 'Share a link to your best web development project and your contribution in it.', required: true }
                ],
                status: 'active',
                recruiter: recruiterUser._id
            },
            {
                type: 'internship',
                title: 'Frontend React.js Intern (Remote)',
                category: 'Software Development',
                department: 'Product Experience',
                openings: 2,
                company: 'Swiggy',
                companyRef: swiggy._id,
                location: 'Remote',
                workMode: 'remote',
                employmentType: 'internship',
                duration: '3 Months',
                startDate: 'Immediately',
                workingHours: 'Flexible (40 hrs/week)',
                payType: 'fixed',
                salary: {
                    min: 20000,
                    max: 25000,
                    unit: 'per-month',
                    currency: 'INR'
                },
                description: 'Join the consumer experience team to craft slick, delightful, and ultra-fast user interfaces for Swiggy web applications.',
                responsibilities: '• Develop responsive, accessible web pages from Figma designs.\n• Optimize web performance and Core Web Vitals.\n• Implement micro-interactions and smooth UI transitions.',
                eligibility: '• Proficiency in HTML5, CSS3, modern JavaScript (ES6+), and React.js.\n• Passion for sleek UI/UX design and mobile responsiveness.',
                skills: ['React.js', 'HTML/CSS', 'JavaScript', 'Tailwind CSS', 'Redux'],
                minEducation: "Bachelor's Degree",
                experience: 'Fresher',
                perks: ['Certificate', 'Letter of recommendation', 'Flexible work hours', 'Informal dress code'],
                deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
                questions: [
                    { question: 'Are you available for 3 months full-time starting immediately?', required: true }
                ],
                status: 'active',
                recruiter: recruiterUser._id
            },
            {
                type: 'internship',
                title: 'Data Science & Analytics Intern',
                category: 'Data Science',
                department: 'Analytics',
                openings: 1,
                company: 'Zomato',
                companyRef: zomato._id,
                location: 'Gurugram',
                workMode: 'on-site',
                employmentType: 'internship',
                duration: '6 Months',
                startDate: 'Immediately',
                payType: 'fixed',
                salary: {
                    min: 30000,
                    max: 40000,
                    unit: 'per-month',
                    currency: 'INR'
                },
                description: 'Work with millions of food orders, delivery routes, and restaurant ratings to uncover actionable growth insights.',
                responsibilities: '• Build automated dashboards and data extraction pipelines.\n• Analyze user churn and order frequency patterns.\n• Assist senior data scientists with predictive modeling.',
                eligibility: '• Strong proficiency in Python, Pandas, SQL, and data visualization tools (Tableau/PowerBI).',
                skills: ['Python', 'SQL', 'Pandas', 'Data Analysis', 'Machine Learning'],
                minEducation: "Bachelor's Degree",
                experience: 'Fresher',
                perks: ['Certificate', 'Free snacks & beverages', '5 days a week', 'Job offer'],
                deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
                status: 'active',
                recruiter: recruiterUser._id
            },
            {
                type: 'job',
                title: 'Software Development Engineer - Backend (Node.js)',
                category: 'Software Development',
                department: 'Payments Platform',
                openings: 2,
                company: 'Razorpay',
                companyRef: razorpay._id,
                location: 'Bangalore',
                workMode: 'hybrid',
                employmentType: 'full-time',
                duration: '',
                startDate: 'Immediately',
                payType: 'fixed',
                salary: {
                    min: 12,
                    max: 18,
                    unit: 'LPA',
                    currency: 'INR'
                },
                incentives: 'ESOPs + Annual Performance Bonus',
                description: 'We are seeking an experienced Backend Engineer to help scale our payment gateway processing billions of dollars each month.',
                responsibilities: '• Architect resilient, fault-tolerant backend services in Node.js and Go.\n• Ensure high availability (99.99%) and sub-50ms latency for payment APIs.\n• Optimize database queries across MongoDB and Redis clusters.',
                eligibility: '• 1-3 years of backend software development experience.\n• Hands-on experience with Node.js, Express, MongoDB/PostgreSQL, and message queues (Kafka/RabbitMQ).',
                skills: ['Node.js', 'Express.js', 'MongoDB', 'Redis', 'System Design', 'Docker'],
                minEducation: "Bachelor's Degree",
                experience: '1-3 years',
                perks: ['Health insurance', 'Flexible work hours', '5 days a week', 'Free snacks & beverages', 'ESOPs'],
                deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
                questions: [
                    { question: 'What is your current notice period?', required: true },
                    { question: 'Briefly describe your experience handling high-volume backend traffic.', required: true }
                ],
                status: 'active',
                recruiter: recruiterUser._id
            },
            {
                type: 'job',
                title: 'Growth Marketing & Brand Specialist',
                category: 'Marketing',
                department: 'Growth',
                openings: 1,
                company: 'Swiggy',
                companyRef: swiggy._id,
                location: 'Bangalore',
                workMode: 'on-site',
                employmentType: 'full-time',
                payType: 'fixed',
                salary: {
                    min: 8,
                    max: 12,
                    unit: 'LPA',
                    currency: 'INR'
                },
                description: 'Drive high-impact user acquisition and retention campaigns across digital channels.',
                responsibilities: '• Plan and execute multi-channel digital performance marketing campaigns.\n• Analyze CAC, LTV, and conversion funnels to improve ROI.\n• Partner with creative teams to produce viral content.',
                eligibility: '• 1-2 years experience in digital/growth marketing at a consumer internet startup.',
                skills: ['Digital Marketing', 'SEO', 'Google Analytics', 'Growth Hacking', 'Content Strategy'],
                minEducation: "Bachelor's Degree",
                experience: '1-2 years',
                perks: ['Flexible hours', 'Health insurance', '5 days a week'],
                deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                status: 'active',
                recruiter: recruiterUser._id
            },
            {
                type: 'job',
                title: 'UI/UX Product Designer',
                category: 'Design',
                department: 'Design System',
                openings: 1,
                company: 'Zomato',
                companyRef: zomato._id,
                location: 'Gurugram',
                workMode: 'hybrid',
                employmentType: 'full-time',
                payType: 'fixed',
                salary: {
                    min: 10,
                    max: 15,
                    unit: 'LPA',
                    currency: 'INR'
                },
                description: 'Design intuitive, frictionless user flows and interface systems for millions of foodies.',
                responsibilities: '• Create wireframes, user journeys, and pixel-perfect UI prototypes in Figma.\n• Conduct usability testing and user research sessions.\n• Expand and maintain the core design token library.',
                eligibility: '• Demonstrated portfolio showcasing web/mobile product design and typography mastery.',
                skills: ['Figma', 'UI/UX Design', 'Wireframing', 'Prototyping', 'Design Systems'],
                minEducation: "Bachelor's Degree",
                experience: '1-3 years',
                perks: ['Flexible work hours', 'Health insurance', '5 days a week', 'Free snacks & beverages'],
                deadline: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000),
                status: 'active',
                recruiter: recruiterUser._id
            }
        ];

        const createdListings = await Job.insertMany(sampleListings);
        console.log(`✅ Created ${createdListings.length} listings (Internships & Jobs)`);

        // 5. Create Sample Applications for Demo
        const app1 = await Application.create({
            job: createdListings[0]._id, // Full Stack Intern at Razorpay
            applicant: studentUser._id,
            coverLetter: 'I have hands-on experience building full stack MERN web applications with authentication, responsive UIs, and robust REST APIs. I would love to contribute to Razorpay.',
            resume: studentUser.resumeUrl,
            answers: [
                { question: 'Why do you want to intern at Razorpay?', answer: 'Razorpay is the gold standard of fintech infrastructure in India and I want to solve complex real-world engineering problems.' },
                { question: 'Share a link to your best web development project and your contribution in it.', answer: 'https://github.com/rahul/code-collab - I built the collaborative engine and backend sync.' }
            ],
            status: 'shortlisted',
            stage: 'interview',
            notes: [
                { author: 'Sarah Jenkins', text: 'Strong GitHub portfolio and clear understanding of React hooks. Scheduled technical screening.', createdAt: new Date() }
            ],
            stageHistory: [
                { stage: 'applied', changedBy: 'Rahul Sharma', changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
                { stage: 'reviewing', changedBy: 'Sarah Jenkins', changedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
                { stage: 'interview', changedBy: 'Sarah Jenkins', changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) }
            ]
        });

        const app2 = await Application.create({
            job: createdListings[1]._id, // Frontend React Intern at Swiggy
            applicant: studentUser._id,
            coverLetter: 'Passionate frontend developer with eye for detail, clean CSS, and responsive layouts.',
            resume: studentUser.resumeUrl,
            answers: [
                { question: 'Are you available for 3 months full-time starting immediately?', answer: 'Yes, I am available immediately full-time.' }
            ],
            status: 'applied',
            stage: 'applied',
            stageHistory: [
                { stage: 'applied', changedBy: 'Rahul Sharma', changedAt: new Date() }
            ]
        });

        // 6. Create Saved Job Bookmark
        await SavedJob.create({
            user: studentUser._id,
            job: createdListings[3]._id // Backend SDE at Razorpay
        });

        console.log("✅ Seed completed successfully!");
        console.log("-----------------------------------------");
        console.log("Demo Accounts created:");
        console.log("👨‍🎓 Student:   student@example.com   / Password123");
        console.log("💼 Recruiter: recruiter@example.com / Password123");
        console.log("-----------------------------------------");

        process.exit(0);
    } catch (err) {
        console.error("❌ Seed error:", err);
        process.exit(1);
    }
};

seedData();
