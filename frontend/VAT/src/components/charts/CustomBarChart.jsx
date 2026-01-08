import React from 'react'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";

// Assign unique colors for each bar/visa type
const VISA_COLORS = {
    PVV: "#875cf5",
    SAWP: "#cfbefb",
    LPA: "#0014dc",
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white shadow-md rounded-lg p-2 border border-gray-300">
                <p className="text-xs font-semibold text-primary mb-1">{label}</p>
                {payload.map((item) =>
                    <div key={item.dataKey} className="text-xs flex items-center gap-2">
                        <span
                          className="inline-block w-3 h-3 rounded mr-1"
                          style={{ background: item.color }}
                        ></span>
                        {item.dataKey}: <span className="font-medium text-gray-900 ml-1">{item.value}</span>
                    </div>
                )}
            </div>
        );
    }
    return null;
};

const CustomBarChart = ({ data }) => {
    // Each visa type gets its own color and legend/bar
    const visaTypes = ["PVV", "SAWP", "LPA"];

    return (
        <div className="bg-white mt-6 rounded-xl shadow p-4 border border-gray-100">
            <ResponsiveContainer width="100%" height={320}>
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F1F1"/>
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#555" }} />
                    <YAxis tick={{ fontSize: 12, fill: "#555" }} allowDecimals={false} />
                    <Tooltip content={CustomTooltip} />
                    <Legend />
                    {visaTypes.map((type) => (
                        <Bar
                            key={type}
                            dataKey={type}
                            stackId="visa"
                            fill={VISA_COLORS[type]}
                            radius={[6, 6, 0, 0]}
                            barSize={30}
                            name={type}
                        />
                    ))}
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default CustomBarChart;
