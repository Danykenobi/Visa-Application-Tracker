import React, { useState, useEffect } from 'react';
import { X, Upload, CheckCircle, FileText, Image as ImageIcon, FileCheck } from 'lucide-react';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import toast from 'react-hot-toast';

const CreateVisaRequestModal = ({ isOpen, onClose, onSuccess, initialVisaType = '' }) => {
  const [step, setStep] = useState(1); // 1: Form, 2: Success
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    visaType: initialVisaType,
    fullName: '',
    ginNumber: '',
    businessLine: '',
    passportExpiryDate: '',
    homeAddress: '',
    visitingCountry: '',
    reasonOfVisit: '',
    expectedEntryDate: '',
    returnValidity: '',
    contractID: ''
  });

  const [files, setFiles] = useState({
    cvUpload: null,
    photoUpload: null,
    passportCopyUpload: null,
    voeLetterUpload: null,
    idCardUpload: null
  });

  // Update visa type when initialVisaType prop changes
  useEffect(() => {
    if (initialVisaType) {
      setFormData(prev => ({
        ...prev,
        visaType: initialVisaType
      }));
    }
  }, [initialVisaType]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e, fieldName) => {
    const file = e.target.files[0];
    if (file) {
      setFiles(prev => ({
        ...prev,
        [fieldName]: file
      }));
    }
  };

  const validateForm = () => {
    const requiredFields = [
      'visaType', 'fullName', 'ginNumber', 'businessLine',
      'passportExpiryDate', 'homeAddress', 'visitingCountry',
      'reasonOfVisit', 'expectedEntryDate', 'returnValidity'
    ];

    for (let field of requiredFields) {
      if (!formData[field]) {
        toast.error(`Please fill in ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
        return false;
      }
    }

    // Check if all files are uploaded
    const requiredFiles = ['cvUpload', 'photoUpload', 'passportCopyUpload', 'voeLetterUpload', 'idCardUpload'];
    for (let fileField of requiredFiles) {
      if (!files[fileField]) {
        toast.error(`Please upload ${fileField.replace(/([A-Z])/g, ' $1').replace('Upload', '').toLowerCase()}`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);

    try {
      const submitData = new FormData();
      
      // Append all form fields
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          submitData.append(key, formData[key]);
        }
      });

      // Append all files
      Object.keys(files).forEach(key => {
        if (files[key]) {
          submitData.append(key, files[key]);
        }
      });

      const response = await axiosInstance.post(API_PATHS.VISA.ADD, submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data) {
        setStep(2); // Show success screen
        toast.success('Visa request created successfully!');
        setTimeout(() => {
          onSuccess();
          handleClose();
        }, 2000);
      }
    } catch (error) {
      console.error('Error creating visa request:', error);
      toast.error(error.response?.data?.message || 'Failed to create visa request');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      visaType: initialVisaType,
      fullName: '',
      ginNumber: '',
      businessLine: '',
      passportExpiryDate: '',
      homeAddress: '',
      visitingCountry: '',
      reasonOfVisit: '',
      expectedEntryDate: '',
      returnValidity: '',
      contractID: ''
    });
    setFiles({
      cvUpload: null,
      photoUpload: null,
      passportCopyUpload: null,
      voeLetterUpload: null,
      idCardUpload: null
    });
    setStep(1);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden animate-in fade-in zoom-in duration-300">
        {step === 1 ? (
          <>
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-purple-600 px-6 py-5 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-white">Create New Visa Request</h2>
                <p className="text-white/80 text-sm mt-1">Fill in all required information</p>
              </div>
              <button
                onClick={handleClose}
                className="text-white hover:bg-white/20 rounded-full p-2 transition"
              >
                <X size={24} />
              </button>
            </div>

            {/* Form Content */}
            <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-140px)]">
              <div className="px-6 py-6 space-y-6">
                {/* Personal Information Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-primary font-bold">1</span>
                    </div>
                    Personal Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        Visa Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="visaType"
                        value={formData.visaType}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                      >
                        <option value="">Select Visa Type</option>
                        <option value="PVV">PVV</option>
                        <option value="SAWP">SAWP</option>
                        <option value="LPA">LPA</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder="Enter your full name"
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        GIN Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="ginNumber"
                        value={formData.ginNumber}
                        onChange={handleInputChange}
                        placeholder="Enter GIN number"
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        Business Line <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="businessLine"
                        value={formData.businessLine}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                      >
                        <option value="">Select Business Line</option>
                        <option value="MSP">MSP</option>
                        <option value="RPF">RPF</option>
                        <option value="D&I">D&I</option>
                        <option value="WEC">WEC</option>
                        <option value="PRS">PRS</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        Passport Expiry Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        name="passportExpiryDate"
                        value={formData.passportExpiryDate}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        Home Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="homeAddress"
                        value={formData.homeAddress}
                        onChange={handleInputChange}
                        placeholder="Enter your home address"
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                      />
                    </div>
                  </div>
                </div>

                {/* Travel Information Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-primary font-bold">2</span>
                    </div>
                    Travel Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        Visiting Country <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="visitingCountry"
                        value={formData.visitingCountry}
                        onChange={handleInputChange}
                        placeholder="Enter visiting country"
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        Expected Entry Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        name="expectedEntryDate"
                        value={formData.expectedEntryDate}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        Reason of Visit <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        name="reasonOfVisit"
                        value={formData.reasonOfVisit}
                        onChange={handleInputChange}
                        placeholder="Enter reason of visit"
                        rows="3"
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition resize-none"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        Return Validity <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="returnValidity"
                        value={formData.returnValidity}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                      >
                        <option value="">Select Return Validity</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                        <option value="Maybe">Maybe</option>
                      </select>
                    </div>

                    {(formData.visaType === 'SAWP' || formData.visaType === 'LPA') && (
                      <div>
                        <label className="text-sm font-medium text-gray-700 block mb-2">
                          Contract ID
                        </label>
                        <input
                          type="number"
                          name="contractID"
                          value={formData.contractID}
                          onChange={handleInputChange}
                          placeholder="Enter contract ID"
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Document Upload Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-primary font-bold">3</span>
                    </div>
                    Required Documents
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* CV Upload */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        CV <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                          <input
                            type="file"
                            onChange={(e) => handleFileChange(e, 'cvUpload')}
                            className="hidden"
                            id="cvUpload"
                            accept=".pdf,.jpg,.jpeg,.png"
                          />
                        <label
                          htmlFor="cvUpload"
                          className={`flex items-center justify-between px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer transition ${
                            files.cvUpload
                              ? 'border-green-400 bg-green-50'
                              : 'border-gray-300 bg-gray-50 hover:border-primary hover:bg-primary/5'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {files.cvUpload ? (
                              <FileCheck className="text-green-600" size={20} />
                            ) : (
                              <FileText className="text-gray-400" size={20} />
                            )}
                            <span className="text-sm text-gray-600">
                              {files.cvUpload ? files.cvUpload.name : 'Upload CV'}
                            </span>
                          </div>
                          {!files.cvUpload && <Upload size={18} className="text-gray-400" />}
                        </label>
                      </div>
                    </div>

                    {/* Photo Upload */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        Photo <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                          <input
                            type="file"
                            onChange={(e) => handleFileChange(e, 'photoUpload')}
                            className="hidden"
                            id="photoUpload"
                            accept=".pdf,.jpg,.jpeg,.png"
                          />
                        <label
                          htmlFor="photoUpload"
                          className={`flex items-center justify-between px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer transition ${
                            files.photoUpload
                              ? 'border-green-400 bg-green-50'
                              : 'border-gray-300 bg-gray-50 hover:border-primary hover:bg-primary/5'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {files.photoUpload ? (
                              <FileCheck className="text-green-600" size={20} />
                            ) : (
                              <ImageIcon className="text-gray-400" size={20} />
                            )}
                            <span className="text-sm text-gray-600">
                              {files.photoUpload ? files.photoUpload.name : 'Upload Photo'}
                            </span>
                          </div>
                          {!files.photoUpload && <Upload size={18} className="text-gray-400" />}
                        </label>
                      </div>
                    </div>

                    {/* Passport Copy Upload */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        Passport Copy <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                          <input
                            type="file"
                            onChange={(e) => handleFileChange(e, 'passportCopyUpload')}
                            className="hidden"
                            id="passportCopyUpload"
                            accept=".pdf,.jpg,.jpeg,.png"
                          />
                        <label
                          htmlFor="passportCopyUpload"
                          className={`flex items-center justify-between px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer transition ${
                            files.passportCopyUpload
                              ? 'border-green-400 bg-green-50'
                              : 'border-gray-300 bg-gray-50 hover:border-primary hover:bg-primary/5'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {files.passportCopyUpload ? (
                              <FileCheck className="text-green-600" size={20} />
                            ) : (
                              <FileText className="text-gray-400" size={20} />
                            )}
                            <span className="text-sm text-gray-600">
                              {files.passportCopyUpload ? files.passportCopyUpload.name : 'Upload Passport Copy'}
                            </span>
                          </div>
                          {!files.passportCopyUpload && <Upload size={18} className="text-gray-400" />}
                        </label>
                      </div>
                    </div>

                    {/* VOE Letter Upload */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        VOE Letter <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                          <input
                            type="file"
                            onChange={(e) => handleFileChange(e, 'voeLetterUpload')}
                            className="hidden"
                            id="voeLetterUpload"
                            accept=".pdf,.jpg,.jpeg,.png"
                          />
                        <label
                          htmlFor="voeLetterUpload"
                          className={`flex items-center justify-between px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer transition ${
                            files.voeLetterUpload
                              ? 'border-green-400 bg-green-50'
                              : 'border-gray-300 bg-gray-50 hover:border-primary hover:bg-primary/5'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {files.voeLetterUpload ? (
                              <FileCheck className="text-green-600" size={20} />
                            ) : (
                              <FileText className="text-gray-400" size={20} />
                            )}
                            <span className="text-sm text-gray-600">
                              {files.voeLetterUpload ? files.voeLetterUpload.name : 'Upload VOE Letter'}
                            </span>
                          </div>
                          {!files.voeLetterUpload && <Upload size={18} className="text-gray-400" />}
                        </label>
                      </div>
                    </div>

                    {/* ID Card Upload */}
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        ID Card <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                          <input
                            type="file"
                            onChange={(e) => handleFileChange(e, 'idCardUpload')}
                            className="hidden"
                            id="idCardUpload"
                            accept=".pdf,.jpg,.jpeg,.png"
                          />
                        <label
                          htmlFor="idCardUpload"
                          className={`flex items-center justify-between px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer transition ${
                            files.idCardUpload
                              ? 'border-green-400 bg-green-50'
                              : 'border-gray-300 bg-gray-50 hover:border-primary hover:bg-primary/5'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {files.idCardUpload ? (
                              <FileCheck className="text-green-600" size={20} />
                            ) : (
                              <FileText className="text-gray-400" size={20} />
                            )}
                            <span className="text-sm text-gray-600">
                              {files.idCardUpload ? files.idCardUpload.name : 'Upload ID Card'}
                            </span>
                          </div>
                          {!files.idCardUpload && <Upload size={18} className="text-gray-400" />}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition font-medium"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-primary to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Submitting...
                    </span>
                  ) : (
                    'Submit Request'
                  )}
                </button>
              </div>
            </form>
          </>
        ) : (
          /* Success Screen */
          <div className="flex flex-col items-center justify-center py-16 px-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 animate-bounce">
              <CheckCircle className="text-green-600" size={48} />
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Request Submitted!</h2>
            <p className="text-gray-600 text-center mb-8 max-w-md">
              Your visa request has been successfully submitted. You can track its progress in your dashboard.
            </p>
            <button
              onClick={handleClose}
              className="px-8 py-3 bg-gradient-to-r from-primary to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateVisaRequestModal;
