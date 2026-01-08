import React, { useEffect, useState } from 'react';
import AdminDashboardLayout from "../../components/layouts/AdminDashboardLayout";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import { UserPlus, Trash2, X, User, FileText, Search, CheckCircle, Loader2, AlertTriangle } from 'lucide-react';

const AdminSettings = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [currentAdminId, setCurrentAdminId] = useState(null);
  const [showSelfDeleteWarning, setShowSelfDeleteWarning] = useState(false);
  const [selectedAdminForAudit, setSelectedAdminForAudit] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [auditSearchQuery, setAuditSearchQuery] = useState('');

  // Bulk deletion states
  const [bulkDeleteState, setBulkDeleteState] = useState({
    approved: 'idle',
    rejected: 'idle',
    completed: 'idle'
  });
  const [bulkDeleteMessages, setBulkDeleteMessages] = useState({
    approved: '',
    rejected: '',
    completed: ''
  });

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(API_PATHS.ADMIN.GET_ALL_ADMINS);
      console.log('Admins response:', res.data);
      if (Array.isArray(res.data)) {
        setAdmins(res.data);
      }
    } catch (e) {
      console.error('Failed to fetch admins', e);
      console.error('Error response:', e.response);
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentAdmin = async () => {
    try {
      const res = await axiosInstance.get(API_PATHS.ADMIN.GET_ADMIN_INFO);
      setCurrentAdminId(res.data._id);
    } catch (e) {
      console.error('Failed to fetch current admin info', e);
    }
  };

  useEffect(() => {
    fetchAdmins();
    fetchCurrentAdmin();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.fullName.trim()) errors.fullName = 'Full name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email is invalid';
    }
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    return errors;
  };

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      await axiosInstance.post(API_PATHS.ADMIN.REGISTER, formData);
      await fetchAdmins();
      setShowAddModal(false);
      setFormData({ fullName: '', email: '', password: '' });
      setFormErrors({});
    } catch (e) {
      console.error('Failed to add admin', e);
      if (e.response?.data?.message) {
        setFormErrors({ submit: e.response.data.message });
      } else {
        setFormErrors({ submit: 'Failed to add admin. Please try again.' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAdmin = async (adminId) => {
    try {
      await axiosInstance.delete(API_PATHS.ADMIN.DELETE_ADMIN(adminId));
      await fetchAdmins();
      setDeleteConfirm(null);
    } catch (e) {
      console.error('Failed to delete admin', e);
      alert(e.response?.data?.message || 'Failed to delete admin');
    }
  };

  const handleDeleteClick = (admin) => {
    if (admin._id === currentAdminId) {
      setShowSelfDeleteWarning(true);
    } else {
      setDeleteConfirm(admin);
    }
  };

  const handleViewAuditLog = async (admin) => {
    setSelectedAdminForAudit(admin);
    setLoadingAudit(true);
    setAuditSearchQuery('');
    try {
      const res = await axiosInstance.get(API_PATHS.ADMIN.GET_AUDIT_LOGS(admin.fullName));
      setAuditLogs(res.data || []);
    } catch (e) {
      console.error('Failed to fetch audit logs', e);
      setAuditLogs([]);
    } finally {
      setLoadingAudit(false);
    }
  };

  const handleBulkDelete = async (type) => {
    setBulkDeleteState(prev => ({ ...prev, [type]: 'loading' }));
    setBulkDeleteMessages(prev => ({ ...prev, [type]: '' }));
    
    try {
      let endpoint;
      let successMessage;
      
      if (type === 'approved') {
        endpoint = API_PATHS.ADMIN.BULK_DELETE_APPROVED;
        successMessage = 'All approved visa requests have been removed';
      } else if (type === 'rejected') {
        endpoint = API_PATHS.ADMIN.BULK_DELETE_REJECTED;
        successMessage = 'All rejected visa requests have been removed';
      } else if (type === 'completed') {
        endpoint = API_PATHS.ADMIN.BULK_DELETE_COMPLETED;
        successMessage = 'All approved and rejected visa requests have been removed';
      }

      const res = await axiosInstance.delete(endpoint);
      
      setBulkDeleteState(prev => ({ ...prev, [type]: 'success' }));
      setBulkDeleteMessages(prev => ({ ...prev, [type]: successMessage }));
      
      // Reset state after 3 seconds
      setTimeout(() => {
        setBulkDeleteState(prev => ({ ...prev, [type]: 'idle' }));
        setBulkDeleteMessages(prev => ({ ...prev, [type]: '' }));
      }, 3000);
    } catch (e) {
      console.error('Failed to delete visa requests', e);
      setBulkDeleteState(prev => ({ ...prev, [type]: 'idle' }));
      setBulkDeleteMessages(prev => ({ 
        ...prev, 
        [type]: e.response?.data?.message || 'Failed to delete visa requests'
      }));
    }
  };

  return (
    <AdminDashboardLayout activeMenu="AdminSettings">
      <div className="w-full max-w-[1800px] mx-auto flex flex-col gap-6 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Admin Management</h2>
            <p className="text-sm text-gray-500 mt-1">Manage HR/Admin accounts</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors font-medium text-sm"
          >
            <UserPlus size={18} />
            Add Admin
          </button>
        </div>

        {/* Admin Cards Grid */}
        <div className="bg-white rounded-xl border border-gray-200/50 p-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="animate-pulse">
                  <div className="bg-gray-100 rounded-xl h-48"></div>
                </div>
              ))}
            </div>
          ) : admins.length === 0 ? (
            <div className="text-center py-16">
              <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-sm">No admins found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {admins.map((admin) => (
                <div
                  key={admin._id}
                  onClick={() => handleViewAuditLog(admin)}
                  className="group relative bg-gradient-to-br from-[#0014dc08] to-white border border-[#0014dc22] rounded-xl p-5 hover:shadow-lg hover:border-primary/40 transition-all duration-200 cursor-pointer"
                >
                  {/* Delete Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteClick(admin);
                    }}
                    className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-red-50 text-red-600 p-2 rounded-lg hover:bg-red-100"
                    title="Remove admin"
                  >
                    <Trash2 size={16} />
                  </button>

                  {/* Avatar */}
                  <div className="flex justify-center mb-4">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20">
                      {admin.profileImageUrl ? (
                        <img
                          src={admin.profileImageUrl}
                          alt={admin.fullName}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-2xl font-bold text-primary">
                          {admin.fullName.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="text-center">
                    <h3 className="font-semibold text-gray-800 text-base mb-1 truncate">
                      {admin.fullName}
                    </h3>
                    <p className="text-xs text-gray-500 mb-3 truncate">{admin.email}</p>
                    <div className="flex items-center justify-center gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">Admin</span>
                      <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                      <span className="text-gray-400">{new Date(admin.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Visa Request Removal Section */}
        <div className="mt-8">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-gray-800">Visa Request Management</h2>
            <p className="text-sm text-gray-500 mt-1">Remove completed or irrelevant visa requests</p>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200/50 p-6">
            {/* Warning */}
            <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <h4 className="font-semibold text-red-800 text-sm mb-1">Permanent Deletion Warning</h4>
                  <p className="text-red-700 text-xs leading-relaxed">
                    This action will permanently delete visa requests from the database. This operation cannot be undone. 
                    Please ensure you have backed up any necessary data before proceeding.
                  </p>
                </div>
              </div>
            </div>

            {/* Bulk Delete Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {/* Remove Approved */}
              <button
                onClick={() => handleBulkDelete('approved')}
                disabled={bulkDeleteState.approved === 'loading' || bulkDeleteState.approved === 'success'}
                className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium text-sm transition-all duration-200 min-w-[200px] ${
                  bulkDeleteState.approved === 'success'
                    ? 'bg-green-100 text-green-700 border border-green-300'
                    : bulkDeleteState.approved === 'loading'
                    ? 'bg-gray-100 text-gray-600 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md'
                }`}
              >
                {bulkDeleteState.approved === 'loading' ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span>Removing...</span>
                  </>
                ) : bulkDeleteState.approved === 'success' ? (
                  <>
                    <CheckCircle size={18} />
                    <span>Removed</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={18} />
                    <span>Remove Approved</span>
                  </>
                )}
              </button>

              {/* Remove Rejected */}
              <button
                onClick={() => handleBulkDelete('rejected')}
                disabled={bulkDeleteState.rejected === 'loading' || bulkDeleteState.rejected === 'success'}
                className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium text-sm transition-all duration-200 min-w-[200px] ${
                  bulkDeleteState.rejected === 'success'
                    ? 'bg-green-100 text-green-700 border border-green-300'
                    : bulkDeleteState.rejected === 'loading'
                    ? 'bg-gray-100 text-gray-600 cursor-not-allowed'
                    : 'bg-orange-600 text-white hover:bg-orange-700 hover:shadow-md'
                }`}
              >
                {bulkDeleteState.rejected === 'loading' ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span>Removing...</span>
                  </>
                ) : bulkDeleteState.rejected === 'success' ? (
                  <>
                    <CheckCircle size={18} />
                    <span>Removed</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={18} />
                    <span>Remove Rejected</span>
                  </>
                )}
              </button>

              {/* Remove Both */}
              <button
                onClick={() => handleBulkDelete('completed')}
                disabled={bulkDeleteState.completed === 'loading' || bulkDeleteState.completed === 'success'}
                className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium text-sm transition-all duration-200 min-w-[200px] ${
                  bulkDeleteState.completed === 'success'
                    ? 'bg-green-100 text-green-700 border border-green-300'
                    : bulkDeleteState.completed === 'loading'
                    ? 'bg-gray-100 text-gray-600 cursor-not-allowed'
                    : 'bg-red-600 text-white hover:bg-red-700 hover:shadow-md'
                }`}
              >
                {bulkDeleteState.completed === 'loading' ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span>Removing...</span>
                  </>
                ) : bulkDeleteState.completed === 'success' ? (
                  <>
                    <CheckCircle size={18} />
                    <span>Removed</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={18} />
                    <span>Remove Both</span>
                  </>
                )}
              </button>
            </div>

            {/* Success Messages */}
            {(bulkDeleteMessages.approved || bulkDeleteMessages.rejected || bulkDeleteMessages.completed) && (
              <div className="mt-4 space-y-2">
                {bulkDeleteMessages.approved && (
                  <p className="text-center text-sm text-green-600 font-medium">
                    {bulkDeleteMessages.approved}
                  </p>
                )}
                {bulkDeleteMessages.rejected && (
                  <p className="text-center text-sm text-green-600 font-medium">
                    {bulkDeleteMessages.rejected}
                  </p>
                )}
                {bulkDeleteMessages.completed && (
                  <p className="text-center text-sm text-green-600 font-medium">
                    {bulkDeleteMessages.completed}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Admin Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <div>
                <h3 className="text-xl font-bold text-gray-800">Add New Admin</h3>
                <p className="text-xs text-gray-500 mt-0.5">Register a new HR/Admin account</p>
              </div>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setFormData({ fullName: '', email: '', password: '' });
                  setFormErrors({});
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleAddAdmin} className="p-6 space-y-5">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2.5 border ${
                    formErrors.fullName ? 'border-red-500' : 'border-gray-200'
                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors`}
                  placeholder="Enter full name"
                />
                {formErrors.fullName && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.fullName}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2.5 border ${
                    formErrors.email ? 'border-red-500' : 'border-gray-200'
                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors`}
                  placeholder="admin@example.com"
                />
                {formErrors.email && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2.5 border ${
                    formErrors.password ? 'border-red-500' : 'border-gray-200'
                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors`}
                  placeholder="Minimum 6 characters"
                />
                {formErrors.password && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.password}</p>
                )}
              </div>

              {/* Submit Error */}
              {formErrors.submit && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {formErrors.submit}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setFormData({ fullName: '', email: '', password: '' });
                    setFormErrors({});
                  }}
                  className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Adding...' : 'Add Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Remove Admin</h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to remove <span className="font-semibold text-gray-800">{deleteConfirm.fullName}</span>? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteAdmin(deleteConfirm._id)}
                  className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Self Delete Warning Modal */}
      {showSelfDeleteWarning && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 mb-4">
                <User className="h-6 w-6 text-yellow-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Cannot Remove Yourself</h3>
              <p className="text-sm text-gray-500 mb-6">
                You cannot remove yourself from the system. Please ask another administrator to remove your account if needed.
              </p>
              <button
                onClick={() => setShowSelfDeleteWarning(false)}
                className="w-full px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium"
              >
                Okay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audit Log Modal */}
      {selectedAdminForAudit && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <div>
                <h3 className="text-xl font-bold text-gray-800">Activity Log</h3>
                <p className="text-xs text-gray-500 mt-0.5">{selectedAdminForAudit.fullName}'s audit trail</p>
              </div>
              <button
                onClick={() => {
                  setSelectedAdminForAudit(null);
                  setAuditLogs([]);
                  setAuditSearchQuery('');
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Search Bar */}
            <div className="px-6 py-3 border-b border-gray-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  value={auditSearchQuery}
                  onChange={(e) => setAuditSearchQuery(e.target.value)}
                  placeholder="Search by Visa ID or Requestor Name..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                />
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {loadingAudit ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <div key={idx} className="animate-pulse bg-gray-100 rounded-lg h-24"></div>
                  ))}
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No activity logs found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {auditLogs
                    .filter(log => {
                      if (!auditSearchQuery.trim()) return true;
                      const query = auditSearchQuery.toLowerCase();
                      return (
                        log.visaId?.toLowerCase().includes(query) ||
                        log.requestorName?.toLowerCase().includes(query)
                      );
                    })
                    .map((log, idx) => (
                    <div
                      key={idx}
                      className="bg-gradient-to-br from-[#0014dc08] to-white border border-[#0014dc22] rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary">
                              {log.visaType}
                            </span>
                            <span className="text-xs text-gray-500">ID: {log.visaId?.slice(-6) || 'N/A'}</span>
                          </div>
                          <p className="text-sm font-medium text-gray-800 mb-1">{log.requestorName}</p>
                          <p className="text-sm text-gray-600">{log.action}</p>
                        </div>
                      </div>
                      <div className="text-xs text-gray-400 mt-2">
                        {new Date(log.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))}
                  {auditLogs.filter(log => {
                    if (!auditSearchQuery.trim()) return false;
                    const query = auditSearchQuery.toLowerCase();
                    return !(
                      log.visaId?.toLowerCase().includes(query) ||
                      log.requestorName?.toLowerCase().includes(query)
                    );
                  }).length === auditLogs.length && auditSearchQuery.trim() && (
                    <div className="text-center py-12">
                      <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 text-sm">No results found for "{auditSearchQuery}"</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminDashboardLayout>
  );
};

export default AdminSettings;
