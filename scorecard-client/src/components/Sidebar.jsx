import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from '../lib/axios';

// Komponen Ikon (inline SVG untuk kesederhanaan)
const HomeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197m0 0A5.995 5.995 0 003 21m0 0a6 6 0 0112 0v1m-9-5.197c-2.402.64-4.333 2.825-4.333 5.197m9 0a6 6 0 00-9-5.197" /></svg>;
const LogoutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;


const Sidebar = () => {
  const { auth, setAuth } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post('/logout');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setAuth(null);
      navigate('/login');
    }
  };

  const navLinkClasses = ({ isActive }) => 
    `flex items-center px-4 py-2 mt-5 text-gray-600 transition-colors duration-300 transform rounded-lg hover:bg-gray-200 hover:text-gray-700 ${isActive ? 'bg-gray-200 text-gray-700' : ''}`;

  return (
    <div className="flex flex-col w-64 h-screen px-4 py-8 bg-white border-r">
      <h2 className="text-3xl font-semibold text-center text-gray-800">Scorecard</h2>
      
      <div className="flex flex-col items-center mt-6 -mx-2">
        {/* Placeholder untuk foto profil */}
        <div className="w-24 h-24 mx-auto bg-gray-300 rounded-full"></div>
        <h4 className="mx-2 mt-2 font-medium text-gray-800">{auth?.user?.name}</h4>
        <p className="mx-2 mt-1 text-sm font-medium text-gray-600">{auth?.user?.role?.name}</p>
      </div>

      <div className="flex flex-col justify-between flex-1 mt-6">
        <nav>
          {/* Menu akan ditampilkan berdasarkan peran */}
          <NavLink to="/" className={navLinkClasses} end>
            <HomeIcon />
            <span className="mx-4 font-medium">My Performance</span>
          </NavLink>

          {auth?.user?.role?.name === 'supervisor' && (
            <>
              <NavLink to="/users" className={navLinkClasses}>
                <UsersIcon />
                <span className="mx-4 font-medium">User Management</span>
              </NavLink>
              {/* Tambahkan link untuk KPI Settings & Data Input di sini nanti */}
            </>
          )}
        </nav>

        <div>
          <button onClick={handleLogout} className="flex items-center px-4 py-2 mt-5 text-gray-600 transition-colors duration-300 transform rounded-lg hover:bg-gray-200 hover:text-gray-700 w-full">
            <LogoutIcon />
            <span className="mx-4 font-medium">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;