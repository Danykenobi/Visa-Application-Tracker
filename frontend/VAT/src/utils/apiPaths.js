export const BASE_URL = "http://localhost:8000";

// utils/apiPaths.js
export const API_PATHS = {
  AUTH: {
    LOGIN: "/api/v1/auth/login",
    REGISTER: "/api/v1/auth/register",
    GET_USER_INFO: "/api/v1/auth/getUser",
    UPLOAD_IMAGE: "/api/v1/auth/upload-image",
  },
  ADMIN: {
    LOGIN: "/api/v1/admin/login",
    REGISTER: "/api/v1/admin/register",
    GET_ADMIN_INFO: "/api/v1/admin/getAdmin",
    GET_ALL_VISA: "/api/v1/admin/visa",
    GET_ALL_ADMINS: "/api/v1/admin/all",
    DELETE_ADMIN: (adminId) => `/api/v1/admin/${adminId}`,
    GET_AUDIT_LOGS: (adminName) => `/api/v1/admin/audit/${encodeURIComponent(adminName)}`,
    APPROVE_DOC: (visaId, docType) => `/api/v1/admin/visa/${visaId}/document/${docType}`,
    APPROVE_STAGE: (visaId) => `/api/v1/admin/visa/${visaId}/status`,
    OPEN_REQUEST: (visaId) => `/api/v1/admin/visa/${visaId}/open`,
    DOWNLOAD_PDF: (visaId) => `/api/v1/admin/visa/${visaId}/pdf`,
    BULK_DELETE_APPROVED: "/api/v1/admin/visa/bulk/approved",
    BULK_DELETE_REJECTED: "/api/v1/admin/visa/bulk/rejected",
    BULK_DELETE_COMPLETED: "/api/v1/admin/visa/bulk/completed",
  },
  DASHBOARD: {
    GET_USER_DATA: "/api/v1/dashboard",
    GET_ADMIN_DATA: "/api/v1/adminDashboard",
  },
  VISA: {
    ADD: "/api/v1/visa/add",
    GET_ALL: "/api/v1/visa/get",
    DOWNLOAD_EXCEL: "/api/v1/visa/downloadexcel",
    DELETE: (visaId) => `/api/v1/visa/${visaId}`,
  },
  USER_REQUEST: {
    GET_ALL: "/api/v1/userRequest/requests",
    GET_REQUEST: (visaId) => `/api/v1/userRequest/requests/${visaId}`,
    DOWNLOAD_PDF: (visaId) => `/api/v1/userRequest/requests/${visaId}/pdf`,
  },
};
