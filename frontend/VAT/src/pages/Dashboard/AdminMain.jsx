import React, { useEffect, useMemo, useState } from 'react';
import AdminDashboardLayout from "../../components/layouts/AdminDashboardLayout";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS, BASE_URL } from '../../utils/apiPaths';
import { FileText, Lock, Unlock, Check, RotateCcw } from 'lucide-react';

// Document config
const docList = [
  { key: 'cvUpload', label: 'Curriculum Vitae', docType: 'cv' },
  { key: 'photoUpload', label: 'Passport Photo', docType: 'photo' },
  { key: 'passportCopyUpload', label: 'Passport Copy', docType: 'passportCopy' },
  { key: 'voeLetterUpload', label: 'VOE Letter', docType: 'voeLetter' },
  { key: 'idCardUpload', label: 'ID Card', docType: 'idCard' },
];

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

const statusPill = (status = 'Pending') => {
  const map = {
    Approved: 'bg-green-100 text-green-700',
    Pending: 'bg-yellow-100 text-yellow-700',
    Rejected: 'bg-red-100 text-red-700',
    'Not Started': 'bg-blue-100 text-blue-700',
  };
  return map[status] || 'bg-gray-100 text-gray-700';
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

// Stages by visa type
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

const AdminMain = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [filterVisaType, setFilterVisaType] = useState('All');
  const [filterRequestStatus, setFilterRequestStatus] = useState('All');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchAllRequests = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await axiosInstance.get(API_PATHS.ADMIN.GET_ALL_VISA);
      if (Array.isArray(res.data)) {
        setRequests(res.data);
        if (!selectedId && res.data.length) setSelectedId(res.data[0]._id);
      }
    } catch (e) {
      console.error('Failed to fetch visa requests', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAllRequests(); }, []);

  const selected = useMemo(() => {
    const req = requests.find(r => r._id === selectedId) || null;
    if (req) {
      console.log('Selected visa request:', req);
      console.log('DOE timestamp:', req.dateOfApprovalDOE);
      console.log('Labor timestamp:', req.dateOfApprovalLabor);
      console.log('Immigration timestamp:', req.dateOfApprovalImmigration);
      console.log('Endorsement timestamp:', req.dateOfEndorsement);
    }
    return req;
  }, [requests, selectedId]);
  const [showRejectModal, setShowRejectModal] = useState(false);

  const getRejectionDetails = (visa) => {
    if (!visa || !Array.isArray(visa.auditLogs)) return null;
    const visaRej = visa.auditLogs.find(l => typeof l.action === 'string' && l.action.toLowerCase().includes('visa request rejected because'));
    if (visaRej) return { title: 'Request Rejected', reasons: [{ message: visaRej.action, actor: visaRej.actor, date: visaRej.date }] };
    const docRejs = visa.auditLogs.filter(l => typeof l.action === 'string' && /document.*rejected/i.test(l.action));
    if (docRejs.length > 0) return { title: 'Document Rejection(s)', reasons: docRejs.map(l => ({ message: l.action, actor: l.actor, date: l.date })) };
    const stageRejs = visa.auditLogs.filter(l => typeof l.action === 'string' && /stage.*rejected/i.test(l.action));
    if (stageRejs.length > 0) return { title: 'Approval Stage Rejection(s)', reasons: stageRejs.map(l => ({ message: l.action, actor: l.actor, date: l.date })) };
    const anyRej = visa.auditLogs.filter(l => typeof l.action === 'string' && /rejected/i.test(l.action));
    if (anyRej.length > 0) return { title: 'Rejection Details', reasons: anyRej.map(l => ({ message: l.action, actor: l.actor, date: l.date })) };
    return null;
  };
  const rejectionDetails = selected ? getRejectionDetails(selected) : null;
  const filteredRequests = useMemo(() => {
    let filtered = requests;
    if (filterVisaType !== 'All') {
      filtered = filtered.filter(r => r.visaType === filterVisaType);
    }
    if (filterRequestStatus !== 'All') {
      filtered = filtered.filter(r => r.requestStatus === filterRequestStatus);
    }
    return filtered;
  }, [requests, filterVisaType, filterRequestStatus]);

  const getFileUrl = (p) => {
    if (!p) return null;
    if (p.startsWith('http')) return p;
    const base = BASE_URL?.replace(/\/$/, '') || '';
    const path = p.startsWith('/') ? p : `/${p}`;
    return `${base}${path}`;
  };

  const handleOpenRequest = async () => {
    if (!selected) return;
    setActionLoading(true);
    try {
      const response = await axiosInstance.patch(API_PATHS.ADMIN.OPEN_REQUEST(selected._id));
      console.log('Open request response:', response.data);
      await fetchAllRequests();
      // Success notification removed per user request.
    } catch (e) { 
      console.error('Open request failed:', e);
      alert(`Failed to open request: ${e.response?.data?.message || e.message}`);
    } finally { 
      setActionLoading(false); 
    }
  };

  const handleDocumentAction = async (docType, status) => {
    if (!selected) return;
    setActionLoading(true);
    try {
      await axiosInstance.patch(API_PATHS.ADMIN.APPROVE_DOC(selected._id, docType), { status });
      await fetchAllRequests();
    } catch (e) { console.error('Document action failed', e); } finally { setActionLoading(false); }
  };

  const handleStageAction = async (stage, status) => {
    if (!selected) return;
    setActionLoading(true);
    try {
      await axiosInstance.patch(API_PATHS.ADMIN.APPROVE_STAGE(selected._id), { stage, status });
      await fetchAllRequests();
    } catch (e) { console.error('Stage action failed', e); } finally { setActionLoading(false); }
  };

  const handleDownloadPDF = async () => {
    if (!selected) return;
    try {
      const response = await axiosInstance.get(API_PATHS.ADMIN.DOWNLOAD_PDF(selected._id), {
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

  const allDocsApproved = selected ? ['cvFileStatus','photoFileStatus','passportCopyFileStatus','voeLetterStatus','idCardStatus'].every(k => selected[k] === 'Approved') : false;
  const docsLocked = selected ? selected.requestStatus === 'Not Started' : false;

  return (
    <AdminDashboardLayout activeMenu="AdminMain">
      <div className="w-full max-w-[1800px] mx-auto flex flex-col gap-6 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6">
        {/* Top: Requests list */}
        <div className="flex flex-col gap-3 bg-white rounded-xl">
          <div className="flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center rounded-xl">
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-semibold tracking-wide text-primary">All Visa Requests</h3>
              <div className="text-xs text-gray-400">showing {filteredRequests.length} of {requests.length}</div>
            </div>
            <div className="flex gap-2">
              <select
                value={filterVisaType}
                onChange={(e) => setFilterVisaType(e.target.value)}
                className="px-4 py-2 text-sm border border-[#0014dc22] rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-[#0014dc08]"
              >
                <option value="All">All Visa Types</option>
                <option value="SAWP">SAWP</option>
                <option value="LPA">LPA</option>
                <option value="PVV">PVV</option>
              </select>
              <select
                value={filterRequestStatus}
                onChange={(e) => setFilterRequestStatus(e.target.value)}
                className="px-4 py-2 text-sm border border-[#0014dc22] rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-[#0014dc08]"
              >
                <option value="All">All Statuses</option>
                <option value="Not Started">Not Started</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
              {(filterVisaType !== 'All' || filterRequestStatus !== 'All') && (
                <button
                  onClick={() => {
                    setFilterVisaType('All');
                    setFilterRequestStatus('All');
                  }}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-1.5 text-gray-700"
                  title="Reset filters"
                >
                  <RotateCcw size={16} />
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
                    <div className="w-24 h-4 mb-3 bg-gray-100 rounded" />
                    <div className="w-40 h-3 mb-2 bg-gray-100 rounded" />
                    <div className="h-3 mb-2 bg-gray-100 rounded w-28" />
                    <div className="w-20 h-6 bg-gray-100 rounded" />
                  </div>
                ) : (
                  <button
                    onClick={() => setSelectedId(req._id)}
                    className={`w-full text-left p-4 ${selectedId === req._id ? 'bg-[#0014dc08]' : ''}`}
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

        {/* Details / Approvals / Documents */}
        <div className="flex flex-col gap-10 p-4 bg-white border rounded-xl border-gray-200/50">
          {/* Details */}
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-semibold">Request Details</h3>
                <p className="text-xs text-gray-400">Info for the selected request</p>
                {selected && (
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <span className="px-3 py-1 rounded-lg font-light text-xs bg-[#0014dc22] text-primary">{selected.visaType}</span>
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
                  </div>
                )}
              </div>
              {selected && (
                <div className="flex items-center gap-2">
                  {selected.requestStatus === 'Not Started' ? (
                    <button
                      onClick={handleOpenRequest}
                      disabled={actionLoading}
                      className="flex items-center gap-1 px-4 py-2 text-xs font-medium text-white rounded-md bg-primary hover:bg-primary/90 disabled:opacity-60"
                    >
                      {actionLoading ? 'Opening...' : 'Open Request'}
                    </button>
                  ) : (
                    <>
                      <button
                        disabled
                        className="flex items-center gap-1 px-4 py-2 text-xs font-medium text-white bg-green-600 rounded-md cursor-not-allowed opacity-80"
                      >
                        <Check size={14} /> Request Opened
                      </button>
                      <button
                        onClick={handleDownloadPDF}
                        className="flex items-center gap-2 px-4 py-2 bg-[#0014dc22] text-primary border border-primary text-xs font-medium rounded-md transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Download PDF
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
            {loading && !selected ? (
              <div className="grid grid-cols-1 gap-4 mt-4 md:grid-cols-2 animate-pulse">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-24 bg-gray-100 rounded-lg" />
                ))}
              </div>
            ) : selected ? (
              <div className="grid grid-cols-1 gap-4 mt-4 md:grid-cols-2">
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
                    <div className="text-sm text-gray-800 break-words">{(f ? f(selected[k]) : selected[k]) || <span className="text-gray-400">—</span>}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-400">Select a request above to view details.</div>
            )}
          </div>

          {/* Approval Stages */}
          {selected && (
            <div>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                <div>
                  <h3 className="text-lg font-semibold">Approval Stages</h3>
                  <p className="text-xs text-gray-400">Progress through required approval workflow</p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  {selected.approvalStagesUnlocked ? (
                    <span className="flex items-center gap-1 text-green-600"><Unlock size={14}/>Unlocked</span>
                  ) : (
                    <span className="flex items-center gap-1 text-gray-500"><Lock size={14}/>Locked (Approve all documents)</span>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-6 md:flex-row">
                <div className="flex flex-col gap-6 md:w-1/2">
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
                    const disabled = !selected.approvalStagesUnlocked || ['Approved','Rejected'].includes(status) || ['Approved','Rejected'].includes(selected.requestStatus);
                    
                    const pillText = (['Approved','Rejected'].includes(status) && approver)
                      ? `${status} by ${approver}`
                      : status;
                    
                    return (
                      <div key={s} className="flex items-start gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-5 h-5 rounded-full ${stageColor(status)} border-2 border-white shadow`}></div>
                          {idx !== getStagesForType(selected.visaType).length -1 && (
                            <div className="w-[2px] flex-1 bg-gray-200 my-1"></div>
                          )}
                        </div>
                        <div className="flex-1 p-3 bg-white border rounded-lg border-gray-200/70">
                          <div className="flex items-center justify-between mb-1">
                            <div className="text-sm font-medium">{stageLabel[s]}</div>
                            <span
                              className={`px-2.5 py-1 rounded-md text-[11px] font-medium ${statusPill(status)} whitespace-nowrap ${status === 'Rejected' ? 'cursor-pointer shadow-inner' : ''}`}
                              title={status === 'Rejected' ? 'Click to view rejection details' : ''}
                              onClick={() => { if (status === 'Rejected') setShowRejectModal(true); }}
                            >
                              {pillText}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex gap-2">
                            <button
                              disabled={disabled || actionLoading}
                              onClick={() => handleStageAction(s, 'Approved')}
                              className={`text-xs px-3 py-1.5 rounded-md font-medium ${disabled ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700'}`}
                            >Approve</button>
                            <button
                              disabled={disabled || actionLoading}
                              onClick={() => handleStageAction(s, 'Rejected')}
                              className={`text-xs px-3 py-1.5 rounded-md font-medium ${disabled ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-red-600 text-white hover:bg-red-700'}`}
                            >Reject</button>
                            </div>
                            {timestamp && (
                              <div className="text-[11px] text-primary bg-primary/10 px-2.5 py-1 rounded-md">{new Date(timestamp).toLocaleString()}</div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="md:w-1/2 bg-[#0014dc08] border border-[#0014dc22] rounded-lg p-4 flex flex-col gap-3">
                  <div className="text-xs uppercase tracking-wide text-[#0014dc]">Stage Rules</div>
                  <ul className="text-[12px] list-disc pl-4 text-gray-700 space-y-1">
                    <li>All documents must be approved before stages unlock.</li>
                    <li>PVV requests skip Labor stage automatically.</li>
                    <li>Rejecting any stage rejects all subsequent stages and request.</li>
                    <li>Approving every required stage marks the request Approved.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Documents */}
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-semibold">Documents</h3>
                <p className="text-xs text-gray-400">Approve or reject each uploaded document</p>
              </div>
              {docsLocked && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="flex items-center gap-1 text-gray-500"><Lock size={14}/>Documents approval locked (Open this request)</span>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-2 lg:grid-cols-2">
              {docList.map(({ key, label, docType }) => {
                const fileUrl = selected ? getFileUrl(selected[key]) : null;
                const uploaded = Boolean(selected && selected[key]);
                const status = selected ? (uploaded ? (selected[docStatusField[key]] || 'Pending') : 'Missing') : 'Missing';
                const approver = selected ? selected[docApproverField[key]] : null;
                const disableButtons = !selected || !uploaded || ['Approved','Rejected'].includes(status) || actionLoading || docsLocked;
                return (
                  <div key={key} className="rounded-xl border border-[#0014dc22] bg-white shadow-[0_1px_0_rgba(0,0,0,0.02)] overflow-hidden">
                    <div className="h-28 bg-[#0014dc08] flex items-center justify-center text-gray-300">
                      <FileText className={`w-8 h-8 ${uploaded ? 'text-primary' : 'text-gray-200'}`} />
                    </div>
                    <div className="flex flex-col gap-3 p-3">
                      <div className="flex items-center justify-between w-full gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{label}</div>
                          <div className="text-[11px] text-gray-500">{uploaded ? 'Uploaded' : 'Missing'}</div>
                        </div>
                        {(() => {
                          const pillText = (['Approved','Rejected'].includes(status) && approver)
                            ? `${status} by ${approver}`
                            : status;
                          return (
                            <span
                              className={`px-2.5 py-1 rounded-md text-[11px] font-medium flex-shrink-0 ${docStatusPill(status)} whitespace-nowrap ${status === 'Rejected' ? 'cursor-pointer shadow-inner' : ''}`}
                              onClick={() => { if (status === 'Rejected') setShowRejectModal(true); }}
                              title={status === 'Rejected' ? 'Click to view why this request was rejected' : ''}
                            >
                              {pillText}
                            </span>
                          );
                        })()}
                      </div>
                      <div className="flex gap-2">
                        <a
                          href={uploaded && !docsLocked ? fileUrl : undefined}
                          target="_blank"
                          rel="noreferrer"
                          className={`grow text-center text-white text-xs font-medium px-3 py-2 rounded-md ${uploaded && !docsLocked ? 'bg-[#0014dc] hover:bg-primary/90' : 'bg-gray-300 cursor-not-allowed'}`}
                          onClick={(e) => { if (!uploaded || docsLocked) e.preventDefault(); }}
                        >View</a>
                        <button
                          disabled={disableButtons}
                          onClick={() => handleDocumentAction(docType, 'Approved')}
                          className={`text-xs px-3 py-2 rounded-md font-medium ${disableButtons ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700'}`}
                        >Approve</button>
                        <button
                          disabled={disableButtons}
                          onClick={() => handleDocumentAction(docType, 'Rejected')}
                          className={`text-xs px-3 py-2 rounded-md font-medium ${disableButtons ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-red-600 text-white hover:bg-red-700'}`}
                        >Reject</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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
              {rejectionDetails ? (
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-3">{rejectionDetails.title}</div>
                  <div className="space-y-3">
                    {rejectionDetails.reasons.map((r, i) => (
                      <div key={i} className="p-3 border border-gray-100 rounded-lg bg-[#fffaf9]">
                        <div className="text-sm text-gray-800 mb-1">{r.message}</div>
                        <div className="text-[12px] text-gray-500">By: <span className="font-medium text-gray-700">{r.actor || 'System'}</span> • {r.date ? new Date(r.date).toLocaleString() : ''}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-sm text-gray-500">No rejection details found.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminDashboardLayout>
  );
};

export default AdminMain;
