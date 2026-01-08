import React, { useContext } from 'react';
import { UserContext } from '../../context/userContext';
import AdminNavbar from './AdminNavbar';
import AdminSideMenu from './AdminSideMenu';

const DashboardLayout = ( {children, activeMenu} ) => {
    const {user} = useContext(UserContext); 
  return (
    <div className=''>
        <AdminNavbar activeMenu={activeMenu} />

        {user && (
            <div className='flex'>
                <div className='max-[1080px]:hidden'>
                    <AdminSideMenu activeMenu={activeMenu} />
                </div>

                <div className='grow mx-5'>
                    {children}
                </div>
            </div>
        )}
    </div>
  )
}

export default DashboardLayout