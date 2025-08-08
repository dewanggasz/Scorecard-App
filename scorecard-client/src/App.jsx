import React, { useState, createContext, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Layout from './components/Layout';
import MyPerformance from './pages/MyPerformance';
import UserManagement from './pages/UserManagement';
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

  // ========================================================================
  // PERUBAHAN KUNCI DI SINI
  // ========================================================================
  // useEffect ini akan berjalan setiap kali state 'auth' berubah.
  useEffect(() => {
    if (auth && auth.token) {
      // Jika user login, atur header Authorization default untuk semua request Axios
      axios.defaults.headers.common['Authorization'] = `Bearer ${auth.token}`;
    } else {
      // Jika user logout, hapus header Authorization
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [auth]); // <-- Dependensi [auth] memastikan ini berjalan saat login/logout
  // ========================================================================


  return (
    <AuthContext.Provider value={{ auth, setAuth: setAuthData }}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={!auth ? <Login /> : <Navigate to="/" />} />
          
          <Route path="/" element={auth ? <Layout /> : <Navigate to="/login" />}>
            <Route index element={<MyPerformance />} /> 
            <Route path="users" element={<UserManagement />} />
          </Route>

        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;