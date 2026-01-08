import React, { useEffect, useMemo, useState } from 'react';
import AdminDashboardLayout from '../../components/layouts/AdminDashboardLayout';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import VisaTypeStatusChart from '../../components/charts/VisaTypeStatusChart';
import DailyRequestsBarChart from '../../components/charts/DailyRequestsBarChart';

const pretty = (n) => new Intl.NumberFormat().format(n || 0);

const AdminAnalytics = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let ignore = false;
    const fetchAll = async () => {
      if (loading) return; setLoading(true);
      try {
        const res = await axiosInstance.get(API_PATHS.ADMIN.GET_ALL_VISA);
        if (!ignore && Array.isArray(res.data)) {
          setRequests(res.data);
        }
      } catch (e) {
        console.error('Failed to load analytics data', e);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchAll();
    return () => { ignore = true; };
  }, []);

  const totals = useMemo(() => {
    const total = requests.length;
    const byType = { PVV: 0, SAWP: 0, LPA: 0 };
    requests.forEach(r => { if (byType[r.visaType] !== undefined) byType[r.visaType]++; });
    return { total, ...byType };
  }, [requests]);

  const statusByType = useMemo(() => {
    const types = ['PVV','SAWP','LPA'];
    const statuses = ['Not Started','Pending','Approved','Rejected'];
    const map = {};
    types.forEach(t => { map[t] = statuses.map(s => ({ status: s, count: 0 })); });
    requests.forEach(r => {
      if (!map[r.visaType]) return;
      const idx = map[r.visaType].findIndex(x => x.status === (r.requestStatus || 'Pending'));
      if (idx > -1) map[r.visaType][idx].count += 1;
    });
    return map;
  }, [requests]);

  const dailyCounts = useMemo(() => {
    const days = 30;
    const today = new Date();
    const start = new Date(); start.setDate(start.getDate() - (days - 1));
    const bucket = new Map();
    for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
      const k = d.toISOString().slice(0,10); bucket.set(k, 0);
    }
    requests.forEach(r => {
      const k = new Date(r.createdAt).toISOString().slice(0,10);
      if (bucket.has(k)) bucket.set(k, bucket.get(k) + 1);
    });
    return Array.from(bucket.entries()).map(([date, count]) => ({ date, count }));
  }, [requests]);

  return (
    <AdminDashboardLayout activeMenu="VisaAnalytics">
      <div className="w-full max-w-[1800px] mx-auto flex flex-col gap-6 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Visa Analytics</h2>
            <p className="text-xs text-gray-500">Overview of visa requests and statuses across all users</p>
          </div>
        </div>

        {/* Top stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 p-5">
            <div className="text-xs uppercase tracking-wide text-[#0014dc] mb-1">Total Requests</div>
            <div className="text-3xl font-semibold">{loading ? '-' : pretty(totals.total)}</div>
          </div>
          {['PVV','SAWP','LPA'].map(t => (
            <div key={t} className="rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 p-5">
              <div className="text-xs uppercase tracking-wide text-[#0014dc] mb-1">{t}</div>
              <div className="text-3xl font-semibold">{loading ? '-' : pretty(totals[t])}</div>
            </div>
          ))}
        </div>

        {/* Status charts per visa type */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['PVV','SAWP','LPA'].map(t => (
            <VisaTypeStatusChart key={t} visaType={t} data={statusByType[t] || []} />
          ))}
        </div>

        {/* Daily requests bar chart */}
        <DailyRequestsBarChart data={dailyCounts} />
      </div>
    </AdminDashboardLayout>
  );
};

export default AdminAnalytics;
