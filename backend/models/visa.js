const mongoose = require("mongoose");

// Audit log schema for tracking all admin actions
const auditLogSchema = new mongoose.Schema({
    action: { type: String, required: true },
    actor: { type: String, required: true },
    date: { type: Date, default: Date.now }
});

const visaSchema = new mongoose.Schema({
    visaType: { type: String, enum: ["PVV", "SAWP", "LPA"], required: true },

    // Common user input fields
    fullName: { type: String, required: true },
    ginNumber: { type: String, required: true },
    businessLine: {
        type: String,
        enum: ["MSP", "RPF", "D&I", "WEC", "PRS"],
        required: true,
    },
    passportExpiryDate: { type: Date, required: true },
    homeAddress: { type: String, required: true },
    visitingCountry: { type: String, required: true },
    reasonOfVisit: { type: String, required: true },
    expectedEntryDate: { type: Date, required: true },
    returnValidity: { type: String, enum: ["Yes", "No", "Maybe"], required: true },

    // File uploads (paths or URLs)
    cvUpload: String,
    photoUpload: String,
    passportCopyUpload: String,
    voeLetterUpload: String,
    idCardUpload: String,

    // Admin approval tracking
    cvFileStatus: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
    photoFileStatus: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
    passportCopyFileStatus: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
    voeLetterStatus: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
    idCardStatus: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },

    cvFileApprover: String,
    photoFileApprover: String,
    passportCopyFileApprover: String,
    voeLetterFileApprover: String,
    idCardApprover: String,

    approvalStagesUnlocked: { type: Boolean, default: false },

    // Request and stage statuses
    requestStatus: { type: String, enum: ["Not Started", "Pending", "Approved", "Rejected"], default: "Not Started" },
    doeStatus: { type: String, enum: ["Not Started", "Pending", "Approved", "Rejected"], default: "Not Started" },
    laborStatus: {
        type: String,
        enum: ["Not Started", "Pending", "Approved", "Rejected", "Not Applicable"],
        default: "Not Started"
    },
    immigrationStatus: { type: String, enum: ["Not Started", "Pending", "Approved", "Rejected"], default: "Not Started" },
    endorsementStatus: { type: String, enum: ["Not Started", "Pending", "Approved", "Rejected"], default: "Not Started" },

    doeApprover: String,
    laborApprover: String,
    immigrationApprover: String,
    endorsement: String,

    dateOfApprovalDOE: Date,
    dateOfApprovalLabor: Date,
    dateOfApprovalImmigration: Date,
    dateOfEndorsement: Date,

    // For SAWP & LPA only
    contractID: { type: Number, default: null },

    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    icon: { type: String },

    // Audit logs for every admin action
    auditLogs: [auditLogSchema],
}, { timestamps: true });

module.exports = mongoose.model("Visa", visaSchema);
