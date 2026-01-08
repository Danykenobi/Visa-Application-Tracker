import React, { useEffect, useState } from 'react';
import { LuPlus } from 'react-icons/lu';
import CustomBarChart from "../charts/CustomBarChart";
import VisaTypeStatusChart from "../charts/VisaTypeStatusChart";
import { prepareVisaBarChartData, prepareVisaTypeStatusData } from "../../utils/helper";

const VisaOverview = ({ visa, onAddVisa }) => {
  const [chartData, setChartData] = useState([]);
  const [visaTypeStatusData, setVisaTypeStatusData] = useState([]);

  useEffect(() => {
    setChartData(prepareVisaBarChartData(visa)); // Existing (monthly) data if needed later
    setVisaTypeStatusData(prepareVisaTypeStatusData(visa));
  }, [visa]);

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <h5 className="text-lg">Visa Overview</h5>
          <p className="text-xs text-gray-400 mt-0.5">View all of your visa request history and analyze your visa request trends.</p>
        </div>
        <button className="add-btn" onClick={onAddVisa}>
          <LuPlus className="text-lg" />
          Create Request
        </button>
      </div>

      {/* Horizontal charts for each visa type */}
      <div className="mt-6 flex flex-col lg:flex-row gap-4">
        {visaTypeStatusData.map(item => (
          <VisaTypeStatusChart
            key={item.visaType}
            visaType={item.visaType}
            data={item.data}
          />
        ))}
      </div>
    </div>
  );
}

export default VisaOverview