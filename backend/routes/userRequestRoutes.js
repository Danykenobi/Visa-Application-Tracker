// routes/userRequestRoutes.js
const express = require('express');
const { 
    getUserRequests,
    getRequestProgress,
    downloadVisaRequestPDF
} = require('../controllers/userRequestController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all visa requests for the logged-in user
router.get('/requests', protect, getUserRequests);

// Get detailed progress + audit log for one visa request (by visaId)
router.get('/requests/:visaId', protect, getRequestProgress);

// Download visa request as PDF
router.get('/requests/:visaId/pdf', protect, downloadVisaRequestPDF);

module.exports = router;
