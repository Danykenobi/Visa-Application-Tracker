const xlsx = require('xlsx');
const visa = require('../models/visa');
const path = require("path");

// Add Visa Request
exports.addVisaReq = async (req, res) => {
    
    const userId = req.user.id;

    try {
        const {
            visaType,
            fullName,
            ginNumber,
            businessLine,
            passportExpiryDate,
            homeAddress,
            visitingCountry,
            reasonOfVisit,
            expectedEntryDate,
            returnValidity,
            contractID, // Only required for SAWP and LPA
        } = req.body;
    
        // Basic validation
        if (
            !visaType ||
            !fullName ||
            !ginNumber ||
            !businessLine ||
            !passportExpiryDate ||
            !homeAddress ||
            !visitingCountry ||
            !reasonOfVisit ||
            !expectedEntryDate ||
            !returnValidity
        ) {
          return res.status(400).json({ message: "All required fields must be filled" });
        }
    
        // Handle uploaded files (if any)
        const uploads = {};
        if (req.files) {
            if (req.files.cvUpload) uploads.cvUpload = req.files.cvUpload[0].path;
            if (req.files.photoUpload) uploads.photoUpload = req.files.photoUpload[0].path;
            if (req.files.passportCopyUpload) uploads.passportCopyUpload = req.files.passportCopyUpload[0].path;
            if (req.files.voeLetterUpload) uploads.voeLetterUpload = req.files.voeLetterUpload[0].path;
            if (req.files.idCardUpload) uploads.idCardUpload = req.files.idCardUpload[0].path;
        }
    
        // Create new visa request
        const newVisa = new visa({
            userId,
            visaType,
            fullName,
            ginNumber,
            businessLine,
            passportExpiryDate,
            homeAddress,
            visitingCountry,
            reasonOfVisit,
            expectedEntryDate,
            returnValidity,
            contractID: visaType === "PVV" ? null : contractID,
            ...uploads
        });

        await newVisa.save();

        // Email Notification: New visa request
        try {
            const User = require('../models/user');
            const Admin = require('../models/admin');
            const { notifyNewVisaRequest } = require('../utils/emailService');
            const user = await User.findById(userId).select('email fullName');
            const admins = await Admin.find({}).select('email fullName');
            notifyNewVisaRequest({ visa: newVisa, user, admins }); // fire-and-forget
        } catch (emailErr) {
            console.error('Failed to trigger new request email:', emailErr.message);
        }

        res.status(200).json(newVisa);
    } catch (error) {
            console.error(error); // 👈 Add this line
            res.status(500).json({ message: "Server error while adding visa request", error: error.message });
        }
};

// Get Visa Request
exports.getAllVisaReq = async (req, res) => {
    const userId = req.user.id;

    try {
            const visas = await visa.find({ userId }).sort({ createdAt: -1 });
            res.json(visas);
    } catch (error) {
            console.error("Error fetching visa requests:", error);
            res.status(500).json({ message: "Server error while fetching visa requests" });
        }
};

// Delete Visa Request
exports.deleteVisaReq = async (req, res) => {
    try {
        await visa.findByIdAndDelete(req.params.id);
        res.json({ message: "Visa deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// Download Excel Visa Request
exports.downloadVisaExcel = async (req, res) => {
    const userId = req.user.id;

    try {
        const visas = await visa.find({ userId }).sort({ createdAt: -1 });
    
        const data = visas.map((item) => ({
            TypeVisa: item.visaType,
            FullName: item.fullName,
            GIN: item.ginNumber,
            BusinesLine: item.businessLine,
            VisitingCountry: item.visitingCountry,
            ReasonOfVisit: item.reasonOfVisit,
            ReturnValidity: item.returnValidity,
            Status: item.requestStatus,
            DateOfRequest: item.createdAt
        }));
    
        const wb = xlsx.utils.book_new();
        const ws = xlsx.utils.json_to_sheet(data);
        xlsx.utils.book_append_sheet(wb, ws, "Visa Request");
        xlsx.writeFile(wb, "visa_details.xlsx");
        res.download('visa_details.xlsx');
    } catch (error) {
        console.error("Error downloading Excel file:", error);
        res.status(500).json({ message: "Server error while generating Excel" });
      }
};