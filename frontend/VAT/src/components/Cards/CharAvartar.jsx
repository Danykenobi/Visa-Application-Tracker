import React from 'react';
import { getInitials } from "../../utils/helper";

const CharAvartar = ({ fullName, width, height, style }) => {
  return (
    <div 
        className={`${width || 'w-20'} ${height || 'h-20'} ${style || ''} flex items-center justify-center rounded-full text-primary font-medium bg-[#0014dc11]`}
    >
        {getInitials(fullName || "")}
    </div>
  );
};

export default CharAvartar;