// userRequestController.js
const Visa = require('../models/visa');
const { generateVisaRequestPDF } = require('../utils/pdfGenerator');

// Get all visa requests for logged-in user
exports.getUserRequests = async (req, res) => {
    const userId = req.user.id;
    try {
        const requests = await Visa.find({ userId }).sort({ createdAt: -1 });
        res.json(requests);
    } catch (err) {
        console.error("Error fetching user requests:", err);
        res.status(500).json({ message: "Server error fetching requests" });
    }
};

// Get detailed progress and audit logs of a single visa request by ID
exports.getRequestProgress = async (req, res) => {
    const { visaId } = req.params;
    try {
        const request = await Visa.findById(visaId);
        if (!request || request.userId.toString() !== req.user.id) {
        return res.status(404).json({ message: "Request not found" });
        }

        res.json({
        requestStatus: request.requestStatus,
        auditLogs: request.auditLogs || [],
        documents: {
            cv: { status: request.cvFileStatus, approver: request.cvFileApprover },
            photo: { status: request.photoFileStatus, approver: request.photoFileApprover },
            passportCopy: { status: request.passportCopyFileStatus, approver: request.passportCopyFileApprover },
            voeLetter: { status: request.voeLetterStatus, approver: request.voeLetterFileApprover },
            idCard: { status: request.idCardStatus, approver: request.idCardApprover },
        },
        approvalStages: {
            doe: { status: request.doeStatus, approver: request.doeApprover, date: request.dateOfApprovalDOE },
            labor: { status: request.laborStatus, approver: request.laborApprover, date: request.dateOfApprovalLabor },
            immigration: { status: request.immigrationStatus, approver: request.immigrationApprover, date: request.dateOfApprovalImmigration },
            endorsement: { status: request.endorsementStatus, approver: request.endorsement, date: request.dateOfEndorsement },
        }
        });
    } catch (err) {
        console.error("Error fetching request progress:", err);
        res.status(500).json({ message: "Server error fetching request progress" });
    }
};

// Download visa request as PDF
exports.downloadVisaRequestPDF = async (req, res) => {
    const { visaId } = req.params;
    const userId = req.user.id;
    
    try {
        const visa = await Visa.findById(visaId);
        
        if (!visa || visa.userId.toString() !== userId) {
            return res.status(404).json({ message: "Request not found" });
        }

        const doc = generateVisaRequestPDF(visa);
        const filename = `Visa_Request_${visa.visaType}_${visa.fullName.replace(/\s+/g, '_')}_${visaId}.pdf`;

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

        doc.pipe(res);
        doc.end();
    } catch (err) {
        console.error("Error generating PDF:", err);
        res.status(500).json({ message: "Server error generating PDF" });
    }
};
