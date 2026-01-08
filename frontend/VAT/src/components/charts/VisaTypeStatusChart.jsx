import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

// Status colors
const STATUS_COLORS = {
  'Not Started': '#dbeafe', // light blue
  Pending: '#fef9c3',
  Approved: '#bbf7d0',
  Rejected: '#fecaca',
};

const StatusTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white shadow rounded p-2 text-xs border border-gray-200">
        <p className="font-semibold mb-1">{label}</p>
        {payload.map(p => (
          <div key={p.dataKey} className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded" style={{ background: p.fill }}></span>
            {p.dataKey}: <span className="font-medium ml-1">{p.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const VisaTypeStatusChart = ({ visaType, data }) => {
  return (
    <div className="flex-1 min-w-[250px] bg-white rounded-lg border border-gray-100 p-4">
      <h6 className="text-sm font-semibold mb-2">{visaType} Status</h6>
      <div style={{ width: '100%', height: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="status" tick={{ fontSize: 11 }} interval={0} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip content={<StatusTooltip />} />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.status] || '#e2e8f0'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        {Object.entries(STATUS_COLORS).map(([status, color]) => (
          <div key={status} className="flex items-center gap-1 text-[10px]">
            <span className="w-3 h-3 rounded" style={{ background: color }}></span>{status}
          </div>
        ))}
      </div>
    </div>
  );
};

export default VisaTypeStatusChart;