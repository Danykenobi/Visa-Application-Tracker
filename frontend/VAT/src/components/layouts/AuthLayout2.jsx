import React from 'react';
import LoginDesign1 from "../../assets/images/LoginDesign.png";
import VAT_Logo from "../../assets/images/VATLogo.png";
import { LuArrowLeft } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';

const BackToLogin = () => {
  const navigate = useNavigate();

  const goToLogin = () => {
    navigate("/login");
  };

  return (
    <button
      type='button'
      onClick={goToLogin}
      className='w-10 h-10 flex items-center justify-center bg-[#0014dc] hover:bg-[#0014dc99] text-white rounded-full shadow-md absolute top-8 left-8 transition duration-200'
    >
      <LuArrowLeft size={20} />
    </button>
  );
};

const AuthLayout = ({ children }) => {
  return <div className='flex'>
    <div className='w-screen h-screen md:w-[60vw] px-12 pt-8 pb-64'>
        <BackToLogin />
        <div className='flex flex-col items-center mb-10'>
          <img src={VAT_Logo} className='w-18 h-3/4 md:h-full flex flex-col justify-center text-center mt-14 mb-6' alt='Logo' />
          <h2 className='text-sm md:text-base font-medium text-black tracking-wide text-center'>VISA APPLICATION TRACKER</h2>
        </div>
        {children}
    </div>

    <div className='hidden md:block w-[40vw] h-screen bg-[#0014dc11] bg-auth-bg-img bg-cover bg-no-repeat bg-center overflow-hidden p-8 relative'>
        <div className='w-48 h-48 rounded-[40px] bg-[#0014dcFF] absolute -top-7 -left-5' />
        <div className='w-48 h-56 rounded-[40px] border-[20px] border-[#0014dc99] absolute top-[30%] -right-10' />
        <div className='w-48 h-48 rounded-[40px] bg-[#0014dc66] absolute -bottom-7 -left-5' />

        <img 
            src={LoginDesign1}
            className='w-64 lg:w-[86%] absolute pt-1'
        />
    </div>
  </div>;
};

export default AuthLayout;