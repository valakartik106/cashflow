import React, { useContext } from 'react'
import { UserContext } from '../../context/userContext'
import Navbar from './Navbar'
import SideMenu from './SideMenu'

const DashboardLayout = ({ children, activeMenu }) => {
    const { user } = useContext(UserContext)
    return (
        <div className='min-w-0'>
            <Navbar activeMenu={activeMenu} />
            {user && (
                <div className='flex min-w-0'>
                    <div className='max-[1080px]:hidden'>
                        <SideMenu activeMenu={activeMenu} />
                    </div>
                    <main className='min-w-0 flex-1 mx-3 sm:mx-5'>
                        {children}
                    </main>
                </div>
            )}
        </div>
    )
}

export default DashboardLayout
