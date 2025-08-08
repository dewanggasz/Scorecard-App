import React, { useState, createContext, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import axios from './lib/axios'; // Gunakan instance Axios yang sudah dikonfigurasi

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

  // Setup Axios interceptor untuk menyertakan token di setiap request
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(config => {
        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    });

    // Cleanup interceptor saat komponen unmount
    return () => {
        axios.interceptors.request.eject(requestInterceptor);
    };
  }, []);

  return (
    <AuthContext.Provider value={{ auth, setAuth: setAuthData }}>
      <BrowserRouter>
        <div className="bg-gray-100 min-h-screen font-sans">
          <Routes>
            <Route
              path="/login"
              element={!auth ? <Login /> : <Navigate to="/" />}
            />
            <Route
              path="/"
              element={auth ? <Dashboard /> : <Navigate to="/login" />}
            />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;