import React, { useContext } from 'react';
import { AuthContext } from '../App';
import axios from '../lib/axios';

const Dashboard = () => {
    const { auth, setAuth } = useContext(AuthContext);

    const handleLogout = async () => {
        try {
            await axios.post('/logout');
        } catch (error) {
            console.error('Logout failed:', error);
        } finally {
            setAuth(null);
        }
    };

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold">Welcome to the Dashboard!</h1>
            <p className="mt-2">You are logged in as: <strong>{auth?.user?.name}</strong></p>
            <p>Your role is: <strong>{auth?.user?.role?.name || 'Loading...'}</strong></p>
            <button onClick={handleLogout} className="mt-4 px-4 py-2 font-semibold text-white bg-red-500 rounded-lg shadow-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-opacity-75">
                Logout
            </button>
        </div>
    );
};

export default Dashboard;