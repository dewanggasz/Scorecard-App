import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from '../lib/axios';
import { Home, Users, LogOut, Settings, Database, LayoutDashboard, ShieldCheck } from 'lucide-react';

const Sidebar = () => {
  const { auth, setAuth } = useContext(AuthContext);
  const navigate = useNavigate();

  // Buat fungsi bantuan untuk mengecek hak akses
  const hasPermission = (permissionName) => {
    return auth?.user?.role?.permissions?.some(p => p.name === permissionName) || false;
  };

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
    `flex items-center px-4 py-2.5 mt-4 text-gray-600 transition-colors duration-300 transform rounded-lg hover:bg-gray-200 hover:text-gray-700 ${isActive ? 'bg-gray-200 text-gray-700' : ''}`;

  return (
    <div className="flex flex-col w-64 h-screen px-4 py-8 bg-white border-r">
      <h2 className="text-3xl font-semibold text-center text-gray-800">Scorecard</h2>
      
      <div className="flex flex-col items-center mt-6 -mx-2">
        <div className="w-24 h-24 mx-auto bg-gray-300 rounded-full flex items-center justify-center">
            <span className="text-4xl text-gray-500">{auth?.user?.name.charAt(0)}</span>
        </div>
        <h4 className="mx-2 mt-2 font-medium text-gray-800">{auth?.user?.name}</h4>
        <p className="mx-2 mt-1 text-sm font-medium text-gray-600 capitalize">{auth?.user?.role?.name.replace('-', ' ')}</p>
      </div>

      <div className="flex flex-col justify-between flex-1 mt-6">
        <nav>
          {/* Link My Performance untuk semua peran */}
          <NavLink to="/" className={navLinkClasses} end>
            <Home className="w-5 h-5" />
            <span className="mx-4 font-medium">My Performance</span>
          </NavLink>

          {/* Link Dashboard untuk yang punya hak akses */}
          {hasPermission('view-team-dashboard') && (
            <NavLink to="/dashboard" className={navLinkClasses}>
              <LayoutDashboard className="w-5 h-5" />
              <span className="mx-4 font-medium">Team Dashboard</span>
            </NavLink>
          )}

          {/* Link-link admin lainnya */}
          {hasPermission('manage-users') && (
            <NavLink to="/users" className={navLinkClasses}>
              <Users className="w-5 h-5" />
              <span className="mx-4 font-medium">User Management</span>
            </NavLink>
          )}
          
          {hasPermission('manage-kpi') && (
            <NavLink to="/kpi-settings" className={navLinkClasses}>
              <Settings className="w-5 h-5" />
              <span className="mx-4 font-medium">KPI Settings</span>
            </NavLink>
          )}

          {hasPermission('input-scorecard-data') && (
            <NavLink to="/data-input" className={navLinkClasses}>
              <Database className="w-5 h-5" />
              <span className="mx-4 font-medium">Data Input</span>
            </NavLink>
          )}

          {/* Kita bisa buat hak akses baru 'manage-permissions' atau gabungkan dengan 'manage-users' */}
          {hasPermission('manage-users') && (
            <NavLink to="/permissions" className={navLinkClasses}>
              <ShieldCheck className="w-5 h-5" />
              <span className="mx-4 font-medium">Permissions</span>
            </NavLink>
          )}
        </nav>
        
        <div>
          <button onClick={handleLogout} className="flex items-center px-4 py-2.5 mt-5 text-gray-600 transition-colors duration-300 transform rounded-lg hover:bg-gray-200 hover:text-gray-700 w-full">
            <LogOut className="w-5 h-5" />
            <span className="mx-4 font-medium">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;