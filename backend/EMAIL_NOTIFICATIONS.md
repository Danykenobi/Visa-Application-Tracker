# Email Notification Feature

This project now supports email notifications for visa request lifecycle events.

## Events Covered
1. **New Visa Request Created (User action)**
   - Trigger: User submits a new request (`addVisaReq`).
   - Recipients: All admins.
   - Content: Visa ID, visa type, requestor name, created date.
2. **Admin Opens Request**
   - Trigger: PATCH `/api/v1/admin/visa/:visaId/open`.
   - Recipient: Requestor (user who created the visa).
   - Content: Mentions the request was opened by the admin.
3. **Admin Approves/Rejects Document**
   - Trigger: PATCH `/api/v1/admin/visa/:visaId/document/:docType`.
   - Recipient: Requestor.
   - Content: Document name + action (Approved/Rejected) + actor.
4. **Admin Updates Approval Stage**
   - Trigger: PATCH `/api/v1/admin/visa/:visaId/status`.
   - Recipient: Requestor.
   - Content: Stage name + action (Approved/Rejected) + actor.

## Implementation Summary
- Utility: `utils/emailService.js` encapsulates nodemailer setup and two helpers:
  - `notifyNewVisaRequest({ visa, user, admins })`
  - `notifyAdminAction({ visa, user, admin, actionDescription })`
- Controllers patched: `visaController.js` and `adminController.js` now call these helpers in a fire-and-forget style so primary API performance is not blocked.
- If SMTP configuration is missing, emails are logged to console instead of sent.

## Required Environment Variables
Set these in your `.env` file (or hosting provider's config):
```
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
EMAIL_FROM="VAT Notifications <no-reply@example.com>"
SMTP_SECURE=false # set to true if using port 465
APP_NAME="Visa Application Tracker"
```

## Optional Improvements
- Queue emails using Redis + BullMQ for resilience.
- Add user preference to opt-out of email notifications.
- Send aggregated daily summary to admins.
- Include deep links in email body to specific request dashboard pages.

## Testing Locally Without SMTP
You can use services like [Mailtrap], [Ethereal Email], or set `SMTP_HOST=smtp.ethereal.email` and credentials from an Ethereal test account. Ethereal provides a web UI to inspect sent messages.

## Failure Handling
Errors during email sending are caught and logged; they do not interrupt the main API response. Consider centralizing logging or alerting if reliability is critical.

## Security Notes
- Never commit real SMTP credentials.
- Rotate SMTP credentials periodically.
- Consider DKIM/SPF alignment for production deliverability.

---
For enhancements or issues, update `emailService.js` and corresponding controller patches.
