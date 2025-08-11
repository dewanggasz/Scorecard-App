import React, { useState, createContext, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Layout from './components/Layout';
import MyPerformance from './pages/MyPerformance';
import UserManagement from './pages/UserManagement';
import KpiSettings from './pages/KpiSettings';
import DataInput from './pages/DataInput';
import ManagerialDashboard from './pages/ManagerialDashboard';
import PermissionManagement from './pages/PermissionManagement';
import UserPerformanceDetail from './pages/UserPerformanceDetail';
import ImportExport from './pages/ImportExport';
import axios from './lib/axios';

export const AuthContext = createContext(null);

function App() {
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('authUser');
    
    // PERBAIKAN: Langsung atur header Axios saat inisialisasi
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    
    return token && user ? { token, user: JSON.parse(user) } : null;
  });

  const setAuthData = (data) => {
    if (data) {
      const { token, user } = data;
      localStorage.setItem('authToken', token);
      localStorage.setItem('authUser', JSON.stringify(user));
      // Atur header saat login
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setAuth({ token, user });
    } else {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      // Hapus header saat logout
      delete axios.defaults.headers.common['Authorization'];
      setAuth(null);
    }
  };

  return (
    <AuthContext.Provider value={{ auth, setAuth: setAuthData }}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={!auth ? <Login /> : <Navigate to="/" />} />
          
          <Route path="/" element={auth ? <Layout /> : <Navigate to="/login" />}>
            <Route index element={<MyPerformance />} /> 
            <Route path="users" element={<UserManagement />} />
            <Route path="kpi-settings" element={<KpiSettings />} />
            <Route path="data-input" element={<DataInput />} />
            <Route path="permissions" element={<PermissionManagement />} />
            <Route path="dashboard" element={<ManagerialDashboard />} />
            <Route path="import-export" element={<ImportExport />} /> {/* <-- Tambahkan rute baru */}
            <Route path="users/:userId/performance" element={<UserPerformanceDetail />} />
          </Route>

        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;