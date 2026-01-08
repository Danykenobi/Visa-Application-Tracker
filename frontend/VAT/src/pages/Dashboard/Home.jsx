import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { useUserAuth } from "../../hooks/useUserAuth";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import { FaFileAlt } from "react-icons/fa";
import { MdOutlineArrowForwardIos } from "react-icons/md";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const statusColors = {
  Approved: "bg-green-100 text-green-700",
  Pending: "bg-yellow-100 text-yellow-700",
  Rejected: "bg-red-100 text-red-700",
  "Not Started": "bg-blue-100 text-blue-700",
};

const STATUS_CHART_COLORS = {
  Approved: "#10b981",
  Pending: "#f59e0b",
  Rejected: "#ef4444",
  "Not Started": "#3b82f6",
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white shadow-md rounded-lg p-3 border border-gray-200">
        <p className="text-xs font-semibold text-gray-700 mb-2">{payload[0].payload.status}</p>
        <div className="text-sm flex items-center gap-2">
          <span
            className="inline-block w-3 h-3 rounded"
            style={{ background: payload[0].color }}
          ></span>
          Count: <span className="font-semibold text-gray-900">{payload[0].value}</span>
        </div>
      </div>
    );
  }
  return null;
};

const Home = () => {
  useUserAuth();
  const navigate = useNavigate();
  const [homeData, setHomeData] = useState();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (loading) return;
    setLoading(true);
    axiosInstance.get(API_PATHS.DASHBOARD.GET_USER_DATA)
      .then(res => setHomeData(res.data))
      .catch(err => console.log("Something went wrong. Please try again.", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !homeData) {
    return (
      <DashboardLayout activeMenu="Home">
        <div className="w-full max-w-[1800px] mx-auto flex flex-col gap-6 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6">
          {/* Top Stats Card Skeleton */}
          <div className="flex flex-col md:flex-row gap-6 w-full">
            <div className="flex-1 bg-gray-100 rounded-xl animate-pulse min-h-[200px]" />
            <div className="flex-1 bg-gray-200 rounded-xl animate-pulse min-h-[200px]" />
          </div>
          {/* Table Skeleton */}
          <div className="bg-white rounded-xl border border-gray-200/50 p-4 min-h-[550px]">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="flex gap-4 items-center border-b border-gray-300 py-4 last:border-0">
                <div className="bg-gray-200 rounded h-6 w-[15%] animate-pulse" />
                <div className="bg-gray-300 rounded h-6 w-[25%] animate-pulse" />
                <div className="bg-gray-200 rounded h-6 w-[15%] animate-pulse" />
                <div className="bg-gray-300 rounded h-6 w-[15%] animate-pulse" />
                <div className="bg-gray-200 rounded h-6 w-[20%] animate-pulse" />
                <div className="bg-gray-300 rounded h-6 w-[5%] animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }
  

  const statusTotals = [
    { status: "Approved", count: homeData.totalApproved, fill: STATUS_CHART_COLORS.Approved },
    { status: "Pending", count: homeData.totalPending, fill: STATUS_CHART_COLORS.Pending },
    { status: "Rejected", count: homeData.totalRejected, fill: STATUS_CHART_COLORS.Rejected },
    { status: "Not Started", count: homeData.totalNotStarted, fill: STATUS_CHART_COLORS["Not Started"] }
  ];

  return (
    <DashboardLayout activeMenu="Home">
      <div className="w-full max-w-[1800px] mx-auto flex flex-col gap-6 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6">
        {/* --- Top: two main cards --- */}
        <div className="flex flex-col md:flex-row gap-6 w-full">
          {/* Redesigned Visa Type Summary */}
          <div className="bg-white rounded-xl border border-gray-200/50 p-7 flex-1 flex flex-col min-w-[320px]">
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="font-semibold text-sm uppercase tracking-wide text-primary">Total Visa Requests</div>
                <div className="text-[42px] font-bold leading-none mt-2 bg-gradient-to-r from-primary to-[#875cf5] text-transparent bg-clip-text">{homeData.totalRequests}</div>
                <div className="text-xs text-gray-400 mt-2">Overall total requests you have submitted.</div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
              {[
                { key: 'PVV', total: homeData.totalPVV, color: '#875cf5', bg: 'from-[#875cf5]/10 to-white' },
                { key: 'SAWP', total: homeData.totalSAWP, color: '#cfbefb', bg: 'from-[#cfbefb]/20 to-white' },
                { key: 'LPA', total: homeData.totalLPA, color: '#0014dc', bg: 'from-[#0014dc]/15 to-white' },
              ].map(({ key, total, color, bg }) => {
                const pct = homeData.totalRequests ? Math.round((total / homeData.totalRequests) * 100) : 0;
                return (
                  <div
                    key={key}
                    className={`group relative rounded-2xl border border-gray-100 bg-gradient-to-br ${bg} p-5 flex flex-col`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold tracking-wide" style={{ color }}>{key}</h4>
                      <span className="text-[10px] px-2 py-1 rounded-full bg-white border border-gray-100 text-gray-500">{pct}%</span>
                    </div>
                    <div className="text-[10px] uppercase tracking-wide text-gray-400">Total {key}</div>
                    <div className="mt-3 mb-4 w-full h-12 rounded-xl flex items-center justify-center text-2xl font-semibold bg-white/60 backdrop-blur border border-white/70">
                      {total}
                    </div>
                    {/* Progress bar */}
                    <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, background: color }}
                      ></div>
                    </div>
                    <div className="mt-2 flex justify-between text-[10px] text-gray-400">
                      <span>{pct}% of total</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Status Chart Card */}
          <div className="bg-white rounded-xl border border-gray-200/50 flex-1 min-w-[330px] flex flex-col p-7">
            {/* Title at the Top */}
            <div className="text-sm font-semibold mb-4 tracking-wide text-primary w-full border-b border-gray-100 pb-3">
              OVERALL VISA REQUEST STATUS
            </div>
            
            {/* Bar Chart */}
            <div className="flex-1 flex items-center justify-center">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={statusTotals}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="status" 
                    tick={{ fontSize: 12, fill: "#555" }}
                    angle={0}
                    textAnchor="middle"
                  />
                  <YAxis 
                    tick={{ fontSize: 12, fill: "#555" }} 
                    allowDecimals={false}
                  />
                  <Tooltip content={CustomTooltip} />
                  <Bar 
                    dataKey="count" 
                    radius={[8, 8, 0, 0]}
                    barSize={60}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Main Table Section */}
        <div className="bg-white rounded-xl border border-gray-200/50 pb-8 min-h-[435px] w-full overflow-hidden">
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
                {(homeData.AllRequests || []).map(req => (
                  <tr
                    className="hover:bg-gray-100 transition rounded cursor-pointer border-b border-gray-50"
                    style={{ minHeight: "60px" }}
                    key={req._id}
                    onClick={() => navigate('/viewVisaRequest', { state: { id: req._id }})}
                  >
                    {/* your existing row code here */}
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
                      . . .
                    </td>
                    <td className="py-3 px-2">
                      <span className={`px-3 py-1 rounded-lg font-medium text-xs ${statusColors[req.requestStatus] || "bg-gray-200 text-gray-800"}`}>
                        {req.requestStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3"><MdOutlineArrowForwardIos className="text-gray-400" /></td>
                  </tr>
                ))}
                {/* Fill empty space for better look */}
                {homeData.AllRequests.length < 6 &&
                  Array.from({ length: 6 - homeData.AllRequests.length }).map((_, idx) => (
                    <tr key={`blank_row_${idx}`} className="opacity-0 pointer-events-none select-none">
                      <td colSpan={6}>&nbsp;</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Home;
