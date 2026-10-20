const dotenv = require('dotenv');
dotenv.config();
const mongoose = require('mongoose');

const Job = require('./models/job');
const Application = require('./models/application');
const SavedJob = require('./models/savedJob');
const Company = require('./models/company');

const clearMockJobs = async () => {
    try {
        if (!process.env.MONGO_URI) {
            console.error('❌ MONGO_URI not found in .env');
            process.exit(1);
        }

        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Delete all temporary listings
        const deletedJobs = await Job.deleteMany({});
        const deletedApps = await Application.deleteMany({});
        const deletedSaved = await SavedJob.deleteMany({});

        // Remove any mock photo URLs from companies
        await Company.updateMany({}, { $unset: { logo: '', banner: '' } });

        console.log(`🧹 Removed ${deletedJobs.deletedCount} temporary jobs/internships`);
        console.log(`🧹 Removed ${deletedApps.deletedCount} temporary applications`);
        console.log(`🧹 Removed ${deletedSaved.deletedCount} saved bookmarks`);
        console.log('✅ Database is now clean! You can post your own jobs now.');

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error clearing jobs:', error.message);
        process.exit(1);
    }
};

clearMockJobs();
