import React from 'react';
import LoginDesign1 from '../../assets/images/LoginDesign.png';
import VAT_Logo from '../../assets/images/VATLogo.png';

// Auth layout refactored for consistent centering across all screen sizes.
// Removes absolute positioning & large arbitrary margins that caused layout shift.
const AuthLayout = ({ children }) => {
  return (
    <div className='flex min-h-screen'>
      {/* Left/content side */}
      <div className='flex flex-col w-full md:w-[60%] px-6 md:px-12 pt-20 pb-10'>
        <div className='flex flex-col items-center mb-10'>
          <img src={VAT_Logo} className='w-18 mb-4 mt-12' alt='Logo' />
          <h2 className='text-sm md:text-base font-medium text-black tracking-wide text-center'>VISA APPLICATION TRACKER</h2>
        </div>
        <div className='flex-1 flex items-start md:items-center justify-center'>
          <div className='w-full max-w-xl'>{children}</div>
        </div>
      </div>
      {/* Right decorative side */}
      <div className='hidden md:block w-[40%] h-screen bg-[#0014dc11] bg-auth-bg-img bg-cover bg-no-repeat bg-center overflow-hidden p-8 relative'>
        <div className='w-48 h-48 rounded-[40px] bg-[#0014dcFF] absolute -top-7 -left-5' />
        <div className='w-48 h-56 rounded-[40px] border-[20px] border-[#0014dc99] absolute top-[30%] -right-10' />
        <div className='w-48 h-48 rounded-[40px] bg-[#0014dc66] absolute -bottom-7 -left-5' />
        <img src={LoginDesign1} className='w-64 lg:w-[86%] absolute pt-1' alt='Login Design' />
      </div>
    </div>
  );
};

export default AuthLayout;