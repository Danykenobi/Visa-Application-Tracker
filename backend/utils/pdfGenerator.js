const PDFDocument = require('pdfkit');

/**
 * Generate a PDF for a visa request
 * @param {Object} visa - Visa request document from database
 * @returns {PDFDocument} - PDFKit document stream
 */
function generateVisaRequestPDF(visa) {
  const doc = new PDFDocument({ 
    size: 'A4', 
    margin: 50,
    info: {
      Title: `Visa Request - ${visa.visaType} - ${visa.fullName}`,
      Author: 'Visa Application Tracker',
      Subject: `Visa Request Details`,
      Creator: 'VAT System'
    }
  });

  const primaryColor = '#0014dc';
  const grayColor = '#666666';
  const lightGray = '#f5f5f5';

  // Header
  doc.fontSize(24)
     .fillColor(primaryColor)
     .text('VISA APPLICATION TRACKER', { align: 'center' })
     .moveDown(0.5);

  doc.fontSize(18)
     .fillColor('#333')
     .text('Visa Request Details', { align: 'center' })
     .moveDown(1);

  // Status Badge
  const statusColors = {
    'Approved': '#10b981',
    'Pending': '#f59e0b',
    'Rejected': '#ef4444',
    'Not Started': '#3b82f6'
  };
  
  doc.fontSize(12)
     .fillColor(statusColors[visa.requestStatus] || '#666')
     .text(`Status: ${visa.requestStatus}`, { align: 'center' })
     .moveDown(1);

  // Horizontal line
  doc.moveTo(50, doc.y)
     .lineTo(550, doc.y)
     .strokeColor(primaryColor)
     .lineWidth(2)
     .stroke()
     .moveDown(1);

  // Helper function to add field
  const addField = (label, value, options = {}) => {
    const currentY = doc.y;
    
    // Label
    doc.fontSize(10)
       .fillColor(primaryColor)
       .font('Helvetica-Bold')
       .text(label.toUpperCase(), 50, currentY, { continued: false });
    
    // Value
    doc.fontSize(11)
       .fillColor('#333')
       .font('Helvetica')
       .text(value || '—', 50, currentY + 15, { width: 500 });
    
    doc.moveDown(options.spacing || 0.8);
  };

  // Request Information Section
  doc.fontSize(14)
     .fillColor(primaryColor)
     .font('Helvetica-Bold')
     .text('Request Information', 50)
     .moveDown(0.5);

  addField('Visa Type', visa.visaType);
  addField('Request ID', visa._id.toString());
  addField('Submission Date', new Date(visa.createdAt).toLocaleString());
  
  doc.moveDown(0.5);

  // Personal Information Section
  doc.fontSize(14)
     .fillColor(primaryColor)
     .font('Helvetica-Bold')
     .text('Personal Information', 50)
     .moveDown(0.5);

  addField('Full Name', visa.fullName);
  addField('GIN Number', visa.ginNumber);
  addField('Business Line', visa.businessLine);
  addField('Home Address', visa.homeAddress);

  doc.moveDown(0.5);

  // Travel Information Section
  doc.fontSize(14)
     .fillColor(primaryColor)
     .font('Helvetica-Bold')
     .text('Travel Information', 50)
     .moveDown(0.5);

  addField('Visiting Country', visa.visitingCountry);
  addField('Reason of Visit', visa.reasonOfVisit);
  addField('Expected Entry Date', visa.expectedEntryDate ? new Date(visa.expectedEntryDate).toLocaleDateString() : '—');
  addField('Passport Expiry Date', visa.passportExpiryDate ? new Date(visa.passportExpiryDate).toLocaleDateString() : '—');
  addField('Return Validity', visa.returnValidity);
  
  if (visa.contractID) {
    addField('Contract ID', visa.contractID.toString());
  }

  // New page for approval information
  doc.addPage();

  // Document Status Section
  doc.fontSize(14)
     .fillColor(primaryColor)
     .font('Helvetica-Bold')
     .text('Document Status', 50)
     .moveDown(0.5);

  const documents = [
    { name: 'Curriculum Vitae', status: visa.cvFileStatus, approver: visa.cvFileApprover },
    { name: 'Passport Photo', status: visa.photoFileStatus, approver: visa.photoFileApprover },
    { name: 'Passport Copy', status: visa.passportCopyFileStatus, approver: visa.passportCopyFileApprover },
    { name: 'VOE Letter', status: visa.voeLetterStatus, approver: visa.voeLetterFileApprover },
    { name: 'ID Card', status: visa.idCardStatus, approver: visa.idCardApprover }
  ];

  documents.forEach(docItem => {
    const statusText = docItem.approver 
      ? `${docItem.status} by ${docItem.approver}` 
      : docItem.status;
    addField(docItem.name, statusText, { spacing: 0.6 });
  });

  doc.moveDown(0.5);

  // Approval Stages Section
  doc.fontSize(14)
     .fillColor(primaryColor)
     .font('Helvetica-Bold')
     .text('Approval Stages', 50)
     .moveDown(0.5);

  const stages = [
    { 
      name: 'Department of Energy (DOE)', 
      status: visa.doeStatus, 
      approver: visa.doeApprover,
      date: visa.dateOfApprovalDOE 
    },
    { 
      name: 'Labor', 
      status: visa.laborStatus, 
      approver: visa.laborApprover,
      date: visa.dateOfApprovalLabor,
      skip: visa.visaType === 'PVV'
    },
    { 
      name: 'Immigration', 
      status: visa.immigrationStatus, 
      approver: visa.immigrationApprover,
      date: visa.dateOfApprovalImmigration 
    },
    { 
      name: 'Endorsement', 
      status: visa.endorsementStatus, 
      approver: visa.endorsement,
      date: visa.dateOfEndorsement 
    }
  ];

  stages.forEach(stage => {
    if (stage.skip) return;
    
    let statusText = stage.status;
    if (stage.approver && (stage.status === 'Approved' || stage.status === 'Rejected')) {
      statusText = `${stage.status} by ${stage.approver}`;
      if (stage.date) {
        statusText += ` on ${new Date(stage.date).toLocaleString()}`;
      }
    }
    
    addField(stage.name, statusText, { spacing: 0.7 });
  });

  // Footer
  doc.moveDown(2);
  doc.moveTo(50, doc.y)
     .lineTo(550, doc.y)
     .strokeColor('#ddd')
     .lineWidth(1)
     .stroke()
     .moveDown(0.5);

  doc.fontSize(9)
     .fillColor(grayColor)
     .text(`Generated on ${new Date().toLocaleString()}`, 50, doc.y, { align: 'center' })
     .text('Visa Application Tracker System', { align: 'center' });

  return doc;
}

module.exports = {
  generateVisaRequestPDF
};
