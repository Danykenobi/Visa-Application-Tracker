// routes/adminRoutes.js
const express = require('express');
const {
    registerAdmin,  
    loginAdmin,
    getAdmin,
    getAllAdmins,
    deleteAdmin,
    getAuditLogs,
    updateApprovalStage,
    approveDocument,
    openVisaRequest,
    getAllVisaRequestsAdmin,
    downloadVisaRequestPDFAdmin,
    bulkDeleteApproved,
    bulkDeleteRejected,
    bulkDeleteCompleted,
} = require('../controllers/adminController');
const { protect } = require('../middleware/adminAuthMiddleware');
const router = express.Router();

router.post('/register', registerAdmin);
router.post('/login', loginAdmin);
router.get('/getAdmin', protect, getAdmin);
router.get('/all', protect, getAllAdmins);
router.delete('/:adminId', protect, deleteAdmin);
router.get('/audit/:adminName', protect, getAuditLogs);
router.patch('/visa/:visaId/status', protect, updateApprovalStage);
router.patch('/visa/:visaId/document/:docType', protect, approveDocument);
router.patch('/visa/:visaId/open', protect, openVisaRequest);
router.get('/visa', protect, getAllVisaRequestsAdmin);
router.get('/visa/:visaId/pdf', protect, downloadVisaRequestPDFAdmin);
router.delete('/visa/bulk/approved', protect, bulkDeleteApproved);
router.delete('/visa/bulk/rejected', protect, bulkDeleteRejected);
router.delete('/visa/bulk/completed', protect, bulkDeleteCompleted);

module.exports = router;
