import React, { useState } from 'react';
import { HiOutlineMenu, HiOutlineX } from "react-icons/hi";
import AdminSideMenu from './AdminSideMenu';
import VAT_Logo from "../../assets/images/VATLogo.png";

const AdminNavbar = ({ activeMenu }) => {
    const [openAdminSideMenu, setOpenAdminSideMenu] = useState(false);
  return (
    <div className='flex gap-5 bg-white border border-b border-gray-200/50 backdrop-blur-[2px] py-4 px-7 sticky top-0 z-30'>
        <button
            className='block lg:hidden text-black'
            onClick={() => {
                setOpenAdminSideMenu(!openAdminSideMenu);
            }}
        
        >
            {openAdminSideMenu ? (
                <HiOutlineX className='text-2xl' />
            ) : (
                <HiOutlineMenu className='text-2xl' />
            )}
        </button>

        <img
            src={VAT_Logo}
            className='w-8'
        />

        <h2 className='text-lg font-medium text-black mt-0.5'>
            Visa Application Tracker
        </h2>

        {openAdminSideMenu && (
            <div className='fixed top-[61px] -ml-4 bg-white'>
                <AdminSideMenu activeMenu={activeMenu} />
            </div>
        )}
    </div>
  )
}

export default AdminNavbar