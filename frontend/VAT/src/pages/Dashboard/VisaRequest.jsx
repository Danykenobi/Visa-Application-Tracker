import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import VisaOverview from '../../components/visa/VisaOverview';
import CreateVisaRequestModal from '../../components/visa/CreateVisaRequestModal';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import { FaFileAlt } from "react-icons/fa";
import { MdOutlineArrowForwardIos } from "react-icons/md";
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';

  
const VisaRequest = () => {
  const location = useLocation();
  const [visaData, setVisaData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDeleteAlert, setOpenDeleteAlert] = useState({
    show: false,
    data: null,
  });
  const [openAddVisaModal, setOpenAddVisaModal] = useState(false)
  const [selectedVisaType, setSelectedVisaType] = useState('')

  // Get all visa details
  const fetchVisaDetails = async () => {
    if (loading) return;

    setLoading(true);

    try {
      const response = await axiosInstance.get(
        `${API_PATHS.USER_REQUEST.GET_ALL}`
      );

      if (response.data) {
        setVisaData(response.data);
      }
    } catch (error) {
      console.log("Something went wrong", error)
    } finally {
      setLoading(false);
    }
  };

  // Handle add visa 
  const handleAddVisa = async (visa) => {};

  // Delete visa
  const deleteVisa = async (id) => {};

  //handle download visa data
  const handleDownloadVisaDetails = async () => {};

  // Handle successful visa creation
  const handleVisaSuccess = () => {
    fetchVisaDetails(); // Refresh the visa list
  };

  const statusColors = {
    Approved: "bg-green-100 text-green-700",
    Pending: "bg-yellow-100 text-yellow-700",
    Rejected: "bg-red-100 text-red-700",
    "Not Started": "bg-blue-100 text-blue-700",
  };

  useEffect(() => {
    fetchVisaDetails();
    
    // Check if we came from VisaInfo page with a visa type
    if (location.state?.visaType) {
      setSelectedVisaType(location.state.visaType);
      setOpenAddVisaModal(true);
    }

    // Auto-open create modal if requested via navigation state
    if (location.state?.openCreate) {
      setOpenAddVisaModal(true);
    }

    return () => {};
  }, [location]);

  const navigate = useNavigate();

  // Skeleton layout while loading
  if (loading) {
    return (
      <DashboardLayout activeMenu="Visa Request">
        <div className="w-full max-w-[1800px] mx-auto flex flex-col gap-6 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6">
          <div className="grid grid-cols-1 gap-6">
            {/* Overview Skeleton */}
            <div className="bg-white rounded-xl border border-gray-200/50 p-6">
              <div className="flex items-center justify-between mb-6 animate-pulse">
                <div>
                  <div className="h-4 w-40 bg-gray-100 rounded mb-2" />
                  <div className="h-8 w-24 bg-gray-100 rounded" />
                </div>
                <div className="h-10 w-32 bg-gray-100 rounded" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="rounded-2xl border border-gray-100 bg-gradient-to-br from-gray-50 to-white p-5 flex flex-col animate-pulse">
                    <div className="h-3 w-16 bg-gray-100 rounded mb-4" />
                    <div className="h-10 w-full bg-gray-100 rounded mb-4" />
                    <div className="h-2 w-full bg-gray-100 rounded" />
                  </div>
                ))}
              </div>
            </div>

            {/* Latest Visa Requests Skeleton */}
            <div className="bg-white rounded-xl border border-gray-200/50 pb-8 w-full overflow-hidden">
              <div className="px-4 pt-5 pb-1 flex items-center justify-between animate-pulse">
                <div className="h-5 w-48 bg-gray-100 rounded" />
                <div className="h-8 w-24 bg-gray-100 rounded" />
              </div>
              <div className="max-h-[500px] overflow-y-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr className="animate-pulse">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <th key={i} className="py-3 px-2">
                          <div className="h-3 w-20 bg-gray-100 rounded" />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: 5 }).map((_, r) => (
                      <tr key={r} className="border-b border-gray-50 animate-pulse" style={{ minHeight: '60px' }}>
                        {Array.from({ length: 6 }).map((_, c) => (
                          <td key={c} className="py-3 px-2">
                            <div className={`bg-gray-100 rounded ${c === 0 ? 'h-6 w-24' : c === 5 ? 'h-4 w-4' : 'h-4 w-32'}`}></div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activeMenu="Visa Request">
      <div className="w-full max-w-[1800px] mx-auto flex flex-col gap-6 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6">
        <div className="grid grid-cols-1 gap-6">
          <div className="">
            <VisaOverview
              visa={visaData}
              onAddVisa={() => setOpenAddVisaModal(true)}
            />
          </div>
          <div>
            <div className="bg-white rounded-xl border border-gray-200/50 pb-8 w-full overflow-hidden">
              <div className="px-4 pt-5 pb-1 flex items-center justify-between">
                <div>
                  <h5 className="text-lg font-semibold">Latest Visa Requests</h5>
                  <p className="text-xs text-gray-400 mt-0.5">Your 5 most recent visa request submissions</p>
                </div>
                {/* Add Download / Actions here if desired */}
              </div>
              <div className="max-h-[500px] overflow-y-auto">
                <table className="w-full text-left border-spacing-y-1">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="py-3 px-6 font-medium text-sm border-r border-gray-100">Visa Type</th>
                      <th className="py-3 px-2 font-medium text-sm border-r border-gray-100">Full Name</th>
                      <th className="py-3 px-2 font-medium text-sm border-r border-gray-100">Date</th>
                      <th className="py-3 px-2 font-medium text-sm border-r border-gray-100">Documents</th>
                      <th className="py-3 px-2 font-medium text-sm">Status</th>
                      <th className="py-3 px-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {([...visaData].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)).map(req => (
                      <tr
                        className="hover:bg-gray-100 transition rounded cursor-pointer border-b border-gray-50"
                        style={{ minHeight: "60px" }}
                        key={req._id}
                        onClick={() => navigate('/viewVisaRequest', { state: { id: req._id }})}
                      >
                        <td className="py-3 px-6">
                          <span className="px-3 py-1 rounded-lg font-light text-sm bg-[#0014dc22] text-primary">
                            {req.visaType}
                          </span>
                        </td>
                        <td className="py-3 px-2 font-light text-sm">{req.fullName}</td>
                        <td className="py-3 px-2 font-light text-sm underline">{(new Date(req.createdAt)).toLocaleDateString()}</td>
                        <td className="py-3 px-2 flex gap-2">
                          {req.cvUpload && <FaFileAlt className="text-gray-600" />}
                          {req.photoUpload && <FaFileAlt className="text-gray-400" />}
                          {req.passportCopyUpload && <FaFileAlt className="text-blue-400" />}
                          {req.voeLetterUpload && <FaFileAlt className="text-red-400" />}
                          {req.idCardUpload && <FaFileAlt className="text-purple-400" />}
                        </td>
                        <td className="py-3 px-2">
                          <span className={`px-3 py-1 rounded-lg font-medium text-xs ${statusColors[req.requestStatus] || "bg-gray-200 text-gray-800"}`}>
                            {req.requestStatus}
                          </span>
                        </td>
                        <td className="py-3 px-3"><MdOutlineArrowForwardIos className="text-gray-400" /></td>
                      </tr>
                    ))}
                    {/* Add blank rows for visual balance if fewer than 5 */}
                    {visaData.length < 5 &&
                      Array.from({ length: 5 - visaData.length }).map((_, idx) => (
                        <tr key={`blank_row_${idx}`} className="opacity-0 pointer-events-none select-none">
                          <td colSpan={6}>&nbsp;</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Create Visa Request Modal */}
      <CreateVisaRequestModal
        isOpen={openAddVisaModal}
        onClose={() => {
          setOpenAddVisaModal(false);
          setSelectedVisaType('');
        }}
        onSuccess={handleVisaSuccess}
        initialVisaType={selectedVisaType}
      />
    </DashboardLayout>
  );
};

export default VisaRequest;
