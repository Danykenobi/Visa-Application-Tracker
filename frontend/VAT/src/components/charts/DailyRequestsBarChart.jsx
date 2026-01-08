import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const DailyTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white shadow rounded p-2 text-xs border border-gray-200">
        <div className="font-semibold mb-1">{label}</div>
        <div>Total requests: <span className="font-medium">{payload[0].value}</span></div>
      </div>
    );
  }
  return null;
};

const DailyRequestsBarChart = ({ data }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4">
      <h6 className="text-sm font-semibold mb-2">Daily Requests (last 30 days)</h6>
      <div style={{ width: '100%', height: 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} interval={Math.ceil(data.length / 10)} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip content={<DailyTooltip />} />
            <Bar dataKey="count" fill="#4f46e5" radius={[6,6,0,0]} barSize={24} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DailyRequestsBarChart;
