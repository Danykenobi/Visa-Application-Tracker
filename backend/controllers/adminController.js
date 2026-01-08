// adminController.js
const Admin = require('../models/admin');
const Visa = require('../models/visa');
const jwt = require('jsonwebtoken');
const { use } = require('../routes/authRoutes');
const { generateVisaRequestPDF } = require('../utils/pdfGenerator');

//Generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1h" });
}

// Check if all required documents have been approved
function areDocumentsApproved(visa) {
        const docs = ['cvFileStatus', 'photoFileStatus', 'passportCopyFileStatus', 'voeLetterStatus', 'idCardStatus'];
        return docs.every(doc => visa[doc] === 'Approved');
};
  
// Unlock approval stages after documents approved
function unlockApprovalStages(visa, adminName) {
    if (!visa.approvalStagesUnlocked) {
        visa.approvalStagesUnlocked = true;
        
        // Set all required stages to Pending
        visa.doeStatus = 'Pending';
        visa.immigrationStatus = 'Pending';
        visa.endorsementStatus = 'Pending';
        
        // Only set labor to Pending if not PVV
        if (visa.visaType === 'PVV') {
            visa.laborStatus = 'Not Applicable';
        } else {
            visa.laborStatus = 'Pending';
        }
        
        visa.auditLogs.push({
            action: "All documents approved, approval stages unlocked and set to Pending",
            actor: adminName || "system",
            date: new Date(),
        });
    }
};

// Register Admin
exports.registerAdmin = async (req, res) => {
    const { fullName, email, password, profileImageUrl } = req.body;

    //Validation: Check for missing fields

    if (!fullName || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
        // Check if email already exist
        const existingUser = await Admin.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already in use" });
        }

        // Create the admin
        const admin = await Admin.create({
            fullName,
            email,
            password,
            profileImageUrl,
        });

        res.status(201).json({
            id: admin._id,
            admin,
            token: generateToken(admin._id),
        })
    } catch (err) {
        res
            .status(500)
            .json({ message: "Error when registering admin", error: err.message });
    }
};

// Admin login
exports.loginAdmin = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }
    try {
        const admin = await Admin.findOne({ email });
        if (!admin || !(await admin.comparePassword(password))) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        res.status(200).json({
            id: admin._id,
            admin,
            token: generateToken(admin._id),
        });
    } catch (err) {
        res
            .status(500)
            .json({ message: "Error when logging user", error: err.message });
    }
};

exports.getAdmin = async (req, res) => {
    try {
        const admin = await Admin.findById(req.admin.id).select("-password");

        if (!admin) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json(admin);
    } catch (err) {
        res
            .status(500)
            .json({ message: "Error when fetching user's information", error: err.message });
    }
};

// Get all admins
exports.getAllAdmins = async (req, res) => {
    try {
        const admins = await Admin.find({}).select("-password").sort({ createdAt: -1 });
        res.status(200).json(admins);
    } catch (err) {
        res.status(500).json({ message: "Error fetching admins", error: err.message });
    }
};

// Delete admin
exports.deleteAdmin = async (req, res) => {
    try {
        const { adminId } = req.params;
        
        // Prevent self-deletion
        if (adminId === req.admin.id) {
            return res.status(400).json({ message: "Cannot delete your own account" });
        }

        const admin = await Admin.findByIdAndDelete(adminId);
        
        if (!admin) {
            return res.status(404).json({ message: "Admin not found" });
        }

        res.status(200).json({ message: "Admin deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: "Error deleting admin", error: err.message });
    }
};

// Get audit logs for specific admin
exports.getAuditLogs = async (req, res) => {
    try {
        const { adminName } = req.params;
        
        // Find all visa requests and extract audit logs for this admin
        const visaRequests = await Visa.find({
            'auditLogs.actor': adminName
        }).select('visaType fullName auditLogs _id');
        
        const logs = [];
        visaRequests.forEach(visa => {
            visa.auditLogs.forEach(log => {
                if (log.actor === adminName) {
                    logs.push({
                        visaType: visa.visaType,
                        visaId: visa._id,
                        requestorName: visa.fullName,
                        action: log.action,
                        timestamp: log.date
                    });
                }
            });
        });
        
        // Sort by date descending
        logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        res.status(200).json(logs);
    } catch (err) {
        res.status(500).json({ message: "Error fetching audit logs", error: err.message });
    }
};

exports.updateApprovalStage = async (req, res) => {
    const { visaId } = req.params;
    const { stage, status } = req.body; // stage: doe, labor, immigration, endorsement
    const adminName = req.admin.fullName;
  
    try {
      const visa = await Visa.findById(visaId);
      if (!visa) return res.status(404).json({ message: "Visa request not found" });
    
      if (!visa.approvalStagesUnlocked) {
        return res.status(400).json({ message: "Approval stages locked until all documents are approved." });
      }
    
      const validStages = ['doe', 'labor', 'immigration', 'endorsement'];
      if (!validStages.includes(stage)) {
        return res.status(400).json({ message: "Invalid approval stage" });
      }
    
      if (stage === 'labor' && visa.visaType === 'PVV') {
        return res.status(400).json({ message: "Labor approval is not applicable for PVV visa type" });
      }
    
      const stageStatusField = {
        doe: 'doeStatus',
        labor: 'laborStatus',
        immigration: 'immigrationStatus',
        endorsement: 'endorsementStatus',
      }[stage];
    
      const stageApproverField = {
        doe: 'doeApprover',
        labor: 'laborApprover',
        immigration: 'immigrationApprover',
        endorsement: 'endorsement',
      }[stage];
    
      const stageDateField = {
        doe: 'dateOfApprovalDOE',
        labor: 'dateOfApprovalLabor',
        immigration: 'dateOfApprovalImmigration',
        endorsement: 'dateOfEndorsement',
      }[stage];
    
      const stageLabelMap = {
        doe: 'Department of Energy (DOE)',
        labor: 'Labor',
        immigration: 'Immigration',
        endorsement: 'Endorsement'
      };
    
      visa[stageStatusField] = status;
      visa[stageApproverField] = adminName;
      visa[stageDateField] = new Date();
    
      visa.auditLogs.push({
        action: `${stageLabelMap[stage]} stage ${status}`,
        actor: adminName,
        date: new Date(),
      });
    
      // If any stage rejected => reject all subsequent stages and the whole request
      if (status === 'Rejected') {
        const stagesOrder = ['doe', 'labor', 'immigration', 'endorsement'];
        const currentIndex = stagesOrder.indexOf(stage);
    
        // Reject all stages after the current one (if applicable)
        for (let i = currentIndex + 1; i < stagesOrder.length; i++) {
          const nextStage = stagesOrder[i];
    
          // Skip labor stage rejection for PVV
          if (nextStage === 'labor' && visa.visaType === 'PVV') {
            visa.laborStatus = 'Not Applicable';
            continue;
          }

          // Map fields correctly (endorsement approver field is 'endorsement'; date field is 'dateOfEndorsement')
          const nextStatusField = {
            doe: 'doeStatus',
            labor: 'laborStatus',
            immigration: 'immigrationStatus',
            endorsement: 'endorsementStatus'
          }[nextStage];
          const nextApproverField = {
            doe: 'doeApprover',
            labor: 'laborApprover',
            immigration: 'immigrationApprover',
            endorsement: 'endorsement'
          }[nextStage];
          const nextDateField = {
            doe: 'dateOfApprovalDOE',
            labor: 'dateOfApprovalLabor',
            immigration: 'dateOfApprovalImmigration',
            endorsement: 'dateOfEndorsement'
          }[nextStage];

          visa[nextStatusField] = 'Rejected';
          visa[nextApproverField] = adminName;
          visa[nextDateField] = new Date();

          visa.auditLogs.push({
            action: `${stageLabelMap[nextStage]} stage Rejected due to previous rejection`,
            actor: adminName,
            date: new Date(),
          });
        }
    
        visa.requestStatus = 'Rejected';
    
        visa.auditLogs.push({
          action: `Visa request rejected at ${stageLabelMap[stage]} stage`,
          actor: adminName,
          date: new Date(),
        });
      }
    
      // Check if all required stages are approved to mark request as Approved
      const allStagesApproved =
        visa.doeStatus === 'Approved' &&
        (visa.visaType === 'PVV' ? true : visa.laborStatus === 'Approved') &&
        visa.immigrationStatus === 'Approved' &&
        visa.endorsementStatus === 'Approved';
    
      if (allStagesApproved) {
        visa.requestStatus = 'Approved';
        visa.auditLogs.push({
          action: 'Visa request fully approved - all stages completed',
          actor: adminName,
          date: new Date(),
        });
      }
    
      await visa.save();

      // Email notification for stage approval/rejection
      try {
        const User = require('../models/user');
        const Admin = require('../models/admin');
        const { notifyAdminAction } = require('../utils/emailService');
        const requestor = await User.findById(visa.userId).select('email fullName');
        const actingAdmin = await Admin.findById(req.admin.id).select('email fullName');
        notifyAdminAction({
          visa,
          user: requestor,
          admin: actingAdmin,
          actionDescription: `${stageLabelMap[stage]} stage ${status}`
        });
      } catch (emailErr) {
        console.error('Failed sending stage action email:', emailErr.message);
      }

      res.json({ message: `${stage} stage updated`, visa });
    } catch (err) {
      console.error('Error updating approval stage:', err);
      res.status(500).json({ message: 'Server error', error: err.message });
    }
};
  

// Approve or reject a specific document
exports.approveDocument = async (req, res) => {
    const { visaId, docType } = req.params; // docType: cv, photo, passportCopy, voeLetter, idCard
    const { status } = req.body; // Approved or Rejected
    const adminName = req.admin.fullName;
  
    try {
      const visa = await Visa.findById(visaId);
      if (!visa) return res.status(404).json({ message: "Visa request not found" });
    
      // Check if request is opened
      if (visa.requestStatus === 'Not Started') {
        return res.status(400).json({ message: "Request must be opened before approving documents" });
      }
    
      const documentStatusField = {
        cv: 'cvFileStatus',
        photo: 'photoFileStatus',
        passportCopy: 'passportCopyFileStatus',
        voeLetter: 'voeLetterStatus',
        idCard: 'idCardStatus'
      }[docType];
    
      const documentApproverField = {
        cv: 'cvFileApprover',
        photo: 'photoFileApprover',
        passportCopy: 'passportCopyFileApprover',
        voeLetter: 'voeLetterFileApprover',
        idCard: 'idCardApprover'
      }[docType];
    
      const documentLabelMap = {
        cv: 'CV',
        photo: 'Passport Photo',
        passportCopy: 'Passport Copy',
        voeLetter: 'VOE Letter',
        idCard: 'ID Card'
      };
    
      if (!documentStatusField) {
        return res.status(400).json({ message: "Invalid document type" });
      }
    
      visa[documentStatusField] = status;
      visa[documentApproverField] = adminName;
    
      visa.auditLogs.push({
        action: `${documentLabelMap[docType]} document ${status}`,
        actor: adminName,
        date: new Date(),
      });

      // If a document is rejected -> cascade rejection to all documents and approval stages
      if (status === 'Rejected') {
        // Mark all documents as Rejected and set approver
        const allDocFields = {
          cv: { statusField: 'cvFileStatus', approverField: 'cvFileApprover' },
          photo: { statusField: 'photoFileStatus', approverField: 'photoFileApprover' },
          passportCopy: { statusField: 'passportCopyFileStatus', approverField: 'passportCopyFileApprover' },
          voeLetter: { statusField: 'voeLetterStatus', approverField: 'voeLetterFileApprover' },
          idCard: { statusField: 'idCardStatus', approverField: 'idCardApprover' },
        };

        Object.keys(allDocFields).forEach(key => {
          const fields = allDocFields[key];
          visa[fields.statusField] = 'Rejected';
          visa[fields.approverField] = adminName;

          visa.auditLogs.push({
            action: `${documentLabelMap[key]} document Rejected due to another document rejection`,
            actor: adminName,
            date: new Date(),
          });
        });

        // Reject all approval stages, set approvers and timestamps
        const stagesOrder = ['doe', 'labor', 'immigration', 'endorsement'];
        const stageStatusFieldMap = {
          doe: 'doeStatus',
          labor: 'laborStatus',
          immigration: 'immigrationStatus',
          endorsement: 'endorsementStatus'
        };
        const stageApproverFieldMap = {
          doe: 'doeApprover',
          labor: 'laborApprover',
          immigration: 'immigrationApprover',
          endorsement: 'endorsement'
        };
        const stageDateFieldMap = {
          doe: 'dateOfApprovalDOE',
          labor: 'dateOfApprovalLabor',
          immigration: 'dateOfApprovalImmigration',
          endorsement: 'dateOfEndorsement'
        };
        const stageLabelMap = {
          doe: 'Department of Energy (DOE)',
          labor: 'Labor',
          immigration: 'Immigration',
          endorsement: 'Endorsement'
        };

        stagesOrder.forEach(stage => {
          if (stage === 'labor' && visa.visaType === 'PVV') {
            visa.laborStatus = 'Not Applicable';
            return;
          }

          const statusField = stageStatusFieldMap[stage];
          const approverField = stageApproverFieldMap[stage];
          const dateField = stageDateFieldMap[stage];

          visa[statusField] = 'Rejected';
          visa[approverField] = adminName;
          visa[dateField] = new Date();

          visa.auditLogs.push({
            action: `${stageLabelMap[stage]} stage Rejected because a required document (${documentLabelMap[docType]}) was rejected`,
            actor: adminName,
            date: new Date(),
          });
        });

        visa.requestStatus = 'Rejected';
        visa.auditLogs.push({
          action: `Visa request rejected because document ${documentLabelMap[docType]} was rejected`,
          actor: adminName,
          date: new Date(),
        });

      } else {
        // Unlock approval stages if all documents approved
        if (areDocumentsApproved(visa)) {
          unlockApprovalStages(visa, adminName);
        }
      }
    
      await visa.save();

      // Email notification for document approval/rejection
      try {
        const User = require('../models/user');
        const Admin = require('../models/admin');
        const { notifyAdminAction } = require('../utils/emailService');
        const requestor = await User.findById(visa.userId).select('email fullName');
        const actingAdmin = await Admin.findById(req.admin.id).select('email fullName');
        notifyAdminAction({
          visa,
          user: requestor,
          admin: actingAdmin,
          actionDescription: `${documentLabelMap[docType]} document ${status}`
        });
      } catch (emailErr) {
        console.error('Failed sending document action email:', emailErr.message);
      }

      res.json({ message: `${docType} document ${status}`, visa });
    } catch (err) {
      console.error('Error approving document:', err);
      res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Get all visa requests (admin scope)
exports.getAllVisaRequestsAdmin = async (req, res) => {
  try {
    const list = await Visa.find({}).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    console.error('Error fetching all visa requests for admin', err);
    res.status(500).json({ message: 'Server error fetching visa requests' });
  }
};

// Open visa request (status Pending)
exports.openVisaRequest = async (req, res) => {
    const { visaId } = req.params;
    const adminName = req.admin.fullName;
  
    const visa = await Visa.findById(visaId);
    if (!visa) return res.status(404).json({ message: "Visa request not found" });
  
    visa.requestStatus = "Pending";
    visa.auditLogs.push({
        action: "Visa request opened",
        actor: adminName,
        date: new Date(),
    });
  
    await visa.save();

    // Email notification for request opening
    try {
      const User = require('../models/user');
      const Admin = require('../models/admin');
      const { notifyAdminAction } = require('../utils/emailService');
      const requestor = await User.findById(visa.userId).select('email fullName');
      const actingAdmin = await Admin.findById(req.admin.id).select('email fullName');
      notifyAdminAction({
        visa,
        user: requestor,
        admin: actingAdmin,
        actionDescription: `Visa request opened`
      });
    } catch (emailErr) {
      console.error('Failed sending open request email:', emailErr.message);
    }

    res.json({ message: "Visa request opened", visa });
};

// Download visa request as PDF (admin)
exports.downloadVisaRequestPDFAdmin = async (req, res) => {
    const { visaId } = req.params;
    
    try {
        const visa = await Visa.findById(visaId);
        
        if (!visa) {
            return res.status(404).json({ message: "Visa request not found" });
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

// Bulk delete approved visa requests
exports.bulkDeleteApproved = async (req, res) => {
    try {
        const result = await Visa.deleteMany({ requestStatus: 'Approved' });
        res.status(200).json({ 
            message: `Successfully deleted ${result.deletedCount} approved visa request(s)`,
            deletedCount: result.deletedCount
        });
    } catch (err) {
        console.error("Error deleting approved requests:", err);
        res.status(500).json({ message: "Server error deleting approved requests" });
    }
};

// Bulk delete rejected visa requests
exports.bulkDeleteRejected = async (req, res) => {
    try {
        const result = await Visa.deleteMany({ requestStatus: 'Rejected' });
        res.status(200).json({ 
            message: `Successfully deleted ${result.deletedCount} rejected visa request(s)`,
            deletedCount: result.deletedCount
        });
    } catch (err) {
        console.error("Error deleting rejected requests:", err);
        res.status(500).json({ message: "Server error deleting rejected requests" });
    }
};

// Bulk delete both approved and rejected visa requests
exports.bulkDeleteCompleted = async (req, res) => {
    try {
        const result = await Visa.deleteMany({ 
            requestStatus: { $in: ['Approved', 'Rejected'] }
        });
        res.status(200).json({ 
            message: `Successfully deleted ${result.deletedCount} completed visa request(s)`,
            deletedCount: result.deletedCount
        });
    } catch (err) {
        console.error("Error deleting completed requests:", err);
        res.status(500).json({ message: "Server error deleting completed requests" });
    }
};

