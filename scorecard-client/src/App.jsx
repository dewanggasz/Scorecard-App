import React, { useState, createContext, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Layout from './components/Layout'; // <-- Import Layout baru
import MyPerformance from './pages/MyPerformance'; // <-- Halaman default setelah login
import UserManagement from './pages/UserManagement'; // <-- Halaman baru
import axios from './lib/axios';

export const AuthContext = createContext(null);

function App() {
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('authUser');
    return token && user ? { token, user: JSON.parse(user) } : null;
  });

  const setAuthData = (data) => {
    if (data) {
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('authUser', JSON.stringify(data.user));
    } else {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
    }
    setAuth(data);
  };

  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(config => {
        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    });
    return () => {
        axios.interceptors.request.eject(requestInterceptor);
    };
  }, []);

  return (
    <AuthContext.Provider value={{ auth, setAuth: setAuthData }}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={!auth ? <Login /> : <Navigate to="/" />} />
          
          {/* Rute yang dilindungi */}
          <Route path="/" element={auth ? <Layout /> : <Navigate to="/login" />}>
            {/* Halaman default akan menampilkan MyPerformance */}
            <Route index element={<MyPerformance />} /> 
            <Route path="users" element={<UserManagement />} />
            {/* Tambahkan rute lain di sini nanti */}
          </Route>

        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;