const express = require('express');
const router = express.Router();
const {
    getMyCompany,
    updateMyCompany,
    getCompanyById,
    getAllCompanies
} = require('../controllers/companyController.js');
const authmiddleware = require('../middleware/authmiddleware.js');
const recruiterOnly = require('../middleware/recruiterMiddleware.js');

// Public routes
router.get('/', getAllCompanies);
router.get('/:id', getCompanyById);

// Recruiter routes
router.get('/me/profile', authmiddleware, recruiterOnly, getMyCompany);
router.put('/me/profile', authmiddleware, recruiterOnly, updateMyCompany);

module.exports = router;
