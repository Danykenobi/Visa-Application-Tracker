import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS, BASE_URL } from '../../utils/apiPaths';
import { FileText } from 'lucide-react';

const statusPill = (status = 'Pending') => {
  const map = {
    Approved: 'bg-green-100 text-green-700',
    Pending: 'bg-yellow-100 text-yellow-700',
    Rejected: 'bg-red-100 text-red-700',
    'Not Started': 'bg-blue-100 text-blue-700',
  };
  return map[status] || 'bg-gray-100 text-gray-700';
};

const docList = [
  { key: 'cvUpload', label: 'Curriculum Vitae' },
  { key: 'photoUpload', label: 'Passport Photo' },
  { key: 'passportCopyUpload', label: 'Passport Copy' },
  { key: 'voeLetterUpload', label: 'VOE Letter' },
  { key: 'idCardUpload', label: 'ID Card' },
];

// Map upload field => status and approver fields
const docStatusField = {
  cvUpload: 'cvFileStatus',
  photoUpload: 'photoFileStatus',
  passportCopyUpload: 'passportCopyFileStatus',
  voeLetterUpload: 'voeLetterStatus',
  idCardUpload: 'idCardStatus',
};

const docApproverField = {
  cvUpload: 'cvFileApprover',
  photoUpload: 'photoFileApprover',
  passportCopyUpload: 'passportCopyFileApprover',
  voeLetterUpload: 'voeLetterFileApprover',
  idCardUpload: 'idCardApprover',
};

const docStatusPill = (status = 'Pending') => {
  const map = {
    Approved: 'bg-green-100 text-green-700',
    Pending: 'bg-yellow-100 text-yellow-700',
    Rejected: 'bg-red-100 text-red-700',
    Missing: 'bg-gray-100 text-gray-600',
  };
  return map[status] || 'bg-gray-100 text-gray-700';
};

const stageColor = (status = 'Not Started') => {
  const map = {
    Approved: 'bg-green-600',
    Pending: 'bg-yellow-500',
    Rejected: 'bg-red-600',
    'Not Started': 'bg-gray-300',
    'Not Applicable': 'bg-gray-200',
  };
  return map[status] || 'bg-gray-300';
};

const getStagesForType = (visaType) => {
  if (visaType === 'PVV') return ['doe', 'immigration', 'endorsement'];
  return ['doe', 'labor', 'immigration', 'endorsement'];
};

const stageLabel = {
  doe: 'Department of Energy (DOE)',
  labor: 'Labor',
  immigration: 'Immigration',
  endorsement: 'Endorsement'
};

// helper to determine approver for overall request status
const getOverallApprover = (r) => {
  if (!r) return null;
  const stagesForward = [
    { status: r.doeStatus, approver: r.doeApprover },
    { status: r.laborStatus, approver: r.laborApprover },
    { status: r.immigrationStatus, approver: r.immigrationApprover },
    { status: r.endorsementStatus, approver: r.endorsement },
  ];
  if (r.requestStatus === 'Rejected') {
    for (const s of stagesForward) {
      if (s.status === 'Rejected' && s.approver) return s.approver;
    }
  }
  if (r.requestStatus === 'Approved') {
    for (const s of [...stagesForward].reverse()) {
      if (s.status === 'Approved' && s.approver) return s.approver;
    }
  }
  return null;
};

const ViewVisaRequest = () => {
  const location = useLocation();
  const initialId = location.state?.id || null;

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(initialId);
  const [filterVisaType, setFilterVisaType] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Fetch all user requests
  useEffect(() => {
    let ignore = false;
    const fetchAll = async () => {
      if (loading) return;
      setLoading(true);
      try {
        const res = await axiosInstance.get(API_PATHS.USER_REQUEST.GET_ALL);
        if (!ignore && Array.isArray(res.data)) {
          setRequests(res.data);
          // Default selection: id from state or the most recent
          if (!selectedId && res.data.length > 0) {
            const sorted = [...res.data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setSelectedId(sorted[0]._id);
          }
        }
      } catch (e) {
        console.error('Failed to load requests', e);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchAll();
    return () => { ignore = true; };
  }, []);

  const selected = useMemo(() => requests.find(r => r._id === selectedId) || null, [requests, selectedId]);
  const [showRejectModal, setShowRejectModal] = useState(false);

  // Extract meaningful rejection reason(s) from auditLogs
  const getRejectionDetails = (visa) => {
    if (!visa || !Array.isArray(visa.auditLogs)) return null;

    // Prefer explicit visa-level rejection message
    const visaRej = visa.auditLogs.find(l => typeof l.action === 'string' && l.action.toLowerCase().includes('visa request rejected because'));
    if (visaRej) return { title: 'Request Rejected', reasons: [{ message: visaRej.action, actor: visaRej.actor, date: visaRej.date }] };

    // Collect document rejections first
    const docRejs = visa.auditLogs.filter(l => typeof l.action === 'string' && /document.*rejected/i.test(l.action));
    if (docRejs.length > 0) {
      return {
        title: 'Document Rejection(s)',
        reasons: docRejs.map(l => ({ message: l.action, actor: l.actor, date: l.date }))
      };
    }

    // Then approval stage rejections
    const stageRejs = visa.auditLogs.filter(l => typeof l.action === 'string' && /stage.*rejected/i.test(l.action));
    if (stageRejs.length > 0) {
      return {
        title: 'Approval Stage Rejection(s)',
        reasons: stageRejs.map(l => ({ message: l.action, actor: l.actor, date: l.date }))
      };
    }

    // Fallback: any auditLog with Rejected
    const anyRej = visa.auditLogs.filter(l => typeof l.action === 'string' && /rejected/i.test(l.action));
    if (anyRej.length > 0) {
      return {
        title: 'Rejection Details',
        reasons: anyRej.map(l => ({ message: l.action, actor: l.actor, date: l.date }))
      };
    }

    return null;
  };

  // Filter requests based on selected visa type
  const filteredRequests = useMemo(() => {
    let list = requests;
    if (filterVisaType !== 'All') {
      list = list.filter(r => r.visaType === filterVisaType);
    }
    if (filterStatus !== 'All') {
      list = list.filter(r => r.requestStatus === filterStatus);
    }
    return list;
  }, [requests, filterVisaType, filterStatus]);

  const getFileUrl = (p) => {
    if (!p) return null;
    if (p.startsWith('http')) return p;
    // Ensure single slash between base and path
    const base = BASE_URL?.replace(/\/$/, '') || '';
    const path = p.startsWith('/') ? p : `/${p}`;
    return `${base}${path}`;
  };

  const handleDownloadPDF = async () => {
    if (!selected) return;
    try {
      const response = await axiosInstance.get(API_PATHS.USER_REQUEST.DOWNLOAD_PDF(selected._id), {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Visa_Request_${selected.visaType}_${selected.fullName.replace(/\s+/g, '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('PDF download failed:', error);
      alert('Failed to download PDF. Please try again.');
    }
  };

  const navigate = useNavigate();

  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center text-center py-16">
      <div className="w-20 h-20 rounded-2xl bg-[#0014dc08] border border-[#0014dc22] flex items-center justify-center mb-6">
        <FileText className="w-10 h-10 text-primary/40" />
      </div>
      <h3 className="text-xl font-semibold mb-2">No Visa Requests Yet</h3>
      <p className="text-sm text-gray-500 max-w-md mb-6">You haven't created any visa requests. Start a new application to track approvals and upload required documents.</p>
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/visaRequest', { state: { openCreate: true } })}
          className="px-6 py-3 rounded-lg bg-primary text-white text-sm font-medium shadow-sm hover:bg-primary/90 transition"
        >
          Create Request
        </button>
        <Link to="/home" className="text-sm text-primary underline">Go Back Home</Link>
      </div>
    </div>
  );

  return (
    <DashboardLayout activeMenu="View Request">
      <div className="w-full max-w-[1800px] mx-auto flex flex-col gap-6 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6">
        {/* Top: Horizontal scroll list of requests */}
        <div className="bg-white rounded-xl border border-gray-200/50 p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-3 gap-3">
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-semibold tracking-wide text-primary">Your Visa Requests</h3>
              <div className="text-xs text-gray-400">showing {filteredRequests.length} of {requests.length}</div>
            </div>
            <div className="flex items-center gap-3">
              {/* Visa Type Filter Dropdown */}
              <select
                value={filterVisaType}
                onChange={(e) => setFilterVisaType(e.target.value)}
                className="px-4 py-2 text-sm border border-[#0014dc22] rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-[#0014dc08]"
              >
                <option value="All" className="text-[#0014dc]">All Visa Types</option>
                <option value="PVV">PVV</option>
                <option value="SAWP">SAWP</option>
                <option value="LPA">LPA</option>
              </select>
              {/* Status Filter Dropdown */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 text-sm border border-[#0014dc22] rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-[#0014dc08]"
              >
                <option value="All" className="text-[#0014dc]">All Statuses</option>
                <option value="Not Started">Not Started</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
              {/* Reset Button (only show if a filter is applied) */}
              {(filterVisaType !== 'All' || filterStatus !== 'All') && (
                <button
                  type="button"
                  onClick={() => { setFilterVisaType('All'); setFilterStatus('All'); }}
                  className="px-4 py-2 text-sm rounded-lg border border-[#0014dc22] bg-white hover:bg-primary hover:text-white transition"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
          {/* Horizontal cards: responsive width; clamp per card, show 4 then scroll */}
          <div className="visa-row-wrapper">
            <div className="visa-row">
              {(loading ? Array.from({ length: 4 }) : filteredRequests).map((req, idx) => (
                <div
                  key={req?._id || idx}
                  className={`visa-card rounded-xl border ${selectedId === req?._id ? 'border-primary' : 'border-gray-200'} bg-white shadow-gray-200/50`}
                >
                {loading ? (
                  <div className="p-4 animate-pulse">
                    <div className="h-4 bg-gray-100 rounded w-24 mb-3" />
                    <div className="h-3 bg-gray-100 rounded w-40 mb-2" />
                    <div className="h-3 bg-gray-100 rounded w-28 mb-2" />
                    <div className="h-6 bg-gray-100 rounded w-20" />
                  </div>
                ) : (
                  <button
                    onClick={() => setSelectedId(req._id)}
                    className="w-full text-left p-4 hover:bg-gray-50 rounded-xl"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-3 py-1 rounded-lg font-light text-xs bg-[#0014dc22] text-primary">{req.visaType}</span>
                      <span className={`px-2.5 py-1 rounded-md text-[11px] font-medium ${statusPill(req.requestStatus)}`}>{req.requestStatus}</span>
                    </div>
                    <div className="text-sm font-medium">{req.fullName}</div>
                    <div className="text-[12px] text-gray-500">{new Date(req.createdAt).toLocaleDateString()}</div>
                  </button>
                )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom: Selected request detail or empty state */}
        <div className="bg-white rounded-xl border border-gray-200/50 p-4">
          {/* Show unified empty state if no requests and not loading */}
          {(!loading && requests.length === 0) ? (
            <EmptyState />
          ) : (
          <div className="flex flex-col gap-8">
            {/* Details Section */}
            <div>
              <div className="border-b border-gray-100 pb-3 mb-4 flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Request Details</h3>
                  <p className="text-xs text-gray-400">Specific info for the selected request</p>
                  {selected && (
                    <div className="mt-3 flex items-center gap-2 flex-wrap">
                      <span className="px-3 py-1 rounded-lg font-light text-xs bg-[#0014dc22] text-primary">{selected.visaType}</span>
                      {/* Clickable Reject pill: opens modal with reasons */}
                      {selected.requestStatus === 'Rejected' ? (
                        <button
                          onClick={() => setShowRejectModal(true)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-medium flex items-center gap-2 shadow-sm transition ${statusPill(selected.requestStatus)}`}
                          title="View rejection details"
                        >
                          <span className="font-semibold">{selected.requestStatus}</span>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-red-700" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M18 10c0 4.418-3.582 8-8 8s-8-3.582-8-8 3.582-8 8-8 8 3.582 8 8zm-9-3a1 1 0 112 0v4a1 1 0 11-2 0V7zm1 8a1.25 1.25 0 100-2.5 1.25 1.25 0 000 2.5z" clipRule="evenodd" />
                          </svg>
                        </button>
                      ) : (
                        <span className={`px-2.5 py-1 rounded-md text-[11px] font-medium ${statusPill(selected.requestStatus)}`}>{selected.requestStatus}</span>
                      )}
                      {(['Approved','Rejected'].includes(selected.requestStatus)) && getOverallApprover(selected) && (
                        <span className="text-[11px] text-gray-500 ml-1">
                          {selected.requestStatus} by: <span className="font-medium text-gray-700">{getOverallApprover(selected)}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
                {selected && (
                  <button
                    onClick={handleDownloadPDF}
                    className="flex items-center gap-2 px-4 py-2 bg-[#0014dc22] text-primary border border-primary text-sm font-medium rounded-lg transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download PDF
                  </button>
                )}
              </div>
              {loading && !selected ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="bg-gray-100 rounded-lg h-24" />
                  ))}
                </div>
              ) : selected ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { k: 'visaType', l: 'Visa Type' },
                    { k: 'fullName', l: 'Full Name' },
                    { k: 'ginNumber', l: 'GIN Number' },
                    { k: 'businessLine', l: 'Business Line' },
                    { k: 'passportExpiryDate', l: 'Passport Expiry Date', f: (v) => v && new Date(v).toLocaleDateString() },
                    { k: 'homeAddress', l: 'Home Address' },
                    { k: 'visitingCountry', l: 'Visiting Country' },
                    { k: 'reasonOfVisit', l: 'Reason Of Visit' },
                    { k: 'expectedEntryDate', l: 'Expected Entry Date', f: (v) => v && new Date(v).toLocaleDateString() },
                    { k: 'returnValidity', l: 'Return Validity' },
                    { k: 'contractID', l: 'Contract ID' },
                    { k: 'createdAt', l: 'Submitted On', f: (v) => new Date(v).toLocaleString() },
                  ].map(({ k, l, f }) => (
                    <div key={k} className="bg-[#0014dc08] rounded-lg p-4 border border-[#0014dc22]">
                      <div className="text-[11px] uppercase tracking-wide text-[#0014dc] mb-1">{l}</div>
                      <div className="text-sm text-gray-800 break-words">
                        {(f ? f(selected[k]) : selected[k]) || <span className="text-gray-400">—</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-400">
                  {loading
                    ? 'Loading details…'
                    : requests.length === 0
                      ? 'No data found.'
                      : 'Select a request above to view details.'}
                </div>
              )}
            </div>

            {/* Approval Stages Section */}
            {selected && (
              <div>
                <div className="border-b border-gray-100 pb-3 mb-4">
                  <h3 className="text-lg font-semibold">Approval Stages</h3>
                  <p className="text-xs text-gray-400">Progress through required approval workflow</p>
                </div>
                <div className="flex flex-col gap-6">
                  {getStagesForType(selected.visaType).map((s, idx) => {
                    const statusField = `${s}Status`;
                    const approverField = s === 'endorsement' ? 'endorsement' : `${s}Approver`;
                    const timestampField = {
                      doe: 'dateOfApprovalDOE',
                      labor: 'dateOfApprovalLabor',
                      immigration: 'dateOfApprovalImmigration',
                      endorsement: 'dateOfEndorsement',
                    }[s];
                    const status = selected[statusField];
                    const approver = selected[approverField];
                    const timestamp = selected[timestampField];
                    
                    const pillText = (['Approved','Rejected'].includes(status) && approver)
                      ? `${status} by ${approver}`
                      : status;
                    
                    return (
                      <div key={s} className="flex items-start gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-5 h-5 rounded-full ${stageColor(status)} border-2 border-white shadow`}></div>
                          {idx !== getStagesForType(selected.visaType).length - 1 && (
                            <div className="w-[2px] flex-1 bg-gray-200 my-1 min-h-[20px]"></div>
                          )}
                        </div>
                        <div className="flex-1 p-3 rounded-lg border border-gray-200/70 bg-white">
                          <div className="flex items-center justify-between mb-1">
                            <div className="text-sm font-medium">{stageLabel[s]}</div>
                            <div className="flex items-center gap-2">
                                      <span
                                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium ${statusPill(status)} whitespace-nowrap ${status === 'Rejected' ? 'cursor-pointer shadow-inner' : ''}`}
                                        title={status === 'Rejected' ? 'Click to view rejection details' : ''}
                                        onClick={() => { if (status === 'Rejected') setShowRejectModal(true); }}
                                      >
                                        {pillText}
                                      </span>
                                      {timestamp && (
                                        <div className="text-[11px] text-primary bg-primary/10 px-2.5 py-1 rounded-md">{new Date(timestamp).toLocaleString()}</div>
                                      )}
                                    </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Documents Section (stacked under details) */}
            <div>
              <div className="border-b border-gray-100 pb-3 mb-4">
                <h3 className="text-lg font-semibold">Documents</h3>
                <p className="text-xs text-gray-400">Uploaded files for this request</p>
              </div>
              {loading && !selected ? (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-2 gap-5 animate-pulse">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="rounded-xl border border-gray-100 bg-gray-50 overflow-hidden">
                      <div className="h-28 bg-gray-100" />
                      <div className="p-3 flex items-center justify-between gap-3">
                        <div className="space-y-2 w-full">
                          <div className="h-4 w-32 bg-gray-100 rounded" />
                          <div className="h-3 w-20 bg-gray-100 rounded" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : !selected ? (
                <div className="text-sm text-gray-400">
                  {requests.length === 0 ? 'No data found.' : 'Select a request above to view documents.'}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-2 gap-5">
                  {docList.map(({ key, label }) => {
                    const fileUrl = selected ? getFileUrl(selected[key]) : null;
                    const uploaded = Boolean(selected && selected[key]);
                    const status = selected ? (uploaded ? (selected[docStatusField[key]] || 'Pending') : 'Missing') : 'Missing';
                    const approver = selected ? selected[docApproverField[key]] : null;
                    return (
                      <div key={key} className="rounded-xl border border-[#0014dc22] bg-white shadow-[0_1px_0_rgba(0,0,0,0.02)] overflow-hidden">
                        <div className="h-28 bg-[#0014dc08] flex items-center justify-center text-gray-300">
                          <FileText className={`w-8 h-8 ${uploaded ? 'text-[#0014dc44]' : 'text-gray-200'}`} />
                        </div>
                        <div className="p-3 flex items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-medium">{label}</div>
                            <div className="text-[11px] text-gray-500">{uploaded ? 'Uploaded' : 'Missing'}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2.5 py-1 rounded-md text-[11px] font-medium ${docStatusPill(status)} ${status === 'Rejected' ? 'cursor-pointer shadow-inner' : ''}`}
                              onClick={() => { if (status === 'Rejected') setShowRejectModal(true); }}
                              title={status === 'Rejected' ? 'Click to view why this request was rejected' : ''}
                            >
                              {status}
                            </span>
                            {(status === 'Approved' || status === 'Rejected') && approver && (
                              <span className="text-[11px] text-gray-500 hidden md:inline">{status} by: <span className="font-medium text-gray-700">{approver}</span></span>
                            )}
                            <a
                              href={uploaded ? fileUrl : undefined}
                              target="_blank"
                              rel="noreferrer"
                              className={`text-white text-xs font-medium px-4 py-2 rounded-md ${uploaded ? 'bg-[#0014dc] hover:bg-primary/90' : 'bg-gray-300 cursor-not-allowed'}`}
                              onClick={(e) => { if (!uploaded) e.preventDefault(); }}
                            >
                              View File
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          )}
        </div>
      </div>
      {/* Rejection Details Modal */}
      {showRejectModal && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowRejectModal(false)} />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-2xl mx-4 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-red-600">Why was this request rejected?</h3>
                <p className="text-sm text-gray-500 mt-1">We show the most relevant rejection entries from the review audit log.</p>
              </div>
              <div>
                <button onClick={() => setShowRejectModal(false)} className="text-sm text-gray-500 hover:text-gray-700">Close</button>
              </div>
            </div>
            <div className="mt-4 space-y-3 max-h-[60vh] overflow-auto">
              {(() => {
                const details = getRejectionDetails(selected);
                if (!details) return <div className="text-sm text-gray-500">No rejection details found.</div>;
                return (
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-3">{details.title}</div>
                    <div className="space-y-3">
                      {details.reasons.map((r, i) => (
                        <div key={i} className="p-3 border border-gray-100 rounded-lg bg-[#fffaf9]">
                          <div className="text-sm text-gray-800 mb-1">{r.message}</div>
                          <div className="text-[12px] text-gray-500">By: <span className="font-medium text-gray-700">{r.actor || 'System'}</span> • {r.date ? new Date(r.date).toLocaleString() : ''}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ViewVisaRequest;
