const express = require('express');
const router = express.Router();
const authmiddleware = require('../middleware/authmiddleware.js');
const recruiterOnly = require('../middleware/recruiterMiddleware.js');
const {
    createJob,
    getAllJobs,
    getJobById,
    updateJob,
    duplicateJob,
    toggleJobStatus,
    deleteJob,
    getMyListings
} = require('../controllers/jobControllers.js');

// Recruiter specific listings route (must be before /:id)
router.get('/my-listings', authmiddleware, recruiterOnly, getMyListings);

// Public routes
router.get('/', getAllJobs);
router.get('/:id', getJobById);

// Recruiter routes
router.post('/', authmiddleware, recruiterOnly, createJob);
router.put('/:id', authmiddleware, recruiterOnly, updateJob);
router.post('/:id/duplicate', authmiddleware, recruiterOnly, duplicateJob);
router.patch('/:id/status', authmiddleware, recruiterOnly, toggleJobStatus);
router.delete('/:id', authmiddleware, recruiterOnly, deleteJob);

module.exports = router;
