const nodemailer = require('nodemailer');

// Transport configured via environment variables.
// Required env vars:
// SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM
// Optionally: SMTP_SECURE ("true" to force secure), APP_NAME
// If not configured, functions will fallback to console logging so app continues functioning.

let transporter = null;
if (process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASS) {
  try {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } catch (e) {
    console.error('Failed to create email transporter:', e.message);
  }
} else {
  console.warn('Email transporter not configured (missing SMTP env vars). Emails will be logged only.');
}

const APP_NAME = process.env.APP_NAME || 'Visa Application Tracker';
const FROM = process.env.EMAIL_FROM || process.env.SMTP_USER || 'no-reply@example.com';

async function sendEmail({ to, subject, html }) {
  if (!transporter) {
    console.log('[EMAIL LOG ONLY] To:', to, '\nSubject:', subject, '\nHTML:', html);
    return { logged: true };
  }
  try {
    const info = await transporter.sendMail({ from: FROM, to, subject, html });
    return info;
  } catch (err) {
    console.error('Error sending email:', err.message);
    return { error: err.message };
  }
}

function formatTimestamp(ts = new Date()) {
  return new Date(ts).toLocaleString();
}

// 1) New request created: notify all admins
async function notifyNewVisaRequest({ visa, user, admins }) {
  if (!visa || !user || !admins?.length) return;
  const subject = `[${APP_NAME}] New Visa Request Created`;
  const html = `
    <h2 style="font-family:Arial;margin:0 0 12px;color:#111">New Visa Request</h2>
    <p style="font-family:Arial;margin:0 0 8px;color:#333">A new visa request has been submitted.</p>
    <table style="font-family:Arial;border-collapse:collapse;margin:12px 0">
      <tr><td style="padding:4px 8px;font-weight:bold">Visa ID:</td><td style="padding:4px 8px">${visa._id}</td></tr>
      <tr><td style="padding:4px 8px;font-weight:bold">Visa Type:</td><td style="padding:4px 8px">${visa.visaType}</td></tr>
      <tr><td style="padding:4px 8px;font-weight:bold">Requestor:</td><td style="padding:4px 8px">${user.fullName}</td></tr>
      <tr><td style="padding:4px 8px;font-weight:bold">Date:</td><td style="padding:4px 8px">${formatTimestamp(visa.createdAt)}</td></tr>
    </table>
    <p style="font-family:Arial;margin:16px 0 0;color:#555">Log into the admin dashboard to review.</p>
  `;
  const adminEmails = admins.map(a => a.email).filter(Boolean);
  if (!adminEmails.length) return;
  return sendEmail({ to: adminEmails.join(','), subject, html });
}

// 2) Admin action on request: notify the requestor
async function notifyAdminAction({ visa, user, admin, actionDescription }) {
  if (!visa || !user || !admin) return;
  const subject = `[${APP_NAME}] Update on Your Visa Request (${visa.visaType})`;
  const html = `
    <h2 style="font-family:Arial;margin:0 0 12px;color:#111">Visa Request Update</h2>
    <p style="font-family:Arial;margin:0 0 8px;color:#333">Hello ${user.fullName},</p>
    <p style="font-family:Arial;margin:0 0 8px;color:#333">${actionDescription} by <strong>${admin.fullName}</strong>.</p>
    <table style="font-family:Arial;border-collapse:collapse;margin:12px 0">
      <tr><td style="padding:4px 8px;font-weight:bold">Visa ID:</td><td style="padding:4px 8px">${visa._id}</td></tr>
      <tr><td style="padding:4px 8px;font-weight:bold">Visa Type:</td><td style="padding:4px 8px">${visa.visaType}</td></tr>
      <tr><td style="padding:4px 8px;font-weight:bold">Current Status:</td><td style="padding:4px 8px">${visa.requestStatus}</td></tr>
      <tr><td style="padding:4px 8px;font-weight:bold">Timestamp:</td><td style="padding:4px 8px">${formatTimestamp()}</td></tr>
    </table>
    <p style="font-family:Arial;margin:16px 0 0;color:#555">You can view full progress in the application portal.</p>
  `;
  return sendEmail({ to: user.email, subject, html });
}

module.exports = {
  sendEmail,
  notifyNewVisaRequest,
  notifyAdminAction,
};
