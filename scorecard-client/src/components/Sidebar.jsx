// File: scorecard-client/src/components/Sidebar.jsx

import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from '../lib/axios';
import { Home, Users, LogOut, Settings, Database, LayoutDashboard, ShieldCheck, Upload } from 'lucide-react';

const Sidebar = () => {
  const { auth, setAuth } = useContext(AuthContext);
  const navigate = useNavigate();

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
    `flex items-center px-4 py-3 text-gray-700 transition-colors duration-300 transform rounded-lg hover:bg-gray-100 hover:text-gray-900 ${isActive ? 'bg-gray-100 text-gray-900 font-semibold' : 'font-medium'}`;

  return (
    <div className="flex flex-col w-64 h-screen px-4 py-8 bg-white border-r overflow-y-auto">
      <h2 className="text-2xl font-bold text-center text-indigo-600">Scorecard</h2>
      
      <div className="flex flex-col items-center mt-8 -mx-2">
        <div className="w-24 h-24 mx-auto bg-indigo-100 rounded-full flex items-center justify-center">
            <span className="text-4xl font-semibold text-indigo-600">{auth?.user?.name.charAt(0)}</span>
        </div>
        <h4 className="mx-2 mt-3 font-semibold text-gray-800 text-center">{auth?.user?.name}</h4>
        <p className="mx-2 mt-1 text-sm text-gray-600 capitalize">{auth?.user?.role?.name.replace('-', ' ')}</p>
      </div>

      <div className="flex flex-col justify-between flex-1 mt-8">
        <nav className="-mx-3 space-y-1">
          <NavLink to="/" className={navLinkClasses} end>
            <Home className="w-5 h-5" />
            <span className="mx-4">My Performance</span>
          </NavLink>

          {hasPermission('view-team-dashboard') && (
            <NavLink to="/dashboard" className={navLinkClasses}>
              <LayoutDashboard className="w-5 h-5" />
              <span className="mx-4">Team Dashboard</span>
            </NavLink>
          )}

          {hasPermission('manage-users') && (
            <NavLink to="/users" className={navLinkClasses}>
              <Users className="w-5 h-5" />
              <span className="mx-4">User Management</span>
            </NavLink>
          )}
          
          {hasPermission('manage-kpi') && (
            <NavLink to="/kpi-settings" className={navLinkClasses}>
              <Settings className="w-5 h-5" />
              <span className="mx-4">KPI Settings</span>
            </NavLink>
          )}

          {hasPermission('input-scorecard-data') && (
            <NavLink to="/data-input" className={navLinkClasses}>
              <Database className="w-5 h-5" />
              <span className="mx-4">Data Input</span>
            </NavLink>
          )}

          {hasPermission('manage-users') && (
            <NavLink to="/permissions" className={navLinkClasses}>
              <ShieldCheck className="w-5 h-5" />
              <span className="mx-4">Permissions</span>
            </NavLink>
          )}

          {hasPermission('input-scorecard-data') && (
            <NavLink to="/import-export" className={navLinkClasses}>
              <Upload className="w-5 h-5" />
              <span className="mx-4">Import & Export</span>
            </NavLink>
          )}
        </nav>
        
        <div className="mt-8">
          <button onClick={handleLogout} className="flex items-center px-4 py-3 text-gray-700 transition-colors duration-300 transform rounded-lg hover:bg-gray-100 hover:text-gray-900 w-full">
            <LogOut className="w-5 h-5" />
            <span className="mx-4 font-medium">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
